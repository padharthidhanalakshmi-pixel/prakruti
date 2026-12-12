import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { readBody, send } from '../lib/ai.js';

// Natural Telugu + English speech for the rivers.
// Order: Google Cloud Text-to-Speech (if GOOGLE_TTS_API_KEY, big free quota)
//      → Gemini speech (same AI_API_KEY, small free quota)
//      → 503, and the browser uses its own voice.
// Every generated line is cached in memory and (on a laptop) on disk in .tts-cache/,
// so lines you rehearse are instant and free on stage.

const GEMINI = 'https://generativelanguage.googleapis.com/v1beta';
const PREFERRED_TTS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview'];
const VOICES = { krishna: 'Kore', godavari: 'Aoede', ganga: 'Leda', yamuna: 'Zephyr' };
const CLOUD_PITCH = { krishna: 0, godavari: -2, ganga: -1, yamuna: 1 };

const memory = new Map();
const DISK = process.env.VERCEL ? null : path.join(process.cwd(), '.tts-cache');
let geminiPausedUntil = 0; // after a quota error, skip Gemini for a while
let ttsModels = null;

function cacheKey(...parts) {
  return crypto.createHash('sha1').update(parts.join('|')).digest('hex');
}
function readDisk(k) {
  if (!DISK) return null;
  try { return JSON.parse(fs.readFileSync(path.join(DISK, `${k}.json`), 'utf8')); } catch { return null; }
}
function writeDisk(k, v) {
  if (!DISK) return;
  try { fs.mkdirSync(DISK, { recursive: true }); fs.writeFileSync(path.join(DISK, `${k}.json`), JSON.stringify(v)); } catch {}
}

async function geminiModels(key) {
  if (ttsModels) return ttsModels;
  try {
    const r = await fetch(`${GEMINI}/models?pageSize=200&key=${key}`, { signal: AbortSignal.timeout(8000) });
    const ids = ((await r.json()).models || []).map((m) => m.name.replace('models/', '')).filter((n) => /tts/i.test(n));
    const ordered = [...PREFERRED_TTS.filter((m) => ids.includes(m)), ...ids.filter((m) => !PREFERRED_TTS.includes(m) && !/2\.5/.test(m))];
    ttsModels = ordered.length ? ordered : PREFERRED_TTS;
  } catch {
    ttsModels = PREFERRED_TTS;
  }
  return ttsModels;
}

async function geminiSpeak(key, text, river) {
  if (Date.now() < geminiPausedUntil) throw new Error('gemini tts paused (quota)');
  const models = process.env.TTS_MODEL ? [process.env.TTS_MODEL] : await geminiModels(key);
  let lastErr;
  for (const model of models.slice(0, 2)) {
    try {
      const r = await fetch(`${GEMINI}/models/${model}:generateContent?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          // Only the text itself: style instructions get read aloud or slow the speech down.
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES[river] || 'Kore' } } },
          },
        }),
      });
      if (r.status === 429) {
        geminiPausedUntil = Date.now() + 60000;
        throw new Error('gemini tts quota exceeded');
      }
      const d = await r.json();
      const part = d?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
      if (part?.data) return { audio: part.data, mime: toMime(part.mimeType) };
      lastErr = new Error(d?.error?.message || `no audio from ${model}`);
    } catch (e) {
      lastErr = e;
      if (/quota/.test(e.message)) break;
    }
  }
  throw lastErr || new Error('tts failed');
}

// Gemini may return raw PCM ("audio/L16;rate=24000"); browsers need WAV.
function toMime(m = '') {
  return /wav|mpeg|mp3|ogg/i.test(m) ? m : `pcm:${(m.match(/rate=(\d+)/) || [])[1] || 24000}`;
}
function pcmToWav(b64, rate) {
  const pcm = Buffer.from(b64, 'base64');
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]).toString('base64');
}

async function cloudSpeak(key, text, lang, river, mood) {
  const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: lang === 'te' ? 'te-IN' : 'en-IN', ssmlGender: 'FEMALE' },
      audioConfig: { audioEncoding: 'MP3', speakingRate: 0.95, pitch: (CLOUD_PITCH[river] || 0) + (mood === 'sick' ? -3 : 0) },
    }),
  });
  const d = await r.json();
  if (!d.audioContent) throw new Error(d?.error?.message || 'cloud tts failed');
  return { audio: d.audioContent, mime: 'audio/mpeg' };
}

// POST { text, lang, river, mood } → { audio: base64, mime }
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { text = '', lang = 'en', river = 'krishna', mood = 'stressed' } = await readBody(req);
    const clean = String(text).replace(/[*_#]/g, '').trim().slice(0, 600);
    if (!clean) return send(res, 400, { error: 'text required' });
    const k = cacheKey(lang, river, mood, clean);
    const hit = memory.get(k) || readDisk(k);
    if (hit) return send(res, 200, hit);

    let out = null, err = null;
    const cloudKey = process.env.GOOGLE_TTS_API_KEY;
    const aiKey = process.env.AI_API_KEY || process.env.GEMINI_API_KEY;
    if (cloudKey) {
      try { out = await cloudSpeak(cloudKey, clean, lang, river, mood); } catch (e) { err = e; }
    }
    if (!out && aiKey && process.env.TTS_PROVIDER !== 'cloud') {
      try { out = await geminiSpeak(aiKey, clean, river); } catch (e) { err = e; }
    }
    if (!out) return send(res, 503, { error: String(err?.message || 'no tts configured'), fallback: true });
    if (out.mime.startsWith('pcm:')) out = { audio: pcmToWav(out.audio, Number(out.mime.slice(4))), mime: 'audio/wav' };
    if (memory.size > 300) memory.delete(memory.keys().next().value);
    memory.set(k, out);
    writeDisk(k, out);
    send(res, 200, out);
  } catch (e) {
    send(res, 503, { error: String(e.message || e), fallback: true });
  }
}
