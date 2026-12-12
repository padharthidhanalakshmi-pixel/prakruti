import { callAI, extractJSON, readBody, send, LANG_NAME } from '../lib/ai.js';

// POST { mode: 'report' | 'bill', image: dataURL, lang }
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { mode = 'report', image, lang = 'en' } = await readBody(req);
    if (!image || !image.startsWith('data:image')) return send(res, 400, { error: 'image required' });

    const prompt =
      mode === 'bill'
        ? `This is a shopping bill or a photo of groceries from India. List the items you can read.
For each item estimate its carbon footprint in kg CO2e (approximate, realistic) and suggest a greener Indian alternative.
Return ONLY JSON: {"items":[{"name":"...","qty":"...","price":number or null,"co2":number,"swap":"...","swapCo2":number}]}
Write "name" in English and "swap" in ${LANG_NAME[lang] || 'English'}. Maximum 10 items.`
        : `You check citizen photos for a river-protection app.
Look at this photo. Return ONLY JSON:
{"isPollution": true/false,
 "category": one of "plastic","sewage","industrial","dumping","foam","burning","other",
 "severity": 1-5,
 "description": "one sentence in ${LANG_NAME[lang] || 'English'} describing what you see"}
If the photo shows no pollution, set isPollution false.`;

    const text = await callAI(
      [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: image } },
          ],
        },
      ],
      { temperature: 0.2, maxTokens: 800 }
    );
    send(res, 200, extractJSON(text));
  } catch (err) {
    send(res, 503, { error: String(err.message || err), fallback: true });
  }
}
