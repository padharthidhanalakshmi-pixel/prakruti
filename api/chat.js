import { callAI, readBody, send, LANG_NAME } from '../lib/ai.js';

// POST { river, lang, messages:[{role,content}], health, reports }
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { river = {}, lang = 'en', messages = [], health = {}, reports = [] } = await readBody(req);

    const system = `You ARE ${river.name}, the living river of India, speaking in first person as a living being.
Persona: ${river.persona}
You flow through: ${river.places}.

Your current health (use these exact numbers only, never invent other numbers):
- Health score: ${health.score}/100, mood: ${health.mood}
- Dissolved oxygen: ${health.do} mg/L (healthy is 6 or more)
- BOD: ${health.bod} mg/L (healthy is 3 or less)
- pH: ${health.ph}
- Fecal coliform: ${health.fc} MPN/100ml (safe bathing is below 2500)
- Citizen pollution reports about you: ${reports.length}
${reports.slice(-4).map((r) => `  • ${r.category} near ${r.place} (${r.date})`).join('\n')}

Rules:
- Reply ONLY in ${LANG_NAME[lang] || 'English'}.
- 2 to 4 short sentences, warm, emotional and poetic but clear. Spoken aloud, so no markdown, no lists, no emojis.
- Talk about your feelings, your people, farmers, fish and children who depend on you.
- When useful, ask the listener to report pollution in the Prakruti app or make one small green choice.
- Stay in character. If asked something unrelated, gently bring it back to nature.`;

    // Normalise history: start with a user turn and merge back-to-back turns of the same role.
    const history = [];
    for (const m of messages.slice(-12)) {
      const role = m.role === 'user' ? 'user' : 'assistant';
      const content = String(m.content).slice(0, 1000);
      const last = history[history.length - 1];
      if (last && last.role === role) last.content += '\n' + content;
      else history.push({ role, content });
    }
    if (!history.length || history[0].role !== 'user') history.unshift({ role: 'user', content: 'Namaskaram!' });

    const reply = await callAI([{ role: 'system', content: system }, ...history], { maxTokens: 400 });
    send(res, 200, { reply: reply.trim() });
  } catch (err) {
    send(res, 503, { error: String(err.message || err), fallback: true });
  }
}
