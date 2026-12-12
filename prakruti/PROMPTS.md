# Prakruti · Build prompts for Claude in VS Code

Open the `prakruti` folder in VS Code, open Claude, and paste **one prompt at a time**.
After each one: run `npm start`, test it in Chrome, and commit before starting the next.

Order: **1 → 2 → 3 → 4 → 5**. Prompt 1 (Telugu voice) comes first because prompts 2 and 3 use it.

---

## Prompt 0 · Paste this first in every new chat

```
You are working on Prakruti, a hackathon web app where Indian rivers (Krishna,
Godavari, Ganga, Yamuna) talk as AI characters in Telugu and English.

Read README.md first, then public/js/app.js, public/js/data.js, public/js/i18n.js,
public/js/store.js, public/js/art.js, api/*.js and lib/ai.js before changing anything.

Rules for every change:
- Plain HTML/CSS/JS with ES modules. No build step, no npm packages, no frameworks.
- Every new UI text must exist in BOTH English and Telugu in i18n.js (T.en and T.te).
- Every AI feature must keep working with no API key: add an offline fallback,
  like fallbackReply() in i18n.js. The live demo must never break.
- Server code goes in api/*.js (Vercel serverless style: export default handler(req, res))
  and must also be registered in the routes table in server.js.
- Never put secret keys in frontend code. Secrets come from .env / Vercel env vars.
- Match the existing dark glass design in styles.css and the per-river --accent colours.
- Never invent facts or numbers. River facts only come from public/js/facts.js.
- When done, list what you changed and how to test it.
```

---

## Prompt 1 · Real Telugu voice (Google Cloud Text-to-Speech)

**Before this prompt:** in Google Cloud Console, select project `prakruti-11c96`, go to **APIs & Services → Library**, enable **Cloud Text-to-Speech API**, then go to **APIs & Services → Credentials → Create credentials → API key**. Restrict the key to the Text-to-Speech API. Add it to `.env` as `GOOGLE_TTS_API_KEY=...`

```
Add a real Telugu and English voice using Google Cloud Text-to-Speech, because most
Windows laptops have no Telugu voice and the river goes silent on stage.

1. Create api/tts.js: POST { text, lang, river }.
   - Use the REST endpoint https://texttospeech.googleapis.com/v1/text:synthesize?key=GOOGLE_TTS_API_KEY
   - lang "te" → languageCode "te-IN", lang "en" → "en-IN".
   - Pick voices that exist: first call GET https://texttospeech.googleapis.com/v1/voices?languageCode=te-IN
     once, cache the list in memory, and prefer a female voice for Krishna, Godavari and
     Ganga and a different female voice for Yamuna, so each river sounds different.
   - Slightly lower speakingRate (0.92) and adjust pitch per river (sick river = lower pitch).
   - Return { audio: base64 MP3 }. If no key or error, return 503 with { fallback: true }.
   - Limit text to 900 characters. Register the route in server.js.
2. In app.js, change speak(text) so it:
   - calls /api/tts first, plays the MP3 with an Audio element,
   - caches audio per text in a Map so replays are instant,
   - falls back to speechSynthesis exactly like today if TTS fails,
   - keeps body.speaking on while audio plays.
3. Lip-sync: use the Web Audio API AnalyserNode on the playing audio and scale the
   river avatar's mouth (in art.js, give the mouth path an id or class) with the
   volume, so the river's mouth moves with her words.
4. /api/status should return tts: true when GOOGLE_TTS_API_KEY is set.
5. Add GOOGLE_TTS_API_KEY to .env.example with setup steps, and a README section.
Test in Telugu on the Talk tab and confirm sound plays on a laptop with no Telugu voice.
```

---

## Prompt 2 · Rivers talk to each other (River Council)

```
Add a new tab "River Council" (Telugu: "నదుల సభ", icon 🌊) where two rivers have a
spoken conversation with each other. This is our most unique feature.

1. Create public/js/facts.js exporting RIVER_FACTS: for each river an array of
   { en, te, source, date } facts. Use ONLY the facts I give below. Do not add more.
2. UI (new view in app.js, styles in styles.css):
   - Two river avatars facing each other on a stage, each with its own --accent colour.
   - Two dropdowns to pick the rivers (default Krishna and Godavari), a topic picker:
     "How are you?", "Who is cleaning you?", "What do you fear?", "Message to the people",
     and a big "Start conversation" button.
   - Speech bubbles appear one by one. The speaking river glows and its mouth moves,
     the other dims. Subtitles under them. A small "Source" chip on any line that
     uses a fact, showing where it came from.
3. Create api/council.js: POST { riverA, riverB, topic, lang, factsA, factsB, healthA, healthB }.
   Ask the AI for 8 short turns alternating A and B as JSON:
   [{ "speaker": "krishna", "text": "...", "factIndex": 0 | null }].
   System prompt: each river speaks in first person as a sister, warm and emotional,
   uses ONLY the provided facts and health numbers, never invents numbers, the
   conversation ends with a hopeful line asking people to act. Reply in Telugu
   script only when lang is te. Register it in server.js.
4. Play the conversation turn by turn using speak() (wait for each line to finish).
   Each river uses its own voice (see api/tts.js) or pitch.
5. Offline fallback: write 2 scripted conversations per topic in i18n.js
   (Krishna↔Godavari and Ganga↔Yamuna) built from the same facts.
6. Add the tab to VIEWS and the bottom nav, plus keyboard shortcut 9.

FACTS (verified, use exactly these):

Ganga:
- en: "Under the Namami Gange programme, 4,263 million litres per day of sewage
  treatment capacity has been built (government figure, June 2026)."
  source: "Ministry of Jal Shakti / NMCG", date: "2026-06"
- en: "355 of 524 sanctioned Namami Gange projects (68%) were completed by February 2026."
  source: "Ministry of Jal Shakti", date: "2026-02"
- en: "CPCB monitors Ganga water quality at 112 locations. In 2025 data, most stretches in
  Uttarakhand, Jharkhand, Bihar and West Bengal met bathing standards for BOD, with exceptions."
  source: "Ministry of Jal Shakti (PIB)", date: "2026-01"
- en: "India's first dolphin rescue ambulance, launched in January 2026, helped rescue
  and release eight Gangetic dolphins." source: "NMCG", date: "2026"
- en: "An independent Bloomberg investigation reported that large stretches remain polluted
  despite the spending. The government disputed its method." source: "Bloomberg / NMCG reply", date: "2026"

Godavari:
- en: "In 2026, officials described pollution entering the Godavari from towns, industries,
  villages and aquaculture as critical." source: "Telangana Today", date: "2026-06"
- en: "Andhra Pradesh set up a special task force in May 2026 to stop pollution in the Godavari."
  source: "News On AIR", date: "2026-05"
- en: "The Deputy Chief Minister announced Rs 100 crore to curb Godavari pollution and asked
  for visible improvement within six months." source: "Deccan Chronicle", date: "2026"
- en: "The river at Rajamahendravaram was reported unsafe for drinking or ritual bathing
  ahead of the 2027 Pushkaralu." source: "NewsBytes", date: "2026"

Krishna:
- en: "Chief Minister Chandrababu Naidu called for a statewide movement so that waste and
  sewage never enter the Krishna and Godavari." source: "Deccan Chronicle", date: "2026"
- en: "A 2014 study found the highest mercury levels on the Indian coast in sediments of
  the Krishna and Godavari catchments." source: "Deccan Chronicle (2014)", date: "2014"

Yamuna:
- en: "Toxic white foam regularly covers the Yamuna at Okhla and Kalindi Kunj in Delhi."
  source: "widely reported", date: "recurring"

Also write a natural Telugu translation (te) for every fact.
```

> ✅ Before the event, open each source link (listed at the bottom of this file) and double-check the numbers. Judges may ask "where is this from?".

---

## Prompt 3 · Presentation Mode (for the projector)

```
Add a full-screen Presentation Mode for the stage. Route: #stage. Open it with a
"🎬 Present" button in the top bar and the keyboard key P.

1. Layout (no top bar, no nav, true fullscreen via requestFullscreen()):
   - A giant river avatar (about 55% of screen height) centred, slowly breathing,
     with soft animated water ripples and the river's accent glow behind it.
   - The river's name in large display font and her health score ring + mood.
   - Big subtitles (36–48px) at the bottom showing what the river is saying, word by
     word as she speaks. The judge's question appears above in smaller text.
   - Bottom-left corner: the Live QR code (reuse openLive's qrDataURL) with "Scan to report".
   - Bottom-right: report counter "4 / 5 → complaint" for the current river.
2. Voice conversation:
   - Hold SPACE (or the big mic button) to talk. Release to send. Use SpeechRecognition
     with the current language (te-IN or en-IN).
   - Also a "Conversation" toggle: after the river finishes speaking, listen again
     automatically (hands-free). Show a live sound-wave ring around the avatar while
     listening (Web Audio AnalyserNode on the microphone).
   - Answers come from askRiver() logic, but keep answers to 2–3 sentences on stage.
3. Live reactions: when a new report arrives (onRemoteReports) or a complaint is
   filed, the avatar reacts on the big screen: a short animation, the river thanks
   the reporter out loud, and the counter updates.
4. Keys: ← → switch river, T switches Telugu/English, F toggles fullscreen,
   C starts a River Council conversation if it exists, Esc exits to Home.
5. Make sure no popup or toast covers the avatar; toasts appear at the top centre.
All text in English and Telugu. Test at 1920×1080 and on a laptop screen.
```

---

## Prompt 4 · Telegram bot: two-way (citizens report through Telegram)

**Before this prompt:** create the bot with @BotFather and put `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in `.env` (see README).

```
Upgrade Telegram from one-way alerts to a two-way "Talk to your river" bot.

1. Create api/telegram-webhook.js that receives Telegram updates (POST from Telegram).
   Verify the header X-Telegram-Bot-Api-Secret-Token equals TELEGRAM_WEBHOOK_SECRET.
2. Commands (reply in Telugu if the user's Telegram language_code is "te", else English):
   /start  → welcome message from the river + list of commands + buttons to pick a river
             (inline keyboard: Krishna, Godavari, Ganga, Yamuna). Remember the choice per chat.
   /status → the river's health score, mood emoji and number of reports.
   /diary  → today's diary entry (reuse the diary logic and its offline fallback).
   Any text → the river answers in character (reuse the chat prompt from api/chat.js).
   A photo  → check it with the vision logic from api/vision.js, then ask the user to
             share their location (reply keyboard with request_location: true).
   Location after a photo → create a citizen report.
3. Creating reports from the server: write to Cloud Firestore through its REST API
   (https://firestore.googleapis.com/v1/projects/{FIREBASE_PROJECT_ID}/databases/(default)/documents)
   using FIREBASE_API_KEY. The report must follow exactly the same hash chain as
   public/js/store.js (canonical JSON, SHA-256 with node:crypto, index and prevHash from
   rooms/{room}/meta/chain) and must be done in a Firestore transaction
   (beginTransaction + commit) so it never breaks the chain. Use room "main" or
   TELEGRAM_ROOM from env. Mark source: "telegram". Never store the user's name or
   Telegram ID (Silent Witness).
4. After saving, reply: "Thank you. Your report #N is locked in my evidence chain."
   If it pushes the hotspot to 5 reports, file the complaint the same way as
   checkComplaint() and announce it in the bot and in TELEGRAM_CHAT_ID.
5. Add scripts/set-webhook.mjs that calls setWebhook with the deployed Vercel URL
   + /api/telegram-webhook and the secret, and explain in README how to run it
   once after deploying: node scripts/set-webhook.mjs https://your-app.vercel.app
6. Register the route in server.js. Add new env vars to .env.example.
Make sure firestore.rules still allows these writes; do not weaken the
"no update, no delete" rules for reports.
```

---

## Prompt 5 · Make the UI look next-level (with Higgsfield AI art)

### 5a · Generate the art (Higgsfield)

The Higgsfield connector in this Claude session is **read-only**, so it can't generate images here. Add the full connector (steps at https://higgsfield.ai/mcp?tab=claude) or paste these prompts into the Higgsfield website. Use the **same style for all** so they match.

**River portraits (square, one per river, change the colours):**
```
A gentle glowing water spirit shaped like a flowing river, formed entirely of
translucent [deep blue and cyan] water with soft light inside, calm kind eyes,
tiny fish and lotus petals swirling in the water, dark navy background with soft
aurora light, Pixar-style 3D render, cinematic lighting, highly detailed, centered,
no text
```
Colours: Krishna = *deep blue and cyan* · Godavari = *emerald green and turquoise* · Ganga = *golden amber and rose* · Yamuna = *violet and magenta*.

**Hero background video (looping, 5–8 seconds, 16:9):**
```
Slow cinematic aerial flight over a calm Indian river at dawn, mist over the water,
green paddy fields on both banks, soft golden light, gentle ripples, seamless
loop, no people, no text, dark moody colour grade
```

**Future Mirror pairs (16:9, same camera angle for both):**
```
BAD 2040: The same Indian river in 2040, dried and polluted, grey foam and plastic
on dark water, dead trees, smoggy brown sky, factory pipes, empty ghats, cinematic, no text
GOOD 2040: The same Indian river in 2040, crystal clear blue water, children swimming
near stone ghats, dolphins visible, lush green banks, clean blue sky, birds, cinematic, no text
```

Save the files into `public/media/` with names like `krishna.webp`, `hero.mp4`, `future-bad.webp` and `future-good.webp`. Keep each image under 300 KB (export as WebP) and the video under 4 MB.

### 5b · Use the art in the UI (paste into Claude in VS Code)

```
Upgrade the visual design to feel like a premium AI product, using the media in
public/media/ (river portraits, hero.mp4, future-bad.webp, future-good.webp).

1. Home hero: full-width looping muted hero.mp4 behind the headline with a dark
   gradient overlay. A soft animated "aurora" gradient in the river's colours. A slow
   particle field of glowing water droplets (canvas, max 60 particles, paused when
   the tab is hidden and when prefers-reduced-motion is set).
2. River cards: show the AI portrait (webp) with a glass frame and the animated SVG
   face as a small badge in the corner showing the mood. Tilt slightly on hover (3D).
3. Future Mirror: cross-fade between future-bad.webp and future-good.webp under the
   existing SVG scene, controlled by the score, so it looks photo-real.
4. Typography: big headlines with a subtle gradient shimmer; glass cards with a thin
   animated gradient border on hover; buttons with a soft glow in the river colour.
5. Add an "AI is thinking" state: when waiting for the AI, show a flowing wave
   shimmer instead of three dots.
6. Keep it fast: lazy-load images, preload only the current river's portrait,
   page must still work if media files are missing (fall back to the SVG art).
7. Check mobile (375px wide) and projector (1920×1080). No horizontal scroll.
```

---

## Sources for the facts (check before the event)

- [PIB: Ministry of Jal Shakti, Ganga water quality](https://pib.gov.in/PressReleasePage.aspx?PRID=2220210)
- [PIB: Ministry of Jal Shakti, Namami Gange progress](https://pib.gov.in/PressReleasePage.aspx?PRID=2295528)
- [NBM&CW: Namami Gange creates 4,263 MLD STP capacity](https://www.nbmcw.com/news/infra-development/namami-gange-creates-4-263-mld-sewage-treatment-capacity-25-stps-commissioned-in-2025.html)
- [Business Standard: Ganga water meets bathing standards, says Centre](https://www.business-standard.com/india-news/ganga-water-meets-bathing-standards-pollution-declining-centre-126040300457_1.html)
- [NewsBytes: Report flags persistent Ganga pollution, Centre replies](https://www.newsbytesapp.com/news/india/report-says-ganga-pollution-persistent-despite-rs43-060cr-drive-centre-replies/story)
- [Telangana Today: Pawan Kalyan orders strict action on Godavari pollution](https://telanganatoday.com/pawan-kalyan-orders-strict-action-as-godavari-river-pollution-reaches-alarming-levels)
- [News On AIR: AP special task force for the Godavari](https://newsonair.gov.in/andhra-pradesh-government-constitutes-special-task-force-to-prevent-pollution-in-godavari-river/)
- [Deccan Chronicle: Rs 100 crore to curb Godavari pollution](https://www.deccanchronicle.com/southern-states/andhra-pradesh/rs-100-crore-to-be-allocated-to-curb-pollution-in-godavari-1959134)
- [NewsBytes: Godavari at Rajamahendravaram unsafe ahead of 2027 Pushkarams](https://www.newsbytesapp.com/news/india/godavari-in-rajamahendravaram-unsafe-for-drinking-ahead-of-2027-pushkarams/tldr)
- [Deccan Chronicle: CM Naidu calls for clean rivers](https://www.deccanchronicle.com/amp/southern-states/andhra-pradesh/cm-naidu-calls-for-clean-rivers-green-andhra-pradesh-1992634)
