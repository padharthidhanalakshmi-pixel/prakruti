import { callAI, extractJSON, readBody, send, LANG_NAME } from '../lib/ai.js';

const TOPICS = {
  how: 'how each of you is feeling today and why',
  clean: 'who is trying to clean you and whether it is working',
  fear: 'what you are most afraid of for the future',
  people: 'a heartfelt message to the people listening',
};

// POST { a, b, topic, lang } where a/b = { id, name, persona, health, facts: [text] }
// → { turns: [{ speaker, text, fact }] }
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { a, b, topic = 'how', lang = 'en' } = await readBody(req);
    const describe = (r) => `${r.id}: ${r.name}. ${r.persona}
Health: score ${r.health.score}/100 (${r.health.mood}), dissolved oxygen ${r.health.do} mg/L, BOD ${r.health.bod} mg/L.
Facts this river may use (numbered, use ONLY these, word-for-word numbers):
${(r.facts || []).map((f, i) => `  [${i}] ${f}`).join('\n') || '  (none)'}`;

    const prompt = `Write a short spoken conversation between two Indian rivers who are sisters.

${describe(a)}

${describe(b)}

Topic: ${TOPICS[topic] || TOPICS.how}.

Rules:
- Exactly 6 turns, alternating, starting with "${a.id}".
- Each turn is ONE short sentence (at most 22 words), first person, warm, emotional, natural speech. No emojis, no markdown.
- Use the facts naturally where they fit. When a turn uses a fact, set "fact" to its number for that speaker, else null.
- NEVER invent numbers, names, events or dates that are not in the facts or health data.
- The last turn is hopeful and asks the listeners to act (report pollution in Prakruti, carry a cloth bag, etc).
- Language: ${LANG_NAME[lang] || 'English'}.

Return ONLY JSON: [{"speaker":"${a.id}","text":"...","fact":0 or null}, ...]`;

    const text = await callAI([{ role: 'user', content: prompt }], { temperature: 0.85, maxTokens: 1400 });
    const turns = extractJSON(text)
      .filter((t) => t && (t.speaker === a.id || t.speaker === b.id) && t.text)
      .slice(0, 10)
      .map((t) => ({ speaker: t.speaker, text: String(t.text).trim(), fact: Number.isInteger(t.fact) ? t.fact : null }));
    if (turns.length < 4) throw new Error('too few turns');
    send(res, 200, { turns });
  } catch (err) {
    send(res, 503, { error: String(err.message || err), fallback: true });
  }
}
