import { aiConfig, activeModel, send } from '../lib/ai.js';

// Firebase web config is public by design (security comes from firestore.rules).
function firebaseConfig() {
  const e = process.env;
  if (!e.FIREBASE_PROJECT_ID || !e.FIREBASE_API_KEY) return null;
  return {
    apiKey: e.FIREBASE_API_KEY,
    authDomain: e.FIREBASE_AUTH_DOMAIN || `${e.FIREBASE_PROJECT_ID}.firebaseapp.com`,
    projectId: e.FIREBASE_PROJECT_ID,
    appId: e.FIREBASE_APP_ID || undefined,
    emulator: e.FIREBASE_EMULATOR || undefined, // e.g. 127.0.0.1:8085 for local testing
  };
}

export default function handler(req, res) {
  const { key, model } = aiConfig();
  send(res, 200, {
    ai: Boolean(key),
    model: key ? activeModel() : null,
    telegram: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    firebase: firebaseConfig(),
    tts: Boolean(key || process.env.GOOGLE_TTS_API_KEY) && process.env.TTS_PROVIDER !== 'browser',
  });
}
