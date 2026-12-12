import { callAI, readBody, send, LANG_NAME } from '../lib/ai.js';

// POST { river, lang, health, reports, date }
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { river = {}, lang = 'en', health = {}, reports = [], date } = await readBody(req);
    const prompt = `You are ${river.name}, a river in India (${river.persona}).
Write today's diary entry (${date}) in first person, in ${LANG_NAME[lang] || 'English'}.
Your health score is ${health.score}/100 (${health.mood}). Dissolved oxygen ${health.do} mg/L, BOD ${health.bod} mg/L.
Citizens reported ${reports.length} pollution incidents${reports.length ? `, latest: ${reports[reports.length - 1].category} near ${reports[reports.length - 1].place}` : ''}.
5 to 7 sentences. Emotional, specific, hopeful at the end, thanking the people who reported. Plain text, no title, no emojis.
End with a one-line signature like "— ${river.name}".`;
    const entry = await callAI([{ role: 'user', content: prompt }], { maxTokens: 500 });
    send(res, 200, { entry: entry.trim() });
  } catch (err) {
    send(res, 503, { error: String(err.message || err), fallback: true });
  }
}
