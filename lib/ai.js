// Shared AI helper. Works with any OpenAI-compatible API:
// Google Gemini (free key, default), OpenRouter, OpenAI, Groq, etc.

const DEFAULT_BASE = 'https://generativelanguage.googleapis.com/v1beta/openai';
const DEFAULT_MODEL = "gemini-flash-lite-latest"; // fast, cheap, good Telugu

export function aiConfig() {
  return {
    key: process.env.AI_API_KEY || process.env.GEMINI_API_KEY || '',
    base: (process.env.AI_BASE_URL || DEFAULT_BASE).replace(/\/$/, ''),
    model: process.env.AI_MODEL || DEFAULT_MODEL,
  };
}

export function aiEnabled() {
  return Boolean(aiConfig().key);
}

// If the configured model is retired (providers do this often), ask the provider
// which models exist and switch to the best "flash" chat model automatically.
let autoModel = null;

async function pickAvailableModel(base, key, failed) {
  const res = await fetch(`${base}/models`, { headers: { Authorization: `Bearer ${key}` } });
  if (!res.ok) return null;
  const data = await res.json();
  const ids = (data.data || data.models || [])
    .map((m) => String(m.id || m.name || '').replace(/^models\//, ''))
    .filter((id) => id && id !== failed && !/embed|tts|audio|image|live|vision-only|aqa|imagen|veo|robotics|computer-use/i.test(id));
  const score = (id) => {
    let s = 0;
    if (/flash/i.test(id)) s += 100;
    if (/lite/i.test(id)) s += 10; // cheaper, still good for this app
    if (/preview|exp/i.test(id)) s -= 50;
    const v = parseFloat((id.match(/(\d+(\.\d+)?)/) || [])[1] || '0');
    return s + v;
  };
  ids.sort((a, b) => score(b) - score(a));
  return ids[0] || null;
}

export async function callAI(messages, opts = {}) {
  const { key, base, model } = aiConfig();
  if (!key) throw new Error('NO_KEY');
  try {
    return await callModel(autoModel || model, messages, opts);
  } catch (err) {
    if (!/AI_HTTP_404|AI_HTTP_400.*model/i.test(String(err.message))) throw err;
    const next = await pickAvailableModel(base, key, autoModel || model);
    if (!next) throw err;
    console.warn(`AI model "${autoModel || model}" unavailable, switching to "${next}"`);
    autoModel = next;
    return callModel(next, messages, opts);
  }
}

export function activeModel() {
  return autoModel || aiConfig().model;
}

async function callModel(model, messages, { temperature = 0.8, maxTokens = 600 } = {}) {
  const { key, base } = aiConfig();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, temperature, max_tokens: maxTokens }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI_HTTP_${res.status}: ${text.slice(0, 300)}`);
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI_EMPTY');
    return Array.isArray(content) ? content.map((c) => c.text || '').join('') : String(content);
  } finally {
    clearTimeout(timer);
  }
}

export function extractJSON(text) {
  const cleaned = text.replace(/```json|```/g, '');
  const start = cleaned.search(/[\[{]/);
  if (start === -1) throw new Error('NO_JSON');
  const open = cleaned[start];
  const close = open === '{' ? '}' : ']';
  const end = cleaned.lastIndexOf(close);
  return JSON.parse(cleaned.slice(start, end + 1));
}

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(obj));
}

export const LANG_NAME = { en: 'English', te: 'Telugu (తెలుగు script only)' };
