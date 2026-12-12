# 🌿 Prakruti · When Nature Speaks

**Nature gets a voice, and a lawyer.**

Rivers like Krishna, Godavari, Ganga and Yamuna become AI characters. They talk in **Telugu and English**, show their health from water data, collect citizen reports, lock the evidence in a tamper-proof chain, and **file their own formal complaint** when 5 reports pile up at one spot.

Built for **SustainTech Sprint 2K26** (ACM LBRCE) · Track: AI for Sustainability · SDGs 6, 10, 11, 12, 13, 16

---

## ✨ Features

| | Feature | What it does |
|---|---|---|
| 🗣️ | **Talk to Nature** | Chat with 4 rivers in Telugu or English, by typing or by voice. The river answers out loud. |
| 📊 | **Health Card** | Health score from dissolved oxygen, BOD, pH and fecal coliform, shown as a face that is happy, stressed or crying. |
| 📸 | **Report & Protect** | Upload a photo. AI detects the pollution type and severity, and the report is pinned on a map. |
| 🕶️ | **Silent Witness** | Anonymous reports. No name stored. |
| 🔗 | **Evidence Ledger** | Every report is chained with SHA-256 hashes. Press "Try to tamper" to show the chain breaking. |
| ⚖️ | **Nature Files a Complaint** | At 5 reports near a hotspot, the river writes an official complaint letter to the Pollution Control Board. Downloadable as a PDF. |
| 📱 | **The River Messages You** | Telegram alert to guardians, plus an on-screen phone notification. |
| 👨‍🌾 | **Village Voice Mode** | Tap a big mic and speak in Telugu. No reading or typing needed. |
| 🔮 | **Future Mirror** | Slide from 2026 to 2040 and watch the river die or recover. |
| 📔 | **Nature's Diary** | The river writes today's diary page. Shareable. |
| 🧾 | **Carbon Receipt** | Scan a shop bill and see the CO₂ bill, with greener swaps like majjiga instead of a cool drink. |
| 🏆 | **Green Guardians** | Points, badges and a leaderboard. |
| ☁️ | **Live Room (Firebase)** | Reports sync instantly across all devices. Judges scan a QR code and report from their own phones. |

**Demo Mode:** with no API key or internet, the app still works using built-in replies. Your demo never breaks.

---

## 🚀 Run it on your laptop (2 minutes)

Needs **Node.js 18 or newer**. There are no packages to install.

```bash
cd prakruti
npm start
```

Open **http://localhost:3000**. Use **Chrome or Edge** for voice features.

### Turn on live AI (free)

1. Get a free Gemini key at https://aistudio.google.com/apikey
2. Copy `.env.example` to `.env`
3. Put your key in it: `AI_API_KEY=your-key-here`
4. Restart `npm start`. The top-right badge changes from **Demo Mode** to **AI Live**.

Any OpenAI-compatible provider works (OpenRouter, OpenAI, Groq). Set `AI_BASE_URL` and `AI_MODEL` in `.env`.

### Turn on Telegram alerts (optional)

1. In Telegram, message **@BotFather**, send `/newbot`, and copy the token into `TELEGRAM_BOT_TOKEN`.
2. Send any message to your new bot.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy the number after `"chat":{"id":` into `TELEGRAM_CHAT_ID`.
4. Restart. Now every report sends a message from the river to your phone.

### Turn on Firebase live sync (recommended for the demo)

With Firebase, reports are saved in the cloud and appear **instantly on every device**. A judge can scan a QR code, report from their own phone, and the river reacts on the projector.

1. Go to https://console.firebase.google.com and click **Create a project** (Google Analytics is not needed).
2. In the left menu, open **Build → Firestore Database → Create database**. Pick a location near you (for example `asia-south1`, Mumbai) and start in **production mode**.
3. Open the **Rules** tab, paste everything from [`firestore.rules`](firestore.rules), and click **Publish**.
4. Go to **Project settings** (⚙️) → **Your apps** → click the **`</>`** (Web) icon → register an app (no hosting needed).
5. From the `firebaseConfig` it shows, copy three values into `.env` (or into Vercel's Environment Variables):
   ```
   FIREBASE_API_KEY=...       (apiKey)
   FIREBASE_PROJECT_ID=...    (projectId)
   FIREBASE_APP_ID=...        (appId)
   ```
6. Restart. A red **● Live** button appears at the top. Click it to show the QR code.

**How it works**
- Reports and complaints are stored in Firestore under `rooms/{room}/…`.
- Each new report is added in a **transaction**, so the hash chain stays correct even when many phones report at the same moment.
- The security rules make evidence **append-only**: nobody can edit or delete a report, not even the app makers. That's a strong line for judges.
- **Rooms:** "Reset demo data" (bottom of the page) starts a fresh room, such as `demo-x7k2p`, without deleting anything. The QR code always points to the current room.
- If Firebase can't be reached, the app falls back to saving on the device, so the demo keeps working.
- The QR code needs a public address. Use your Vercel link, since phones can't open `localhost`.

**Test without a Firebase account (optional):** with Java installed, run
`npx firebase-tools emulators:start --only firestore --project demo-prakruti`
and set `FIREBASE_API_KEY=demo-key`, `FIREBASE_PROJECT_ID=demo-prakruti`, `FIREBASE_EMULATOR=127.0.0.1:8085` in `.env`.

---

## 🌍 Deploy (free)

### Vercel (recommended)
1. Push this folder to a GitHub repository.
2. Go to https://vercel.com, click **Add New → Project**, and import the repository.
3. Under **Environment Variables**, add `AI_API_KEY`, the three `FIREBASE_` values, and the Telegram ones if you use them.
4. Click **Deploy**. You get a link like `prakruti.vercel.app`.

### Render / Railway
Create a **Web Service** from the repo. Build command: *(empty)*. Start command: `npm start`. Add the same environment variables.

> HTTPS is needed for the microphone and the hash chain. Vercel and Render give you HTTPS automatically. `localhost` also works.

---

## 🎤 3-minute pitch script

| Time | Say / do |
|---|---|
| 0:00 | **Hook.** "In 2017, New Zealand gave a river the rights of a person. India's courts called the Ganga and Yamuna living entities. But a river still can't speak, and it can't file a complaint. So we built Prakruti." |
| 0:20 | **Problem.** Show one real CPCB number for the stretch you present. "People see pollution every day. Complaints get lost, ignored, or deleted." |
| 0:45 | **Talk tab.** Switch to **తెలుగు**. Tap 🎙️ and ask "ఈరోజు నువ్వు ఎలా ఉన్నావు?" Krishnamma answers out loud. Point at her sad face and the health card. |
| 1:15 | **Report tab.** Upload a dumping photo. AI detects it. Submit. The progress bar fills to 5 of 5. |
| 1:45 | ⭐ **The complaint is filed.** The gavel appears. Open the letter. "The river just filed an official complaint, with evidence nobody can delete." |
| 1:55 | **Optional, if Firebase is on:** click **● Live** and invite a judge to scan the QR code and report from their phone. The projector reacts instantly. |
| 2:05 | **Action tab.** Press **Try to tamper**, then **Verify chain**. It turns red. "Even an official cannot quietly change this evidence." |
| 2:20 | ⭐ **Future tab.** Switch to Yamuna. Drag to 2040 and let the line play. Then press **If people act**. Pause for a moment. |
| 2:45 | **Scale and close.** "Any river, lake or forest in India just needs a data file. We didn't build an app to save nature. We built one so nature can save itself." |

### Before the demo
- Press **Reset demo data** (bottom of the page) so the counter is at 4 of 5 again. With Firebase on, this starts a fresh room.
- Keyboard shortcuts **1 to 8** switch tabs quickly.
- Telugu voice output needs a Telugu voice on the device. **Android Chrome** has one. On Windows, add one under *Settings → Time & language → Speech*.
- Record a backup video of the full demo.
- Replace the sample water values in `public/js/data.js` with real CPCB/APPCB numbers.

### Questions judges may ask
- **"Is the water data real?"** The values are samples for the demo. The structure matches CPCB monitoring data (DO, BOD, pH, fecal coliform), so you can plug in live data.
- **"Is this a real blockchain?"** It's a SHA-256 hash chain, the same idea blockchains use for tamper-evidence, without mining costs. It can be anchored on a public chain later.
- **"Did the Ganga ruling stand?"** The Supreme Court stayed the 2017 Uttarakhand High Court order a few months later. The need it pointed to is real, and Prakruti makes it practical.
- **"Where is the data stored?"** In Google Cloud Firestore. Security rules make every report append-only, so even we cannot delete evidence.
- **"How does it scale?"** Each river is one entry in `data.js`. Adding a new one takes minutes.

---

## 🗂️ Project structure

```
prakruti/
├── server.js            Local server (no dependencies)
├── api/                 Serverless functions (Vercel) – also used by server.js
│   ├── chat.js          River conversation (AI)
│   ├── vision.js        Photo check + bill reading (AI vision)
│   ├── diary.js         Daily diary (AI)
│   ├── telegram.js      Telegram alerts
│   └── status.js        Which features are switched on
├── lib/ai.js            OpenAI-compatible AI client
├── firestore.rules      Firebase security rules (append-only evidence)
├── firebase.json        Firestore emulator config (for local testing)
└── public/
    ├── index.html
    ├── styles.css
    └── js/
        ├── app.js       All screens and logic
        ├── data.js      Rivers, water data, carbon factors, badges
        ├── i18n.js      English + Telugu text and offline replies
        ├── store.js     SHA-256 evidence chain, local or Firebase
        └── art.js       River face + Future Mirror scene (SVG)
```

---

## 🆕 New in v2

### 🎙️ Real river voices (natural Telugu)
- Each river has its own voice (Krishna, Godavari, Ganga and Yamuna sound different), and the mouth moves with the sound.
- Uses your **Gemini key**, so no extra setup. If you add `GOOGLE_TTS_API_KEY` (see `.env.example`), Google Cloud Text-to-Speech is used first, which has a much bigger free quota.
- ⚠️ Gemini's free voice quota is small. If it runs out, the app pauses it for a minute and uses the browser voice.
- Every voice line is saved in `.tts-cache/`. **Rehearse your demo once on the stage laptop:** every line you play becomes instant and free on stage.

### 🌊 River Council (rivers talk to each other)
- Tab **Council** (shortcut 3). Pick two rivers and a topic, then press **Start conversation**.
- The rivers only use the verified facts in `public/js/facts.js`. Each fact shows a **📎 Source** chip that links to the news report.
- Six short turns, with the next voice loaded while the current river speaks.

### 🎬 Presentation Mode (for the projector)
- Click **🎬 Present** (or press **P**).
- **Hold SPACE** (or the mic button) and ask a question. The river answers out loud with big word-by-word subtitles.
- **Conversation mode** switch: after each answer it listens again by itself.
- Keys: **← →** switch river · **T** Telugu/English · **F** fullscreen · **C** River Council · **Esc** exit.
- If Firebase is on, the QR code and the live "4 / 5 reports" counter are shown on screen, and new reports from phones make the river react.

### 🤖 AI model auto-switch
Google retires model names often. If the configured model is gone, the app now finds a working Gemini model by itself (default: `gemini-flash-lite-latest`).
