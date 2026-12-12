import { readBody, send } from '../lib/ai.js';

// POST { text, chatId? }  → sends a Telegram message from the river's bot.
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  try {
    const { text, chatId } = await readBody(req);
    const target = chatId || process.env.TELEGRAM_CHAT_ID;
    if (!token || !target) return send(res, 200, { sent: false, reason: 'not_configured' });
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: target, text: String(text).slice(0, 3500) }),
    });
    const data = await r.json();
    send(res, 200, { sent: Boolean(data.ok), reason: data.ok ? undefined : data.description });
  } catch (err) {
    send(res, 200, { sent: false, reason: String(err.message || err) });
  }
}
