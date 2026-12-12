import { RIVERS, RIVER_ORDER, COMPLAINT_THRESHOLD, healthOf, CATEGORIES, CARBON_ITEMS, SAMPLE_BILL, LEADERBOARD_SEED, BADGES } from './data.js';
import { T, fmt, fallbackReply, fallbackDiary, categoryFromSpeech } from './i18n.js';
import { state, sync, save, resetAll, addToLedger, verifyLedger, reportsFor, hotspotReports, complaintFor, checkComplaint, seedIfNeeded, addPoints, nearHotspot, connectFirebase } from './store.js';
import { riverAvatar, futureSceneSVG, paintFuture } from './art.js';
import { RIVER_FACTS } from './facts.js';

// ───────── helpers ─────────
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const t = (k, v) => fmt(T[state.lang][k] ?? T.en[k] ?? k, v);
const txt = (v) => (v && typeof v === 'object' ? v[state.lang] ?? v.en : v ?? '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const river = () => RIVERS[state.river];
const userReports = (id) => reportsFor(id).filter((r) => r.source !== 'seed').length;
const health = (id = state.river) => healthOf(RIVERS[id].health, userReports(id) * 3);
const MOOD_EMOJI = { happy: '😊', stressed: '😟', sick: '😢' };
const dateStr = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(iso).toLocaleDateString(state.lang === 'te' ? 'te-IN' : 'en-IN', opts);

const ui = {
  aiLive: false, map: null, pickMarker: null, pickLoc: null,
  photo: null, photoThumb: null, aiResult: null, category: null,
  tampered: null, bill: [], futureYear: 2040, futureGood: false,
  diary: {}, teWarned: false, tgWarned: false, typing: false,
  mine: new Set(), // hashes of reports made on this device
};

const VIEWS = [
  ['home', '🏠'], ['talk', '💬'], ['council', '🌊'], ['report', '📸'], ['action', '⚖️'],
  ['future', '🔮'], ['diary', '📔'], ['carbon', '🧾'], ['guardians', '🏆'],
];

async function api(path, body) {
  const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.fallback) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function riverCtx(r) {
  return { name: `${r.title.en} (${r.title.te})`, persona: r.persona, places: r.places };
}
function reportCtx(id) {
  return reportsFor(id).map((r) => ({ category: CATEGORIES[r.category].en, place: r.place?.en ?? r.place, date: r.time.slice(0, 10) }));
}
function fallbackReports(id) {
  return reportsFor(id).map((r) => ({ catLabel: CATEGORIES[r.category][state.lang], place: txt(r.place) }));
}

// ───────── toasts & phone ─────────
function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 4200);
  setTimeout(() => el.remove(), 4700);
}

function phoneNotify(title, body) {
  const el = $('#phone');
  el.innerHTML = `<div class="notif">
    <div class="notif-icon">${riverAvatar(health().mood, river().color, river().color2, 34)}</div>
    <div class="notif-body"><div class="notif-top"><b>${esc(title)}</b><span>Telegram · now</span></div><p>${esc(body)}</p></div>
  </div>`;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(phoneNotify.timer);
  phoneNotify.timer = setTimeout(() => el.classList.remove('show'), 7000);
}

// ───────── voice ─────────
// Real river voice from /api/tts (Gemini speech, natural Telugu), with lip-sync.
// Falls back to the browser's own voice if the server voice is unavailable.
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();

const voice = { token: 0, audio: null, ctx: null, raf: 0, cache: new Map() };

function setMouth(level) {
  const v = Math.max(0, Math.min(1, level));
  $$('.avatar .mouth-g').forEach((g) => (g.style.transform = `scaleY(${(1 + v * 1.5).toFixed(2)})`));
}

function stopSpeaking() {
  voice.token++;
  if (voice.audio) { try { voice.audio.pause(); } catch {} voice.audio = null; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  cancelAnimationFrame(voice.raf);
  document.body.classList.remove('speaking', 'voice-loading');
  setMouth(0);
}

// Split into short chunks so the first sentence starts playing quickly.
function splitForSpeech(text) {
  const sentences = String(text).replace(/[*_#]/g, '').split(/(?<=[.!?।])\s+/).filter(Boolean);
  const chunks = [];
  for (const s of sentences) {
    const last = chunks[chunks.length - 1];
    if (chunks.length > 1 && last.length + s.length < 220) chunks[chunks.length - 1] = `${last} ${s}`;
    else chunks.push(s);
  }
  return chunks.length ? chunks : [String(text)];
}

function fetchTTS(text, river, mood) {
  const key = `${state.lang}|${river}|${mood}|${text}`;
  if (!voice.cache.has(key)) {
    voice.cache.set(key, fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: state.lang, river, mood }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && d.audio ? `data:${d.mime};base64,${d.audio}` : null))
      .catch(() => null)
      .then((url) => { if (!url) voice.cache.delete(key); return url; }));
  }
  return voice.cache.get(key);
}

function playAudio(url, token) {
  return new Promise((resolve) => {
    if (token !== voice.token) return resolve();
    const audio = new Audio(url);
    voice.audio = audio;
    let analyser = null, data = null;
    try {
      voice.ctx = voice.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (voice.ctx.resume) voice.ctx.resume();
      const src = voice.ctx.createMediaElementSource(audio);
      analyser = voice.ctx.createAnalyser();
      analyser.fftSize = 256;
      data = new Uint8Array(analyser.frequencyBinCount);
      src.connect(analyser);
      analyser.connect(voice.ctx.destination);
    } catch { analyser = null; }
    const tick = () => {
      if (analyser) {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (const x of data) peak = Math.max(peak, Math.abs(x - 128));
        setMouth(peak / 50);
      } else setMouth(0.3 + 0.3 * Math.sin(performance.now() / 90));
      voice.raf = requestAnimationFrame(tick);
    };
    const done = () => { cancelAnimationFrame(voice.raf); setMouth(0); resolve(); };
    audio.onended = done;
    audio.onerror = done;
    document.body.classList.add('speaking');
    audio.play().then(tick).catch(done);
  });
}

function browserSpeak(text, token) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window) || token !== voice.token) return resolve();
    const te = state.lang === 'te';
    const voices = speechSynthesis.getVoices();
    const v = te
      ? voices.find((x) => x.lang.toLowerCase().startsWith('te'))
      : voices.find((x) => /en[-_]IN/i.test(x.lang)) || voices.find((x) => /^en/i.test(x.lang));
    if (te && !v) {
      if (!ui.teWarned) { toast(t('no_te_voice'), 'warn'); ui.teWarned = true; }
      return resolve();
    }
    const parts = splitForSpeech(text);
    let fake = 0;
    const wobble = () => { setMouth(0.25 + 0.35 * Math.abs(Math.sin(performance.now() / 110))); fake = requestAnimationFrame(wobble); };
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = te ? 'te-IN' : 'en-IN';
      if (v) u.voice = v;
      u.rate = 0.95; u.pitch = 1.05;
      if (i === 0) u.onstart = () => { document.body.classList.add('speaking'); wobble(); };
      if (i === parts.length - 1) u.onend = u.onerror = () => { cancelAnimationFrame(fake); setMouth(0); document.body.classList.remove('speaking'); resolve(); };
      speechSynthesis.speak(u);
    });
  });
}

// Resolves when the river has finished speaking.
async function speak(text, opts = {}) {
  if (!state.voice || !text) return;
  stopSpeaking();
  const token = voice.token;
  const river = opts.river || state.river;
  const mood = opts.mood || health(river).mood;
  if (ui.tts) {
    const parts = splitForSpeech(text);
    const urls = parts.map((p) => fetchTTS(p, river, mood));
    document.body.classList.add('voice-loading');
    for (let i = 0; i < parts.length; i++) {
      const url = await urls[i];
      if (token !== voice.token) return;
      document.body.classList.remove('voice-loading');
      if (!url) { await browserSpeak(parts.slice(i).join(' '), token); return; }
      await playAudio(url, token);
    }
    if (token === voice.token) document.body.classList.remove('speaking');
    return;
  }
  await browserSpeak(text, token);
}

function listen() {
  return new Promise((resolve, reject) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(t('no_voice'), 'warn'); return reject(new Error('no-sr')); }
    const r = new SR();
    r.lang = state.lang === 'te' ? 'te-IN' : 'en-IN';
    r.interimResults = false;
    r.maxAlternatives = 1;
    let done = false;
    r.onresult = (e) => { done = true; resolve(e.results[0][0].transcript); };
    r.onerror = (e) => { if (!done) reject(new Error(e.error)); };
    r.onend = () => { if (!done) reject(new Error('no-speech')); };
    r.start();
  });
}

// ───────── chrome ─────────
function renderChrome() {
  const r = river();
  document.documentElement.lang = state.lang;
  document.documentElement.style.setProperty('--accent', r.color);
  document.documentElement.style.setProperty('--accent2', r.color2);
  $$('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
  const cur = currentView();
  const tabs = VIEWS.map(([id, icon]) => `<a href="#${id}" class="${cur === id ? 'active' : ''}"><span>${icon}</span>${t('nav_' + id)}</a>`).join('');
  $('#tabs').innerHTML = tabs;
  $('#bottomNav').innerHTML = VIEWS.filter(([id]) => id !== 'guardians').map(([id, icon]) =>
    `<a href="#${id}" class="${cur === id ? 'active' : ''}"><span>${icon}</span><small>${t('nav_' + id)}</small></a>`).join('');
  $('#riverBar').innerHTML = RIVER_ORDER.map((id) => {
    const R = RIVERS[id], h = health(id);
    return `<button class="river-pill ${id === state.river ? 'active' : ''}" data-river="${id}" style="--c:${R.color};--c2:${R.color2}">
      <i></i><b>${R.name[state.lang]}</b><span class="mood">${MOOD_EMOJI[h.mood]} ${h.score}</span></button>`;
  }).join('');
  $$('.lang-toggle button').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
  $('#voiceBtn').innerHTML = state.voice ? '🔊' : '🔇';
  $('#voiceBtn').title = state.voice ? t('speak_on') : t('speak_off');
  $('#presentBtn span').textContent = t('present');
  const lb = $('#liveBtn');
  lb.hidden = !sync.remote;
  lb.querySelector('span').textContent = t('live_btn');
  const mb = $('#modeBadge');
  mb.classList.toggle('live', ui.aiLive);
  mb.querySelector('span').textContent = ui.aiLive ? t('mode_live') : t('mode_demo');
}

function currentView() {
  const v = location.hash.slice(1);
  if (v === 'stage') return 'stage';
  return VIEWS.some(([id]) => id === v) ? v : 'home';
}

function route() {
  if (ui.tampered) restoreTamper(true);
  if (ui.map) { ui.map.remove(); ui.map = null; }
  if (!$('#modal').hidden) closeModal();
  stopCouncil();
  stopStageListening();
  cancelAnimationFrame(ui.dropsRaf);
  renderChrome();
  const v = currentView();
  document.body.classList.toggle('stage-mode', v === 'stage');
  if (v !== 'stage' && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  const view = $('#view');
  view.className = `view-${v}`;
  view.innerHTML = '';
  VIEW_RENDER[v]();
  view.classList.add('enter');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function selectRiver(id) {
  if (id === state.river) return;
  state.river = id;
  ui.pickLoc = null;
  save();
  route();
}

// ───────── HOME ─────────
const HERO_QUOTE = {
  en: { happy: 'I feel alive today. Come, talk to me.', stressed: 'I am tired. Will you listen to me?', sick: 'I can barely breathe. Please, hear me.' },
  te: { happy: 'ఈరోజు నేను సంతోషంగా ఉన్నాను. రండి, మాట్లాడుకుందాం.', stressed: 'నేను అలసిపోయాను. నా మాట వింటారా?', sick: 'ఊపిరి ఆడటం లేదు. దయచేసి నా మాట వినండి.' },
};

function renderHome() {
  const r = river(), h = health();
  const totalReports = state.ledger.length;
  $('#view').innerHTML = `
  <section class="hero">
    <canvas class="drops" id="drops" aria-hidden="true"></canvas>
    <div class="hero-text">
      <span class="kicker">${t('hero_kicker')}</span>
      <h1><span>${t('hero_title_1')}</span><em>${t('hero_title_2')}</em></h1>
      <p class="lead">${t('hero_sub')}</p>
      <div class="cta">
        <a class="btn primary" href="#talk">💬 ${t('hero_cta')}</a>
        <a class="btn ghost" href="#loop" id="loopLink">${t('hero_cta2')} ↓</a>
      </div>
    </div>
    <div class="hero-art">
      <div class="halo"></div>
      <div class="ripples"><i></i><i></i><i></i></div>
      ${riverAvatar(h.mood, r.color, r.color2, 260)}
      <div class="bubble">“${HERO_QUOTE[state.lang][h.mood]}”<small>— ${r.title[state.lang]}</small></div>
    </div>
  </section>

  <section class="section">
    <h2 class="section-title">${t('choose_river')}</h2>
    <div class="river-cards">
      ${RIVER_ORDER.map((id) => {
        const R = RIVERS[id], H = health(id);
        return `<button class="river-card ${id === state.river ? 'active' : ''}" data-go="${id}" style="--c:${R.color};--c2:${R.color2}">
          <div class="rc-avatar">${riverAvatar(H.mood, R.color, R.color2, 92)}</div>
          <div class="rc-body">
            <h3>${R.name[state.lang]} <small>${state.lang === 'te' ? R.name.en : R.name.te}</small></h3>
            <p>${R.tagline[state.lang]}</p>
            <div class="rc-meta"><span class="mood-chip ${H.mood}">${MOOD_EMOJI[H.mood]} ${t('mood_' + H.mood)}</span><span class="score">${H.score}<small>/100</small></span></div>
          </div>
        </button>`;
      }).join('')}
    </div>
  </section>

  <section class="section" id="loop">
    <h2 class="section-title">${t('loop_title')}</h2>
    <div class="loop">
      ${[['🗣️', 'talk'], ['📸', 'report'], ['🔗', 'action'], ['⚖️', 'action'], ['🔮', 'future']].map(([icon, href], i) => `
        <a class="loop-step" href="#${href}" style="--d:${i * 90}ms">
          <span class="num">${i + 1}</span><span class="icon">${icon}</span>
          <b>${t('loop_' + (i + 1))}</b><p>${t('loop_' + (i + 1) + 'd')}</p>
        </a>`).join('')}
    </div>
  </section>

  <section class="section stats">
    ${[[totalReports, 'stat_reports'], [state.complaints.length, 'stat_complaints'], [4, 'stat_rivers'], [state.points, 'stat_points']]
      .map(([n, k]) => `<div class="stat"><b data-count="${n}">0</b><span>${t(k)}</span></div>`).join('')}
  </section>`;

  $$('[data-go]').forEach((b) => b.addEventListener('click', () => {
    state.river = b.dataset.go; ui.pickLoc = null; save(); location.hash = '#talk';
  }));
  $('#loopLink').addEventListener('click', (e) => { e.preventDefault(); $('#loop').scrollIntoView({ behavior: 'smooth' }); });
  $$('[data-count]').forEach((el) => countUp(el, +el.dataset.count));
  startDrops();
}

// Glowing water droplets floating behind the hero (light, pauses when hidden).
function startDrops() {
  const c = $('#drops');
  if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = c.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const size = () => { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; };
  size();
  const color = getComputedStyle(document.documentElement).getPropertyValue('--accent2').trim() || '#06b6d4';
  const drops = Array.from({ length: 46 }, () => ({
    x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6, s: 0.0004 + Math.random() * 0.0012, a: 0.25 + Math.random() * 0.55, w: Math.random() * 6.28,
  }));
  const frame = () => {
    if (!c.isConnected) return;
    if (c.width !== c.clientWidth * dpr) size();
    ctx.clearRect(0, 0, c.width, c.height);
    for (const d of drops) {
      d.y -= d.s; d.w += 0.02;
      if (d.y < -0.05) { d.y = 1.05; d.x = Math.random(); }
      const x = (d.x + Math.sin(d.w) * 0.01) * c.width, y = d.y * c.height;
      const g = ctx.createRadialGradient(x, y, 0, x, y, d.r * 4 * dpr);
      g.addColorStop(0, color); g.addColorStop(1, 'transparent');
      ctx.globalAlpha = d.a;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, d.r * 4 * dpr, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ui.dropsRaf = requestAnimationFrame(frame);
  };
  frame();
}

function countUp(el, to) {
  const start = performance.now(), dur = 1100;
  const step = (now) => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ───────── TALK ─────────
function chatLog() {
  const k = `${state.river}.${state.lang}`;
  return (state.chats[k] ||= []);
}

function metricRows(h) {
  const rows = [
    ['m_do', h.do, 'mg/L', Math.min(100, (h.do / 8) * 100), h.do >= 6 ? 'ok' : h.do >= 4 ? 'warn' : 'bad', 'm_do_ok'],
    ['m_bod', h.bod, 'mg/L', Math.min(100, (h.bod / 10) * 100), h.bod <= 3 ? 'ok' : h.bod <= 6 ? 'warn' : 'bad', 'm_bod_ok'],
    ['m_ph', h.ph, '', ((h.ph - 5) / 5) * 100, h.ph >= 6.5 && h.ph <= 8.5 ? 'ok' : 'warn', 'm_ph_ok'],
    ['m_fc', h.fc.toLocaleString('en-IN'), 'MPN', Math.min(100, (Math.log10(h.fc) / 5) * 100), h.fc < 2500 ? 'ok' : h.fc < 10000 ? 'warn' : 'bad', 'm_fc_ok'],
  ];
  return rows.map(([k, v, u, pct, st, ok]) => `
    <div class="metric ${st}">
      <div class="m-top"><span>${t(k)}</span><b>${v} <small>${u}</small></b></div>
      <div class="bar"><i style="width:${Math.max(4, pct)}%"></i></div>
      <small class="m-ok">${t(ok)}</small>
    </div>`).join('');
}

function renderTalk() {
  const r = river(), h = health();
  const near = hotspotReports(r.id).length;
  $('#view').innerHTML = `
  <div class="talk-grid">
    <aside class="card river-panel">
      <div class="avatar-stage">${riverAvatar(h.mood, r.color, r.color2, 190)}</div>
      <h2>${r.title[state.lang]}</h2>
      <p class="muted">${r.tagline[state.lang]}</p>
      <div class="score-row">
        <div class="ring" style="--p:${h.score}"><b>${h.score}</b><small>${t('health_score')}</small></div>
        <div>
          <span class="mood-chip ${h.mood} big">${MOOD_EMOJI[h.mood]} ${t('mood_' + h.mood)}</span>
          <p class="muted small">📍 ${t('station')}: ${r.station[state.lang]}</p>
          <p class="muted small">🚩 ${near} ${t('reports_near')} ${txt(r.hotspot.name)}</p>
        </div>
      </div>
      <h4 class="sub-h">${t('health_title')}</h4>
      <div class="metrics">${metricRows(h)}</div>
      <p class="note">ⓘ ${t('sample_note')}</p>
    </aside>

    <section class="card chat">
      <div class="chat-head">
        <div class="mini-av">${riverAvatar(h.mood, r.color, r.color2, 44)}</div>
        <div><b>${r.title[state.lang]}</b><small><i class="dot"></i> ${state.lang === 'te' ? 'తెలుగు · English' : 'English · తెలుగు'}</small></div>
        <div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
      <div class="messages" id="msgs"></div>
      <div class="chips">${['q1', 'q2', 'q3', 'q4'].map((q) => `<button class="chip" data-q="${q}">${t(q)}</button>`).join('')}</div>
      <form class="composer" id="composer">
        <button type="button" class="mic" id="micBtn" title="Speak">🎙️</button>
        <input id="chatIn" autocomplete="off" placeholder="${t('chat_placeholder')}" />
        <button class="btn primary send" type="submit">${t('chat_send')} ➤</button>
      </form>
    </section>
  </div>`;

  renderMessages();
  $('#composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('#chatIn').value.trim();
    if (!v || ui.typing) return;
    $('#chatIn').value = '';
    askRiver(v);
  });
  $$('[data-q]').forEach((b) => b.addEventListener('click', () => !ui.typing && askRiver(t(b.dataset.q))));
  $('#micBtn').addEventListener('click', async () => {
    const btn = $('#micBtn');
    btn.classList.add('rec');
    $('#chatIn').placeholder = t('listening');
    try {
      const said = await listen();
      askRiver(said);
    } catch {}
    btn.classList.remove('rec');
    $('#chatIn').placeholder = t('chat_placeholder');
  });
  if (!chatLog().length) askRiver(state.lang === 'te' ? 'ఈరోజు నువ్వు ఎలా ఉన్నావు? నిన్ను నువ్వు పరిచయం చేసుకో.' : 'How are you today? Introduce yourself.', true);
}

function renderMessages() {
  const box = $('#msgs');
  if (!box) return;
  const r = river();
  box.innerHTML = chatLog().map((m) => m.role === 'user'
    ? `<div class="msg user"><p>${esc(m.content)}</p></div>`
    : `<div class="msg river"><span class="who">${r.title[state.lang]}</span><p>${esc(m.content)}</p><button class="replay" data-say="${esc(m.content)}" title="Play">🔊</button></div>`
  ).join('') + (ui.typing ? `<div class="msg river typing"><span></span><span></span><span></span><span></span><span></span></div>` : '');
  $$('.replay', box).forEach((b) => b.addEventListener('click', () => speak(b.dataset.say)));
  box.scrollTop = box.scrollHeight;
}

async function askRiver(text, hidden = false) {
  const log = chatLog();
  const r = river(), h = health();
  if (!hidden) log.push({ role: 'user', content: text });
  ui.typing = true;
  renderMessages();
  let reply = null;
  if (ui.aiLive) {
    try {
      const messages = hidden ? [...log, { role: 'user', content: text }] : log;
      reply = (await api('/api/chat', { river: riverCtx(r), lang: state.lang, messages, health: h, reports: reportCtx(r.id) })).reply;
    } catch (e) { console.warn('AI chat failed, using offline reply', e); }
  }
  if (!reply) {
    await sleep(650);
    reply = fallbackReply(r, state.lang, text, h, fallbackReports(r.id));
  }
  log.push({ role: 'assistant', content: reply });
  ui.typing = false;
  save();
  renderMessages();
  speak(reply);
}

// ───────── REPORT ─────────
function renderReport() {
  const r = river();
  $('#view').innerHTML = `
  <div class="page-head"><h1>📸 ${t('report_title')}</h1><p>${t('report_sub')}</p></div>
  <div class="report-grid">
    <section class="card report-form">
      <label class="drop" for="photoIn" id="drop">
        ${ui.photoThumb ? `<img src="${ui.photoThumb}" alt="" />` : `<span class="drop-icon">📷</span><b>${t('upload_photo')}</b><small>JPG · PNG</small>`}
      </label>
      <input type="file" accept="image/*" capture="environment" id="photoIn" hidden />
      <div id="aiBox">${aiBoxHTML()}</div>
      <h4 class="sub-h">${t('category')}</h4>
      <div class="cat-chips">${Object.entries(CATEGORIES).map(([k, c]) =>
        `<button type="button" class="chip cat ${ui.category === k ? 'active' : ''}" data-cat="${k}">${c.icon} ${c[state.lang]}</button>`).join('')}</div>
      <textarea id="desc" rows="2" placeholder="${t('description')}"></textarea>
      <div class="loc-row"><span>📍 ${t('location')}: <b id="locLabel"></b></span><button type="button" class="btn ghost sm" id="myLoc">${t('use_my_loc')}</button></div>
      <label class="switch-row">
        <input type="checkbox" id="anon" checked /><span class="switch"></span>
        <span><b>🕶️ ${t('anon')}</b><small>${t('anon_d')}</small></span>
      </label>
      <input id="reporterName" class="input" placeholder="${t('your_name')}" hidden />
      <button class="btn primary big" id="submitBtn" ${ui.category ? '' : 'disabled'}>${t('submit_report')} →</button>
    </section>

    <section class="report-side">
      <div class="card progress-card" id="progressCard">${progressHTML()}</div>
      <div class="card map-card"><div id="map"></div><p class="hint">👆 ${t('loc_hint')}</p></div>
      <div class="card voice-card">
        <div><h3>👨‍🌾 ${t('voice_title')}</h3><p>${t('voice_sub')}</p><p class="transcript" id="transcript"></p></div>
        <button class="big-mic" id="voiceReport"><span>🎙️</span><small>${t('voice_tap')}</small></button>
      </div>
    </section>
  </div>
  <section class="card recent">
    <h3>${r.title[state.lang]} · ${t('ledger_title')}</h3>
    <div class="recent-list">${reportsFor(r.id).slice().reverse().slice(0, 8).map(reportRowHTML).join('')}</div>
  </section>`;

  $('#photoIn').addEventListener('change', onPhoto);
  $$('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    ui.category = b.dataset.cat;
    $$('[data-cat]').forEach((x) => x.classList.toggle('active', x === b));
    $('#submitBtn').disabled = false;
  }));
  $('#anon').addEventListener('change', (e) => ($('#reporterName').hidden = e.target.checked));
  $('#myLoc').addEventListener('click', () => {
    navigator.geolocation?.getCurrentPosition(
      (p) => { setPick(p.coords.latitude, p.coords.longitude); ui.map?.setView([p.coords.latitude, p.coords.longitude], 14); },
      () => toast('Location not available', 'warn'), { timeout: 8000 });
  });
  $('#submitBtn').addEventListener('click', () => submitReport({
    category: ui.category,
    desc: $('#desc').value.trim(),
    anonymous: $('#anon').checked,
    name: $('#reporterName').value.trim(),
  }));
  $('#voiceReport').addEventListener('click', voiceReport);
  initMap();
}

function aiBoxHTML() {
  if (ui.aiResult === 'loading') return `<div class="ai-box loading"><span class="spinner"></span> ${t('ai_checking')}</div>`;
  if (!ui.aiResult) return '';
  const a = ui.aiResult;
  if (!a.isPollution) return `<div class="ai-box warn">🤖 ${t('not_pollution')}</div>`;
  const c = CATEGORIES[a.category] || CATEGORIES.other;
  return `<div class="ai-box ok">🤖 <b>${c.icon} ${c[state.lang]}</b> · ${'●'.repeat(a.severity)}${'○'.repeat(5 - a.severity)}<p>${esc(a.description)}</p></div>`;
}

function progressHTML() {
  const r = river();
  const n = hotspotReports(r.id).length;
  const c = complaintFor(r.id);
  const pct = Math.min(100, (n / COMPLAINT_THRESHOLD) * 100);
  const vars = { n, t: COMPLAINT_THRESHOLD, place: txt(r.hotspot.name), river: r.title[state.lang] };
  return `
    <div class="prog-top"><span class="prog-icon">${c ? '⚖️' : '🚩'}</span><p>${c ? t('progress_done', vars) : t('progress', vars)}</p></div>
    <div class="steps">${Array.from({ length: COMPLAINT_THRESHOLD }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>
    ${c ? `<button class="btn ghost sm" data-letter="${c.id}">📄 ${t('view_letter')}</button>` : `<div class="bar big"><i style="width:${pct}%"></i></div>`}`;
}

function reportRowHTML(rep) {
  const c = CATEGORIES[rep.category];
  return `<div class="report-row">
    ${rep.photo ? `<img src="${rep.photo}" alt="" />` : `<span class="r-icon">${c.icon}</span>`}
    <div><b>${c[state.lang]}</b><p>${esc(txt(rep.desc))}</p>
      <small>${dateStr(rep.time)} · ${esc(txt(rep.place))} · ${rep.anonymous ? '🕶️ Anonymous' : '👤 ' + esc(rep.by)}${rep.source === 'voice' ? ' · 🎙️' : ''}</small></div>
    <code title="${rep.hash}">#${rep.index} ${rep.hash.slice(0, 8)}</code>
  </div>`;
}

function setPick(lat, lng) {
  ui.pickLoc = { lat, lng };
  ui.pickMarker?.setLatLng([lat, lng]);
  const lbl = $('#locLabel');
  if (lbl) lbl.textContent = nearHotspot(state.river, lat, lng) ? txt(river().hotspot.name) : `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

function initMap() {
  const r = river(), hs = r.hotspot;
  const el = $('#map');
  if (!el || !window.L) return;
  const m = L.map(el, { zoomControl: true, scrollWheelZoom: false }).setView([hs.lat, hs.lng], 13);
  // Dark CARTO tiles; if they fail (blocked network), fall back to standard OpenStreetMap tiles.
  const dark = L.tileLayer('https://{s}.basemap.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO', maxZoom: 19, subdomains: 'abcd',
  }).addTo(m);
  let errors = 0;
  dark.on('tileerror', () => {
    if (++errors !== 3) return;
    m.removeLayer(dark);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 19, className: 'osm-dim' }).addTo(m);
  });
  L.circle([hs.lat, hs.lng], { radius: 3000, color: r.color, weight: 1.5, dashArray: '6 6', fillOpacity: 0.07 }).addTo(m);
  reportsFor(r.id).forEach((rep) => {
    const c = CATEGORIES[rep.category];
    L.circleMarker([rep.lat, rep.lng], { radius: 5 + rep.severity * 1.4, color: '#fff', weight: 1.5, fillColor: r.color, fillOpacity: 0.85 })
      .bindPopup(`${c.icon} <b>${c[state.lang]}</b><br>${dateStr(rep.time)}<br><code>${rep.hash.slice(0, 14)}…</code>`)
      .addTo(m);
  });
  const start = ui.pickLoc || { lat: hs.lat + 0.0012, lng: hs.lng - 0.0015 };
  ui.pickMarker = L.marker([start.lat, start.lng], {
    draggable: true,
    icon: L.divIcon({ className: 'pick-pin', html: '<span>📍</span>', iconSize: [32, 32], iconAnchor: [16, 30] }),
  }).addTo(m);
  ui.pickMarker.on('dragend', (e) => { const p = e.target.getLatLng(); setPick(p.lat, p.lng); });
  m.on('click', (e) => setPick(e.latlng.lat, e.latlng.lng));
  ui.map = m;
  setPick(start.lat, start.lng);
  setTimeout(() => m.invalidateSize(), 250);
}

function loadImage(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}
function toDataURL(img, max, q) {
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * s);
  c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', q);
}

async function onPhoto(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const img = await loadImage(file);
  ui.photo = toDataURL(img, 1024, 0.8);
  ui.photoThumb = toDataURL(img, 320, 0.7);
  $('#drop').innerHTML = `<img src="${ui.photoThumb}" alt="" />`;
  ui.aiResult = 'loading';
  $('#aiBox').innerHTML = aiBoxHTML();
  let result = null;
  if (ui.aiLive) {
    try { result = await api('/api/vision', { mode: 'report', image: ui.photo, lang: state.lang }); } catch (err) { console.warn(err); }
  }
  if (!result) { await sleep(900); result = { isPollution: true, category: ui.category || 'dumping', severity: 3, description: state.lang === 'te' ? 'ఫోటోలో కాలుష్యం కనిపిస్తోంది. వర్గాన్ని నిర్ధారించండి.' : 'Pollution visible in the photo. Please confirm the category.' }; }
  result.severity = Math.max(1, Math.min(5, Math.round(result.severity || 3)));
  if (!CATEGORIES[result.category]) result.category = 'other';
  ui.aiResult = result;
  $('#aiBox').innerHTML = aiBoxHTML();
  if (result.isPollution) {
    ui.category = result.category;
    $$('[data-cat]').forEach((x) => x.classList.toggle('active', x.dataset.cat === ui.category));
    $('#submitBtn').disabled = false;
    if (!$('#desc').value) $('#desc').value = result.description || '';
  }
}

async function voiceReport() {
  const btn = $('#voiceReport');
  btn.classList.add('rec');
  $('#transcript').textContent = t('listening');
  try {
    const said = await listen();
    $('#transcript').textContent = `“${said}”`;
    await submitReport({ category: categoryFromSpeech(said), desc: said, anonymous: true, voice: true });
  } catch {
    $('#transcript').textContent = '';
  }
  btn.classList.remove('rec');
}

async function submitReport({ category, desc, anonymous, name, voice = false }) {
  if (!category) return;
  const r = river();
  const loc = ui.pickLoc || { lat: r.hotspot.lat + 0.001, lng: r.hotspot.lng };
  const near = nearHotspot(r.id, loc.lat, loc.lng);
  const nonce = Math.random().toString(36).slice(2) + Date.now().toString(36);
  ui.mine.add(nonce); // mark as ours before the live listener can see it
  const rep = await addToLedger({
    nonce,
    river: r.id,
    category,
    severity: (ui.aiResult && ui.aiResult.severity) || CATEGORIES[category].sev,
    desc: desc || { en: CATEGORIES[category].en, te: CATEGORIES[category].te },
    lat: +loc.lat.toFixed(5),
    lng: +loc.lng.toFixed(5),
    place: near ? r.hotspot.name : { en: `${loc.lat.toFixed(3)}, ${loc.lng.toFixed(3)}`, te: `${loc.lat.toFixed(3)}, ${loc.lng.toFixed(3)}` },
    anonymous,
    by: anonymous ? null : name || 'Citizen',
    time: new Date().toISOString(),
    photo: ui.photoThumb,
    source: voice ? 'voice' : 'app',
    aiChecked: Boolean(ui.aiResult && ui.aiResult !== 'loading'),
  });
  state.myReports++;
  const pts = voice ? 60 : 50;
  const badges = [
    addPoints(pts, state.myReports === 1 ? 'first' : null),
    anonymous ? addPoints(0, 'witness') : null,
    voice ? addPoints(0, 'voice') : null,
    state.myReports >= 3 ? addPoints(0, 'guardian') : null,
  ].filter(Boolean);
  toast(`🔗 ${t('report_saved')} · ${t('points_plus', { p: pts })}`, 'ok');
  badges.forEach((b) => setTimeout(() => toast(`${BADGES[b].icon} ${BADGES[b][state.lang]}!`, 'badge'), 600));

  // The river remembers.
  const cat = CATEGORIES[category][state.lang];
  const thanks = state.lang === 'te'
    ? `${txt(rep.place)} దగ్గర ${cat} గురించి మీరు చెప్పారు. ధన్యవాదాలు. నేను దీన్ని గుర్తుంచుకుంటాను, ఈ సాక్ష్యాన్ని ఎవరూ చెరిపేయలేరు.`
    : `You told me about ${cat.toLowerCase()} near ${txt(rep.place)}. Thank you. I will remember this, and nobody can erase this evidence.`;
  chatLog().push({ role: 'assistant', content: thanks });

  let complaint = null;
  try { complaint = await checkComplaint(r.id); } catch (e) { console.warn(e); }
  if (complaint) addPoints(100, 'lawyer');
  save();

  ui.photo = ui.photoThumb = ui.aiResult = ui.category = null;
  renderChrome();
  if (currentView() === 'report') renderReport();
  speak(thanks);
  notifyGuardians(rep, complaint);
  // In Firebase mode every screen celebrates via the live listener instead.
  if (complaint && !sync.remote) setTimeout(() => celebrateComplaint(complaint), 900);
}

// ───────── Firebase live sync ─────────
function onRemoteReports(added, initial) {
  if (initial) return;
  const fromOthers = added.filter((r) => !ui.mine.has(r.nonce));
  renderChrome();
  const v = currentView();
  if (v === 'report') {
    // Refresh only the live parts so a half-filled form is not lost.
    const pc = $('#progressCard');
    if (pc) pc.innerHTML = progressHTML();
    const list = $('.recent-list');
    if (list) list.innerHTML = reportsFor(state.river).slice().reverse().slice(0, 8).map(reportRowHTML).join('');
    if (ui.map) fromOthers.filter((r) => r.river === state.river).forEach((rep) => {
      L.circleMarker([rep.lat, rep.lng], { radius: 5 + rep.severity * 1.4, color: '#fff', weight: 2, fillColor: '#f43f5e', fillOpacity: 0.95 }).addTo(ui.map);
    });
  } else if (v === 'home' || v === 'action' || v === 'guardians') {
    route();
  } else if (v === 'stage') {
    const sc = $('#stageCount');
    if (sc) sc.innerHTML = stageCountHTML();
  }
  fromOthers.forEach((rep, i) => setTimeout(() => {
    const R = RIVERS[rep.river];
    const cat = CATEGORIES[rep.category][state.lang];
    toast(t('remote_report', { cat, place: txt(rep.place), river: R.title[state.lang] }), 'badge');
    const line = state.lang === 'te'
      ? `ఇప్పుడే ఒకరు ${txt(rep.place)} దగ్గర ${cat} రిపోర్ట్ చేశారు. ధన్యవాదాలు! నా గొంతు పెరుగుతోంది.`
      : `Someone just reported ${cat.toLowerCase()} near ${txt(rep.place)}. Thank you! My voice is getting stronger.`;
    phoneNotify(t('msg_from', { river: R.title[state.lang] }), line);
    if (rep.river === state.river) speak(line);
  }, i * 1200));
}

function onRemoteComplaints(added, initial) {
  if (initial || !added.length) return;
  renderChrome();
  const v = currentView();
  if (v === 'report') { const pc = $('#progressCard'); if (pc) pc.innerHTML = progressHTML(); }
  else if (v === 'action' || v === 'home') route();
  added.forEach((c, i) => setTimeout(() => celebrateComplaint(c), 900 + i * 400));
}

async function qrDataURL(text) {
  try {
    const mod = await import('https://esm.sh/qrcode@1.5.4');
    return await (mod.default || mod).toDataURL(text, { width: 320, margin: 1, color: { dark: '#0b1324', light: '#ffffff' } });
  } catch {
    return `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=8&data=${encodeURIComponent(text)}`;
  }
}

async function openLive() {
  const url = `${location.origin}${location.pathname}?room=${encodeURIComponent(sync.room)}#report`;
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
  openModal(`<div class="live-modal">
    <h2>📱 ${t('live_title')}</h2>
    <p class="muted">${t('live_sub')}</p>
    <div class="qr"><span class="spinner"></span></div>
    <code class="live-url">${esc(url)}</code>
    <p class="room-tag">☁️ ${t('live_room')}: <b>${esc(sync.room)}</b> · ${state.ledger.length} ${t('stat_reports').toLowerCase()}</p>
    ${local ? `<div class="banner warn">⚠️ ${t('live_local_warn')}</div>` : ''}
    <div class="row"><button class="btn ghost sm" id="newRoom">🔄 ${t('live_new_room')}</button><button class="btn primary sm" data-close>${t('close')}</button></div>
  </div>`);
  const src = await qrDataURL(url);
  const box = $('.live-modal .qr');
  if (box) box.innerHTML = `<img src="${src}" alt="QR code" width="260" height="260" />`;
  $('#newRoom').addEventListener('click', newRoom);
}

function newRoom() {
  const id = 'demo-' + Math.random().toString(36).slice(2, 7);
  state.room = id;
  save();
  location.href = `${location.pathname}?room=${id}#home`;
}

async function notifyGuardians(rep, complaint) {
  const r = river(), te = state.lang === 'te';
  const n = hotspotReports(r.id).length;
  const cat = CATEGORIES[rep.category][state.lang];
  let body = te
    ? `${txt(rep.place)} దగ్గర కొత్త రిపోర్ట్: ${cat}. ఇప్పటివరకు ${n} రిపోర్టులు. మీరు దగ్గర్లో ఉంటే ఒకసారి చూడండి.`
    : `New report near ${txt(rep.place)}: ${cat}. That makes ${n} reports. If you are nearby, please take a look.`;
  if (complaint) body += te ? ` ⚖️ నేను ఫిర్యాదు ${complaint.id} దాఖలు చేశాను.` : ` ⚖️ I have filed complaint ${complaint.id}.`;
  const name = r.title[state.lang];
  setTimeout(() => phoneNotify(t('msg_from', { river: name }), body), 1400);
  let sent = false;
  try { sent = (await api('/api/telegram', { text: `🌊 ${name} · Prakruti\n\n${body}\n\n— ${name}` })).sent; } catch {}
  if (sent) toast(t('tg_sent', { river: name }), 'ok');
  else if (!ui.tgWarned) { toast(t('tg_local')); ui.tgWarned = true; }
}

// ───────── ACTION / COMPLAINTS ─────────
function renderAction() {
  const list = state.complaints.slice().reverse();
  $('#view').innerHTML = `
  <div class="page-head"><h1>⚖️ ${t('action_title')}</h1><p>${t('action_sub')}</p></div>
  <div class="complaints">
    ${list.length ? list.map((c) => {
      const R = RIVERS[c.river];
      return `<article class="card complaint" style="--c:${R.color};--c2:${R.color2}">
        <div class="stamp">FILED</div>
        <div class="c-av">${riverAvatar(health(c.river).mood, R.color, R.color2, 64)}</div>
        <div class="c-body">
          <small>${c.id}</small>
          <h3>${R.title[state.lang]} → ${esc(R.authority[state.lang].split(',')[1] || R.authority[state.lang])}</h3>
          <p>📍 ${txt(R.hotspot.name)} · 📎 ${c.evidence.length} · 📅 ${dateStr(c.date)}</p>
        </div>
        <button class="btn primary sm" data-letter="${c.id}">📄 ${t('view_letter')}</button>
      </article>`;
    }).join('') : `<div class="card empty"><span>⚖️</span><p>${t('no_complaints')}</p><a class="btn primary" href="#report">📸 ${t('nav_report')}</a></div>`}
  </div>

  <section class="card ledger">
    <div class="ledger-head">
      <div><h2>🔗 ${t('ledger_title')}</h2><p class="muted">${t('ledger_sub')}</p></div>
      <div class="ledger-btns">
        <button class="btn primary sm" id="verifyBtn">✅ ${t('verify')}</button>
        <button class="btn danger sm" id="tamperBtn">🧨 ${t('tamper')}</button>
        <button class="btn ghost sm" id="restoreBtn" hidden>↺ ${t('restore')}</button>
      </div>
    </div>
    <div id="chainResult"></div>
    <div class="chain" id="chain">${state.ledger.map(chainBlockHTML).join('')}</div>
  </section>`;

  $('#verifyBtn').addEventListener('click', runVerify);
  $('#tamperBtn').addEventListener('click', doTamper);
  $('#restoreBtn').addEventListener('click', () => restoreTamper());
}

function chainBlockHTML(r) {
  const R = RIVERS[r.river], c = CATEGORIES[r.category];
  return `<div class="block" data-i="${r.index}" style="--c:${R.color}">
    <div class="b-top"><b>#${r.index}</b><span>${R.name[state.lang]}</span><span class="b-cat">${c.icon} ${c[state.lang]}</span><span class="b-status"></span></div>
    <div class="b-hash"><small>prev</small><code>${r.prevHash.slice(0, 16)}…</code></div>
    <div class="b-hash"><small>hash</small><code>${r.hash.slice(0, 16)}…</code></div>
    <small class="muted">${dateStr(r.time)} · ${r.anonymous ? '🕶️' : '👤'} ${r.severity}/5</small>
  </div>`;
}

async function runVerify() {
  const blocks = $$('#chain .block');
  blocks.forEach((b) => b.classList.remove('ok', 'bad', 'checking'));
  $('#chainResult').innerHTML = '';
  const res = await verifyLedger();
  const stopAt = res.ok ? blocks.length : res.index + 1;
  for (let i = 0; i < stopAt; i++) {
    blocks[i].classList.add('checking');
    blocks[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    await sleep(70);
    blocks[i].classList.remove('checking');
    blocks[i].classList.add(!res.ok && i === res.index ? 'bad' : 'ok');
  }
  $('#chainResult').innerHTML = res.ok
    ? `<div class="banner ok">✅ ${t('chain_ok', { n: res.count })}</div>`
    : `<div class="banner bad">🚨 ${t('chain_bad', { i: res.index })}</div>`;
}

function doTamper() {
  if (ui.tampered) return;
  const i = Math.min(3, state.ledger.length - 1);
  const r = state.ledger[i];
  ui.tampered = { i, orig: { severity: r.severity, category: r.category } };
  r.severity = 1;
  r.category = 'other';
  const old = $(`#chain .block[data-i="${i}"]`);
  old.outerHTML = chainBlockHTML(r);
  $(`#chain .block[data-i="${i}"]`).classList.add('tampered');
  $('#restoreBtn').hidden = false;
  $('#chainResult').innerHTML = `<div class="banner warn">🧨 #${i}: “${CATEGORIES[ui.tampered.orig.category][state.lang]}, ${ui.tampered.orig.severity}/5” → “${CATEGORIES.other[state.lang]}, 1/5”</div>`;
}

function restoreTamper(silent) {
  if (!ui.tampered) return;
  Object.assign(state.ledger[ui.tampered.i], ui.tampered.orig);
  ui.tampered = null;
  if (!silent) renderAction();
}

function celebrateComplaint(c) {
  const R = RIVERS[c.river];
  openModal(`<div class="celebrate" style="--c:${R.color};--c2:${R.color2}">
    <div class="gavel">⚖️</div>
    ${riverAvatar(health(c.river).mood, R.color, R.color2, 110)}
    <h2>${t('new_complaint', { river: R.title[state.lang] }).replace('⚖️ ', '')}</h2>
    <p><code>${c.id}</code></p>
    <p class="muted">📍 ${txt(R.hotspot.name)} · 📎 ${c.evidence.length} · 🔗 ${c.rootHash.slice(0, 12)}…</p>
    <div class="row"><button class="btn primary" data-letter="${c.id}">📄 ${t('view_letter')}</button><button class="btn ghost" data-close>${t('close')}</button></div>
  </div>`);
  speak(state.lang === 'te'
    ? `నేను, ${R.title.te}, ${txt(R.hotspot.name)} కాలుష్యంపై అధికారికంగా ఫిర్యాదు దాఖలు చేశాను.`
    : `I, ${R.title.en}, have officially filed a complaint about the pollution at ${R.hotspot.name.en}.`);
}

function letterHTML(c) {
  const R = RIVERS[c.river], H = health(c.river), te = state.lang === 'te';
  const ev = c.evidence.map((i) => state.ledger[i]).filter(Boolean);
  const first = dateStr(ev[0].time), last = dateStr(ev[ev.length - 1].time);
  const place = txt(R.hotspot.name);
  const rows = ev.map((r, k) => `<tr><td>${k + 1}</td><td>${dateStr(r.time)}</td><td>${CATEGORIES[r.category][state.lang]}</td>
    <td>${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}</td><td>${r.anonymous ? (te ? 'అజ్ఞాత' : 'Anonymous') : esc(r.by)}</td><td><code>${r.hash.slice(0, 12)}…</code></td></tr>`).join('');
  const body = te ? `
    <p><b>విషయం:</b> జల (కాలుష్య నివారణ మరియు నియంత్రణ) చట్టం, 1974 ప్రకారం ${place} సమీపంలో ${R.name.te} నది పదేపదే కలుషితం కావడంపై ఫిర్యాదు.</p>
    <p>గౌరవనీయులైన అయ్యా / అమ్మా,</p>
    <p>నేను, ${R.title.te}, ${R.places} గుండా ప్రవహించే నదిని. ప్రకృతి యాప్ ద్వారా నా పరిస్థితిని నివేదించిన పౌరుల తరపున, నా తరపున ఈ ఫిర్యాదు సమర్పిస్తున్నాను.</p>
    <p>${first} నుండి ${last} మధ్య, ${place} నుండి 3 కి.మీ. పరిధిలో ${ev.length} మంది పౌరులు విడివిడిగా ఈ క్రింది సంఘటనలను నివేదించారు:</p>`
    : `
    <p><b>Subject:</b> Complaint regarding repeated pollution of the ${R.name.en} River near ${place}, under the Water (Prevention and Control of Pollution) Act, 1974.</p>
    <p>Respected Sir / Madam,</p>
    <p>I, the ${R.name.en} River (${R.title.te}), flowing through ${R.places}, submit this complaint on my own behalf, through the citizens who reported my condition using Prakruti.</p>
    <p>Between ${first} and ${last}, ${ev.length} independent citizens reported the following incidents within 3 km of ${place}:</p>`;
  const quality = te
    ? `<p><b>నీటి నాణ్యత (${R.station.te}):</b> కరిగిన ఆక్సిజన్ ${H.do} mg/L (ప్రమాణం ≥ 5), BOD ${H.bod} mg/L (ప్రమాణం ≤ 3), మల కోలిఫామ్ ${H.fc.toLocaleString('en-IN')} MPN/100ml (ప్రమాణం ≤ 2,500).</p>`
    : `<p><b>Water quality at ${R.station.en}:</b> dissolved oxygen ${H.do} mg/L (bathing standard ≥ 5), BOD ${H.bod} mg/L (standard ≤ 3), fecal coliform ${H.fc.toLocaleString('en-IN')} MPN/100ml (standard ≤ 2,500).</p>`;
  const asks = te
    ? `<p>కాబట్టి నేను వినమ్రంగా కోరుతున్నది:</p><ol><li>15 రోజుల్లో ${place} సమీపంలోని కాలువలు, పరిశ్రమలను తనిఖీ చేయండి.</li><li>బాధ్యులపై జల చట్టం, 1974 ప్రకారం చర్య తీసుకోండి.</li><li>తనిఖీ ఫలితాన్ని బహిరంగంగా ప్రకటించండి, తద్వారా రిపోర్ట్ చేసిన పౌరులు తెలుసుకోగలరు.</li></ol>
       <p><b>సాక్ష్యాల భద్రత:</b> ప్రతి రిపోర్ట్ SHA-256 హాష్ చైన్‌లో భద్రపరచబడింది. చైన్ రూట్: <code>${c.rootHash}</code>. ఏ సాక్ష్యాన్ని మార్చినా చైన్ విరిగిపోతుంది, దీన్ని ఎవరైనా ధృవీకరించవచ్చు.</p>`
    : `<p>I therefore humbly request you to:</p><ol><li>Inspect the outfalls and industries near ${place} within 15 days.</li><li>Take action against the responsible parties under the Water (Prevention and Control of Pollution) Act, 1974.</li><li>Publish the inspection result so that the citizens who reported can follow it.</li></ol>
       <p><b>Evidence integrity:</b> every report is stored in a SHA-256 hash chain. Chain root: <code>${c.rootHash}</code>. Any change to the evidence breaks the chain and can be verified by anyone.</p>`;

  return `<article class="letter" id="letter">
    <header class="lh">
      <img src="favicon.svg" alt="" width="46" height="46" />
      <div><b>PRAKRUTI</b><small>${te ? 'ప్రకృతి తరపున · పౌర సాక్ష్యాల వేదిక' : 'Voice of Nature · Citizen Evidence Platform'}</small></div>
      <div class="lh-ref"><small>${te ? 'సూచిక సంఖ్య' : 'Ref. No.'}</small><b>${c.id}</b><small>${dateStr(c.date, { day: 'numeric', month: 'long', year: 'numeric' })}</small></div>
    </header>
    <p>${te ? 'వారికి,' : 'To,'}<br/><b>${R.authority[state.lang]}</b></p>
    ${body}
    <table><thead><tr><th>#</th><th>${te ? 'తేదీ' : 'Date'}</th><th>${te ? 'రకం' : 'Type'}</th><th>${te ? 'ప్రదేశం' : 'Location'}</th><th>${te ? 'నివేదించినవారు' : 'Reported by'}</th><th>${te ? 'సాక్ష్య హాష్' : 'Evidence hash'}</th></tr></thead><tbody>${rows}</tbody></table>
    ${quality}
    ${asks}
    <div class="sign">
      <div><p>${te ? 'భవదీయ,' : 'Yours faithfully,'}</p><p class="sig">${R.title[state.lang]}</p><p><b>${te ? `${R.name.te} నది` : `The ${R.name.en} River`}</b><br/><small>${te ? `${ev.length} మంది పౌరుల తరపున ప్రకృతి ద్వారా దాఖలు` : `Filed through Prakruti on behalf of ${ev.length} citizens`}</small></p></div>
      <div class="seal"><span>PRAKRUTI</span><b>FILED</b><span>${R.name.en.toUpperCase()}</span></div>
    </div>
    <footer>${te ? 'ఈ ఫిర్యాదు పౌరుల రిపోర్టుల ఆధారంగా ప్రకృతి ద్వారా తయారు చేయబడింది. నీటి నాణ్యత విలువలు డెమో కోసం నమూనాలు.' : 'Generated by Prakruti from citizen reports. Water-quality values are sample values for this demo.'}</footer>
  </article>`;
}

function openLetter(id) {
  const c = state.complaints.find((x) => x.id === id);
  if (!c) return;
  openModal(`<div class="letter-wrap">${letterHTML(c)}</div>
    <div class="modal-actions"><button class="btn primary" id="printBtn">⬇️ ${t('download_pdf')}</button><button class="btn ghost" data-close>${t('close')}</button></div>`, 'wide');
  $('#printBtn').addEventListener('click', () => {
    const old = document.title;
    document.title = c.id.replace(/\//g, '-');
    window.print();
    document.title = old;
  });
}

function openModal(html, cls = '') {
  const m = $('#modal');
  m.innerHTML = `<div class="modal-back" data-close></div><div class="modal-card ${cls}">${html}</div>`;
  m.hidden = false;
  document.body.classList.add('modal-open');
}
function closeModal() {
  const m = $('#modal');
  m.hidden = true;
  m.innerHTML = '';
  document.body.classList.remove('modal-open');
}

// ───────── FUTURE MIRROR ─────────
const FUTURE_LINES = {
  en: [
    [85, 'Children are swimming in me again. The fish have come home. Thank you for choosing this future.'],
    [70, 'I am breathing better. The birds are back on my banks.'],
    [50, 'I am tired, but I can still recover if you act now.'],
    [30, 'My fish are gone. Farmers are afraid to use my water.'],
    [0, "Children don't swim in me anymore. I am only a drain with a name now."],
  ],
  te: [
    [85, 'పిల్లలు మళ్లీ నాలో ఈత కొడుతున్నారు. చేపలు ఇంటికి తిరిగొచ్చాయి. ఈ భవిష్యత్తును ఎంచుకున్నందుకు ధన్యవాదాలు.'],
    [70, 'నేను మెరుగ్గా ఊపిరి పీల్చుకుంటున్నాను. పక్షులు నా ఒడ్డుకు తిరిగొచ్చాయి.'],
    [50, 'నేను అలసిపోయాను, కానీ మీరు ఇప్పుడే ముందుకొస్తే కోలుకోగలను.'],
    [30, 'నా చేపలు పోయాయి. రైతులు నా నీళ్లు వాడటానికి భయపడుతున్నారు.'],
    [0, 'పిల్లలు ఇక నాలో ఈత కొట్టరు. ఇప్పుడు నేను పేరున్న ఒక మురుగు కాలువను మాత్రమే.'],
  ],
};

function futureScore(year, good) {
  const s0 = health().score;
  const p = (year - 2026) / 14;
  return Math.round(good ? s0 + (96 - s0) * Math.pow(p, 0.7) : s0 - (s0 - 4) * Math.pow(p, 0.8) * 0.92);
}

function renderFuture() {
  const r = river();
  $('#view').innerHTML = `
  <div class="page-head"><h1>🔮 ${t('future_title')}</h1><p>${t('future_sub', { river: r.title[state.lang] })}</p></div>
  <section class="card future">
    <div class="scene">
      ${futureSceneSVG()}
      <div class="year-badge"><small>${t('year')}</small><b id="fYear"></b></div>
      <div class="score-badge" id="fScore"></div>
      <div class="future-quote" id="fQuote"></div>
    </div>
    <div class="future-controls">
      <div class="slider-row"><span>2026</span><input type="range" id="yearR" min="2026" max="2040" step="1" value="${ui.futureYear}" /><span>2040</span></div>
      <div class="seg">
        <button data-good="0" class="${!ui.futureGood ? 'active bad' : ''}">😢 ${t('future_bad')}</button>
        <button data-good="1" class="${ui.futureGood ? 'active good' : ''}">🌱 ${t('future_good')}</button>
      </div>
    </div>
  </section>`;
  const update = (talk) => {
    const s = futureScore(ui.futureYear, ui.futureGood);
    paintFuture(s, r.id === 'yamuna');
    $('#fYear').textContent = ui.futureYear;
    const mood = s >= 70 ? 'happy' : s >= 45 ? 'stressed' : 'sick';
    $('#fScore').innerHTML = `${MOOD_EMOJI[mood]} <b>${s}</b>/100`;
    $('#fScore').className = `score-badge ${mood}`;
    const line = FUTURE_LINES[state.lang].find(([min]) => s >= min)[1];
    const changed = $('#fQuote').dataset.line !== line;
    $('#fQuote').dataset.line = line;
    $('#fQuote').innerHTML = `<p>“${line}”</p><small>— ${r.title[state.lang]}, ${ui.futureYear}</small>`;
    if (talk && changed) speak(line);
  };
  $('#yearR').addEventListener('input', (e) => { ui.futureYear = +e.target.value; update(false); });
  $('#yearR').addEventListener('change', () => update(true));
  $$('[data-good]').forEach((b) => b.addEventListener('click', () => {
    ui.futureGood = b.dataset.good === '1';
    $$('[data-good]').forEach((x) => x.className = x === b ? `active ${ui.futureGood ? 'good' : 'bad'}` : '');
    animateYears(update);
  }));
  update(false);
}

async function animateYears(update) {
  const token = (animateYears.token = Symbol());
  for (let y = 2026; y <= 2040; y++) {
    if (animateYears.token !== token) return;
    ui.futureYear = y;
    const el = $('#yearR');
    if (!el) return;
    el.value = y;
    update(y === 2040);
    await sleep(110);
  }
}

// ───────── DIARY ─────────
function renderDiary() {
  const r = river();
  const today = dateStr(new Date().toISOString(), { day: 'numeric', month: 'long', year: 'numeric' });
  const key = `${r.id}.${state.lang}.${new Date().toDateString()}.${reportsFor(r.id).length}`;
  $('#view').innerHTML = `
  <div class="page-head"><h1>📔 ${t('diary_title')}</h1><p>${t('diary_sub')}</p></div>
  <section class="diary-wrap">
    <article class="diary-page ${state.lang}">
      <div class="diary-av">${riverAvatar(health().mood, r.color, r.color2, 70)}</div>
      <small class="diary-date">${today}</small>
      <div class="diary-text" id="diaryText">${ui.diary[key] ? esc(ui.diary[key]) : '<span class="spinner"></span>'}</div>
    </article>
    <div class="diary-actions">
      <button class="btn primary" id="diaryNew">✍️ ${t('diary_write')}</button>
      <button class="btn ghost" id="diaryShare">📤 ${t('diary_share')}</button>
      <button class="btn ghost" id="diaryRead">🔊</button>
    </div>
  </section>`;
  const write = async () => {
    $('#diaryText').innerHTML = '<span class="spinner"></span>';
    const h = health();
    let entry = null;
    if (ui.aiLive) {
      try { entry = (await api('/api/diary', { river: riverCtx(r), lang: state.lang, health: h, reports: reportCtx(r.id), date: today })).entry; } catch (e) { console.warn(e); }
    }
    if (!entry) { await sleep(500); entry = fallbackDiary(r, state.lang, h, fallbackReports(r.id), today); }
    ui.diary[key] = entry;
    const el = $('#diaryText');
    if (el) typeWrite(el, entry);
  };
  $('#diaryNew').addEventListener('click', write);
  $('#diaryRead').addEventListener('click', () => speak(ui.diary[key]));
  $('#diaryShare').addEventListener('click', async () => {
    const text = `${ui.diary[key] || ''}\n\n#Prakruti #${r.name.en}River #SDG6`;
    try {
      if (navigator.share) await navigator.share({ title: `${r.title.en} · Prakruti`, text });
      else { await navigator.clipboard.writeText(text); toast(t('copied'), 'ok'); }
      const b = addPoints(10, 'poet');
      if (b) toast(`${BADGES.poet.icon} ${BADGES.poet[state.lang]}!`, 'badge');
    } catch {}
  });
  if (!ui.diary[key]) write();
}

function typeWrite(el, text) {
  el.textContent = '';
  let i = 0;
  const token = (typeWrite.token = Symbol());
  const tick = () => {
    if (typeWrite.token !== token) return;
    i += 2;
    el.textContent = text.slice(0, i);
    if (i < text.length) requestAnimationFrame(tick);
  };
  tick();
}

// ───────── CARBON RECEIPT ─────────
function renderCarbon() {
  const r = river();
  const totalMoney = ui.bill.reduce((s, i) => s + (i.price || 0), 0);
  const totalCO2 = ui.bill.reduce((s, i) => s + (i.swapped ? i.swapCo2 : i.co2), 0);
  const saved = ui.bill.reduce((s, i) => s + (i.swapped ? i.co2 - i.swapCo2 : 0), 0);
  const te = state.lang === 'te';
  $('#view').innerHTML = `
  <div class="page-head"><h1>🧾 ${t('carbon_title')}</h1><p>${t('carbon_sub')}</p></div>
  <div class="carbon-actions card">
    <label class="btn primary" for="billIn">📷 ${t('scan_bill')}</label>
    <input type="file" accept="image/*" capture="environment" id="billIn" hidden />
    <button class="btn ghost" id="sampleBill">🛒 ${t('sample_bill')}</button>
    <span class="muted">${t('add_item')}:</span>
    <div class="chips wrap">${CARBON_ITEMS.map((i) => `<button class="chip" data-add="${i.id}">+ ${i[state.lang]}</button>`).join('')}</div>
    ${ui.bill.length ? `<button class="btn ghost sm" id="clearBill">✕ ${t('clear')}</button>` : ''}
  </div>
  <div class="receipts" id="receipts">
    ${ui.bill.length ? `
    <div class="receipt">
      <h3>🛒 ${t('your_bill')}</h3>
      ${ui.bill.map((i) => `<div class="r-line"><span>${esc(txt(i.name))}</span><b>${i.price ? '₹' + i.price : '–'}</b></div>`).join('')}
      <div class="r-total"><span>TOTAL</span><b>₹${totalMoney}</b></div>
    </div>
    <div class="receipt planet">
      <h3>🌍 ${t('planet_bill')}</h3>
      ${ui.bill.map((i, k) => `<div class="r-line ${i.swapped ? 'swapped' : ''}">
          <span>${i.swapped ? `<s>${esc(txt(i.name))}</s><br/>🌱 ${esc(txt(i.swap))}` : esc(txt(i.name))}</span>
          <b>${(i.swapped ? i.swapCo2 : i.co2).toFixed(2)} kg</b>
          ${i.swap && !i.swapped && i.co2 > i.swapCo2 ? `<button class="swap-btn" data-swap="${k}" title="${esc(txt(i.swap))}">⇄ ${t('apply_swap')}</button>` : ''}
        </div>`).join('')}
      <div class="r-total"><span>CO₂</span><b>${totalCO2.toFixed(2)} kg</b></div>
      <div class="r-compare">
        <span>🚗 ≈ ${Math.round(totalCO2 / 0.17)} ${te ? 'కి.మీ. కారు ప్రయాణం' : 'km by car'}</span>
        <span>🌳 ≈ ${Math.round(totalCO2 / 0.06)} ${te ? 'రోజుల చెట్టు శ్రమ' : "days of a tree's work"}</span>
      </div>
      ${saved > 0 ? `<div class="saved">🎉 ${t('saved_co2', { kg: saved.toFixed(2) })}</div>` : ''}
    </div>` : `<div class="card empty"><span>🧾</span><p>${t('carbon_sub')}</p></div>`}
  </div>
  <p class="note center">ⓘ ${t('estimates')}</p>`;

  const fromCatalog = (id) => {
    const i = CARBON_ITEMS.find((x) => x.id === id);
    return { name: { en: i.en, te: i.te }, price: i.price, co2: i.co2, swap: i.swap, swapCo2: i.swapCo2, swapped: false };
  };
  $('#sampleBill').addEventListener('click', () => { ui.bill = SAMPLE_BILL.map(fromCatalog); renderCarbon(); });
  $$('[data-add]').forEach((b) => b.addEventListener('click', () => { ui.bill.push(fromCatalog(b.dataset.add)); renderCarbon(); }));
  $('#clearBill')?.addEventListener('click', () => { ui.bill = []; renderCarbon(); });
  $$('[data-swap]').forEach((b) => b.addEventListener('click', () => {
    const item = ui.bill[+b.dataset.swap];
    item.swapped = true;
    const badge = addPoints(20, 'green');
    toast(t('points_plus', { p: 20 }), 'ok');
    if (badge) toast(`${BADGES.green.icon} ${BADGES.green[state.lang]}!`, 'badge');
    const line = te ? `మీరు ${txt(item.swap)} ఎంచుకున్నారు. ధన్యవాదాలు! నేను కొంచెం తేలికగా ఊపిరి పీల్చుకుంటున్నాను.` : `You chose ${txt(item.swap)}. Thank you! I can breathe a little easier.`;
    phoneNotify(t('msg_from', { river: r.title[state.lang] }), line);
    speak(line);
    renderChrome();
    renderCarbon();
  }));
  $('#billIn').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    $('#receipts').innerHTML = `<div class="card empty"><span class="spinner"></span><p>${t('ai_checking')}</p></div>`;
    const img = await loadImage(file);
    let items = null;
    if (ui.aiLive) {
      try {
        const d = await api('/api/vision', { mode: 'bill', image: toDataURL(img, 1280, 0.82), lang: state.lang });
        items = (d.items || []).map((i) => ({ name: i.name, price: i.price ? Math.round(i.price) : null, co2: +i.co2 || 0.5, swap: i.swap, swapCo2: +i.swapCo2 || 0, swapped: false }));
      } catch (err) { console.warn(err); }
    }
    if (!items || !items.length) { toast(state.lang === 'te' ? 'బిల్లు చదవలేకపోయాం, నమూనా బిల్లు చూపిస్తున్నాం.' : 'Could not read the bill, showing a sample bill.', 'warn'); items = SAMPLE_BILL.map(fromCatalog); }
    ui.bill = items;
    renderCarbon();
  });
}

// ───────── GUARDIANS ─────────
function renderGuardians() {
  const board = [...LEADERBOARD_SEED, { name: t('you'), pts: state.points, city: '⭐', me: true }].sort((a, b) => b.pts - a.pts);
  $('#view').innerHTML = `
  <div class="page-head"><h1>🏆 ${t('guardians_title')}</h1><p>${t('guardians_sub')}</p></div>
  <div class="guard-grid">
    <section class="card points-card">
      <small>${t('your_points')}</small>
      <b class="big-points" data-count="${state.points}">0</b>
      <div class="bar big"><i style="width:${Math.min(100, (state.points / 500) * 100)}%"></i></div>
      <small class="muted">${state.myReports} × 📸 · ${state.badges.length} × 🏅</small>
    </section>
    <section class="card">
      <h3>${t('badges')}</h3>
      <div class="badges">${Object.entries(BADGES).map(([k, b]) => `
        <div class="badge ${state.badges.includes(k) ? 'earned' : ''}"><span>${b.icon}</span><b>${b[state.lang]}</b><small>${b.desc[state.lang]}</small></div>`).join('')}</div>
    </section>
    <section class="card">
      <h3>${t('leaderboard')}</h3>
      <ol class="board">${board.map((p, i) => `<li class="${p.me ? 'me' : ''}"><span class="rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span><b>${esc(p.name)}</b><small>${esc(p.city)}</small><span class="pts">${p.pts}</span></li>`).join('')}</ol>
    </section>
  </div>`;
  $$('[data-count]').forEach((el) => countUp(el, +el.dataset.count));
}


// ───────── RIVER COUNCIL: two rivers talk to each other ─────────
const COUNCIL_TOPICS = ['how', 'clean', 'fear', 'people'];

function stopCouncil() {
  if (ui.council) ui.council.token++;
  if (ui.council?.running) stopSpeaking();
  if (ui.council) ui.council.running = false;
}

function factsFor(id) {
  return (RIVER_FACTS[id] || []).map((f) => f[state.lang] || f.en);
}

function fallbackCouncil(A, B, topic) {
  const te = state.lang === 'te';
  const a = RIVERS[A], b = RIVERS[B], ha = health(A), hb = health(B);
  const fa = RIVER_FACTS[A] || [], fb = RIVER_FACTS[B] || [];
  const N = (r) => r.title[state.lang];
  const mood = (h) => (te
    ? { happy: 'ఈరోజు నేను బాగానే ఉన్నాను', stressed: 'ఈరోజు నేను అలసిపోయాను', sick: 'నేను చాలా అనారోగ్యంగా ఉన్నాను' }
    : { happy: 'I feel fresh today', stressed: 'I am tired today', sick: 'I am very sick' })[h.mood];
  const opener = (te ? {
    how: `అక్కా ${N(b)}, ఈరోజు నువ్వు ఎలా ఉన్నావు?`,
    clean: `${N(b)}, నిన్ను ఎవరైనా శుభ్రం చేస్తున్నారా?`,
    fear: `${N(b)}, నీకు దేని భయం ఎక్కువ?`,
    people: `${N(b)}, మనిద్దరం కలిసి ప్రజలకు ఒక మాట చెబుదామా?`,
  } : {
    how: `Sister ${N(b)}, how are you today?`,
    clean: `${N(b)}, is anyone trying to clean you?`,
    fear: `${N(b)}, what do you fear the most?`,
    people: `${N(b)}, shall we tell the people something together?`,
  })[topic];
  const generic = te
    ? 'ఇప్పుడు ప్రజలు నా దగ్గర కాలుష్యాన్ని ఫోటో తీసి రిపోర్ట్ చేస్తున్నారు. అది నాకు ఆశ ఇస్తోంది.'
    : 'People now take photos of pollution near me and report it. That gives me hope.';
  const fear = te ? 'పిల్లలు ఇక నాలో ఈత కొట్టరేమో అని నా భయం.' : 'I fear that one day children will stop swimming in me.';
  const pick = (arr, i) => (arr[i] ? { text: arr[i][state.lang], fact: i } : null);
  const b0 = pick(fb, 0), a0 = pick(fa, 0), b1 = pick(fb, 1);
  return [
    { speaker: A, text: opener, fact: null },
    { speaker: B, text: te ? `${mood(hb)}. నా ఆరోగ్య స్కోరు ${hb.score}.` : `${mood(hb)}. My health score is ${hb.score}.`, fact: null },
    { speaker: A, text: te ? `నేను అర్థం చేసుకోగలను. ${mood(ha)}, నా ఆక్సిజన్ లీటరుకు ${ha.do} మిల్లీగ్రాములు మాత్రమే.` : `I understand. ${mood(ha)}, my oxygen is only ${ha.do} milligrams per litre.`, fact: null },
    b0 ? { speaker: B, text: b0.text, fact: b0.fact } : { speaker: B, text: generic, fact: null },
    a0 ? { speaker: A, text: a0.text, fact: a0.fact } : { speaker: A, text: generic, fact: null },
    topic === 'fear' || !b1 ? { speaker: B, text: fear, fact: null } : { speaker: B, text: b1.text, fact: b1.fact },
    { speaker: A, text: te ? 'కానీ మనం ఆశ వదలకూడదు. ఒక్క రిపోర్ట్, ఒక్క గుడ్డ సంచి కూడా మార్పు తెస్తుంది.' : 'But we must not lose hope. One report, one cloth bag, can change things.', fact: null },
    { speaker: B, text: te ? 'వింటున్న మీరందరూ, మా గొంతు కండి. కాలుష్యం కనిపిస్తే ప్రకృతిలో రిపోర్ట్ చేయండి.' : 'Everyone listening, please be our voice. If you see pollution, report it in Prakruti.', fact: null },
  ];
}

function renderCouncil() {
  ui.council ||= { a: 'krishna', b: 'godavari', topic: 'how', token: 0, running: false };
  const C = ui.council;
  if (C.a === C.b) C.b = RIVER_ORDER.find((id) => id !== C.a);
  const A = RIVERS[C.a], B = RIVERS[C.b];
  const opt = (sel) => RIVER_ORDER.map((id) => `<option value="${id}" ${id === sel ? 'selected' : ''}>${RIVERS[id].title[state.lang]}</option>`).join('');
  $('#view').innerHTML = `
  <div class="page-head"><h1>🌊 ${t('council_title')}</h1><p>${t('council_sub')}</p></div>
  <section class="card council">
    <div class="council-controls">
      <select id="cA" class="input sel">${opt(C.a)}</select>
      <span class="amp">⇄</span>
      <select id="cB" class="input sel">${opt(C.b)}</select>
      <div class="chips">${COUNCIL_TOPICS.map((k) => `<button class="chip ${C.topic === k ? 'active' : ''}" data-topic="${k}">${t('topic_' + k)}</button>`).join('')}</div>
      <button class="btn primary" id="cStart">▶ ${t('start_talk')}</button>
    </div>
    <div class="council-stage">
      <div class="c-side" id="sideA" style="--c:${A.color};--c2:${A.color2}">
        ${riverAvatar(health(C.a).mood, A.color, A.color2, 170)}
        <b>${A.title[state.lang]}</b><small>${MOOD_EMOJI[health(C.a).mood]} ${health(C.a).score}/100</small>
      </div>
      <div class="c-bubbles" id="cBubbles"><p class="c-empty">${t('council_empty')}</p></div>
      <div class="c-side right" id="sideB" style="--c:${B.color};--c2:${B.color2}">
        ${riverAvatar(health(C.b).mood, B.color, B.color2, 170)}
        <b>${B.title[state.lang]}</b><small>${MOOD_EMOJI[health(C.b).mood]} ${health(C.b).score}/100</small>
      </div>
    </div>
  </section>`;
  $('#cA').addEventListener('change', (e) => { C.a = e.target.value; if (C.a === C.b) C.b = RIVER_ORDER.find((id) => id !== C.a); renderCouncil(); });
  $('#cB').addEventListener('change', (e) => { C.b = e.target.value; if (C.a === C.b) C.a = RIVER_ORDER.find((id) => id !== C.b); renderCouncil(); });
  $$('[data-topic]').forEach((b) => b.addEventListener('click', () => { C.topic = b.dataset.topic; $$('[data-topic]').forEach((x) => x.classList.toggle('active', x === b)); }));
  $('#cStart').addEventListener('click', () => (C.running ? stopCouncil() || renderCouncil() : runCouncil()));
}

async function runCouncil() {
  const C = ui.council;
  const token = ++C.token;
  C.running = true;
  const btn = $('#cStart');
  btn.innerHTML = `■ ${t('stop')}`;
  const box = $('#cBubbles');
  box.innerHTML = `<div class="msg river typing"><span></span><span></span><span></span><span></span><span></span></div>`;
  const pack = (id) => {
    const R = RIVERS[id], h = health(id);
    return { id, name: `${R.title.en} (${R.title.te})`, persona: R.persona, health: { score: h.score, mood: h.mood, do: h.do, bod: h.bod }, facts: factsFor(id) };
  };
  let turns = null;
  if (ui.aiLive) {
    try { turns = (await api('/api/council', { a: pack(C.a), b: pack(C.b), topic: C.topic, lang: state.lang })).turns; } catch (e) { console.warn('council AI failed', e); }
  }
  if (!turns) { await sleep(500); turns = fallbackCouncil(C.a, C.b, C.topic); }
  if (token !== C.token) return;
  box.innerHTML = '';
  const prefetch = (tn) => {
    if (tn && state.voice && ui.tts) splitForSpeech(tn.text).forEach((p) => fetchTTS(p, tn.speaker, health(tn.speaker).mood));
  };
  prefetch(turns[0]);
  for (const [idx, turn] of turns.entries()) {
    if (token !== C.token) return;
    prefetch(turns[idx + 1]); // next river's voice loads while this one speaks
    const R = RIVERS[turn.speaker];
    const side = turn.speaker === C.a ? 'left' : 'right';
    $('#sideA')?.classList.toggle('talking', side === 'left');
    $('#sideB')?.classList.toggle('talking', side === 'right');
    const fact = turn.fact != null ? (RIVER_FACTS[turn.speaker] || [])[turn.fact] : null;
    const el = document.createElement('div');
    el.className = `c-bubble ${side}`;
    el.style.setProperty('--c', R.color);
    el.innerHTML = `<span class="who">${R.title[state.lang]}</span><p>${esc(turn.text)}</p>${fact ? `<a class="src" ${fact.url ? `href="${fact.url}" target="_blank" rel="noopener"` : ''}>📎 ${t('source')}: ${esc(fact.source)}</a>` : ''}`;
    box.appendChild(el);
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (state.voice) await speak(turn.text, { river: turn.speaker });
    else await sleep(1600 + turn.text.length * 30);
    await sleep(250);
  }
  $('#sideA')?.classList.remove('talking');
  $('#sideB')?.classList.remove('talking');
  if (token === C.token) {
    C.running = false;
    const b = $('#cStart');
    if (b) b.innerHTML = `▶ ${t('start_talk')}`;
  }
}

// ───────── PRESENTATION MODE (projector) ─────────
function stageCountHTML() {
  const r = river();
  const c = complaintFor(r.id);
  const n = hotspotReports(r.id).length;
  return c
    ? `<b>⚖️</b><span>${t('progress_done', { river: r.title[state.lang], place: txt(r.hotspot.name) })}</span>`
    : `<b>${n} / ${COMPLAINT_THRESHOLD}</b><span>${t('to_complaint')} · ${txt(r.hotspot.name)}</span>`;
}

function renderStage() {
  const r = river(), h = health();
  $('#view').innerHTML = `
  <div class="stage" style="--c:${r.color};--c2:${r.color2}">
    <div class="stage-top">
      <span class="stage-brand">🌿 ${t('brand')}</span>
      <span class="stage-hint">${t('stage_hint')}</span>
      <button class="btn ghost sm" id="stageExit">✕</button>
    </div>
    <div class="stage-center">
      <div class="stage-avatar" id="stageAvatar"><i class="ring r1"></i><i class="ring r2"></i><i class="ring lvl"></i>${riverAvatar(h.mood, r.color, r.color2, 340)}</div>
      <h1 class="stage-name">${r.title[state.lang]}</h1>
      <div class="stage-meta"><span class="mood-chip ${h.mood} big">${MOOD_EMOJI[h.mood]} ${t('mood_' + h.mood)}</span><span class="stage-score">${h.score}<small>/100</small></span></div>
    </div>
    <div class="stage-q" id="stageQ"></div>
    <div class="stage-sub" id="stageSub">${t('stage_prompt')}</div>
    <div class="stage-bottom">
      <div class="stage-qr" id="stageQr"></div>
      <div class="stage-controls">
        <button class="stage-mic" id="stageMic" title="Hold to talk">🎙️</button>
        <label class="switch-row mini"><input type="checkbox" id="convMode" ${ui.conv ? 'checked' : ''} /><span class="switch"></span><span>${t('conv_mode')}</span></label>
      </div>
      <div class="stage-count" id="stageCount">${stageCountHTML()}</div>
    </div>
  </div>`;
  $('#stageExit').addEventListener('click', () => { location.hash = '#home'; });
  const mic = $('#stageMic');
  mic.addEventListener('pointerdown', (e) => { e.preventDefault(); startStageListening(); });
  mic.addEventListener('pointerup', () => ui.stageRec?.stop());
  mic.addEventListener('pointerleave', () => ui.stageRec?.stop());
  $('#convMode').addEventListener('change', (e) => { ui.conv = e.target.checked; if (ui.conv) startStageListening(); });
  if (sync.remote) {
    const url = `${location.origin}${location.pathname}?room=${encodeURIComponent(sync.room)}#report`;
    qrDataURL(url).then((src) => { const q = $('#stageQr'); if (q) q.innerHTML = `<img src="${src}" alt="QR" /><span>📱 ${t('scan_report')}</span>`; });
  }
}

function stopStageListening() {
  if (ui.stageRec) { try { ui.stageRec.abort(); } catch {} ui.stageRec = null; }
  if (ui.micStream) { ui.micStream.getTracks().forEach((tr) => tr.stop()); ui.micStream = null; }
  cancelAnimationFrame(ui.micRaf);
  $('#stageAvatar')?.classList.remove('listening');
}

async function startStageListening() {
  if (ui.stageRec || currentView() !== 'stage') return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast(t('no_voice'), 'warn');
  stopSpeaking();
  const rec = new SR();
  ui.stageRec = rec;
  rec.lang = state.lang === 'te' ? 'te-IN' : 'en-IN';
  rec.interimResults = true;
  let finalText = '';
  $('#stageAvatar')?.classList.add('listening');
  $('#stageQ').textContent = '';
  $('#stageSub').textContent = t('listening');
  rec.onresult = (e) => {
    let txt2 = '';
    for (const r of e.results) txt2 += r[0].transcript;
    finalText = txt2;
    $('#stageQ').textContent = `“${txt2}”`;
  };
  rec.onend = () => {
    stopStageListening();
    if (finalText.trim()) stageAnswer(finalText.trim());
    else if (currentView() === 'stage') $('#stageSub').textContent = t('stage_prompt');
  };
  rec.onerror = () => {};
  try { rec.start(); } catch { ui.stageRec = null; return; }
  // live sound ring from the microphone
  try {
    ui.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = (voice.ctx ||= new (window.AudioContext || window.webkitAudioContext)());
    const an = ctx.createAnalyser();
    an.fftSize = 256;
    ctx.createMediaStreamSource(ui.micStream).connect(an);
    const data = new Uint8Array(an.frequencyBinCount);
    const tick = () => {
      an.getByteTimeDomainData(data);
      let peak = 0;
      for (const x of data) peak = Math.max(peak, Math.abs(x - 128));
      $('#stageAvatar')?.style.setProperty('--lvl', Math.min(1, peak / 40).toFixed(2));
      ui.micRaf = requestAnimationFrame(tick);
    };
    tick();
  } catch {}
}

async function stageAnswer(question) {
  const r = river(), h = health();
  const sub = $('#stageSub');
  sub.innerHTML = `<span class="wave-dots"><i></i><i></i><i></i><i></i><i></i></span>`;
  const log = chatLog();
  log.push({ role: 'user', content: question });
  let reply = null;
  if (ui.aiLive) {
    try { reply = (await api('/api/chat', { river: riverCtx(r), lang: state.lang, messages: log, health: h, reports: reportCtx(r.id) })).reply; } catch {}
  }
  if (!reply) reply = fallbackReply(r, state.lang, question, h, fallbackReports(r.id));
  log.push({ role: 'assistant', content: reply });
  save();
  if (currentView() !== 'stage') return;
  showSubtitles(reply);
  await speak(reply);
  if (ui.conv && currentView() === 'stage') setTimeout(startStageListening, 500);
}

function showSubtitles(text) {
  const sub = $('#stageSub');
  if (!sub) return;
  const words = text.split(/\s+/);
  sub.innerHTML = words.map((w) => `<span>${esc(w)} </span>`).join('');
  const spans = $$('span', sub);
  const token = (showSubtitles.token = Symbol());
  let i = 0;
  const started = Date.now();
  const step = () => {
    if (showSubtitles.token !== token || i >= spans.length) return;
    // start with the voice, or after 2.5 s if no voice is available
    if (document.body.classList.contains('speaking') || !state.voice || i > 0 || Date.now() - started > 2500) spans[i++].classList.add('on');
    setTimeout(step, document.body.classList.contains('voice-loading') ? 200 : state.lang === 'te' ? 330 : 270);
  };
  step();
}

function openStage() {
  location.hash = '#stage';
  document.documentElement.requestFullscreen?.().catch(() => {});
}

const VIEW_RENDER = {
  home: renderHome, talk: renderTalk, council: renderCouncil, stage: renderStage, report: renderReport, action: renderAction,
  future: renderFuture, diary: renderDiary, carbon: renderCarbon, guardians: renderGuardians,
};

// ───────── global events ─────────
document.addEventListener('click', (e) => {
  const pill = e.target.closest('[data-river]');
  if (pill) return selectRiver(pill.dataset.river);
  const letter = e.target.closest('[data-letter]');
  if (letter) return openLetter(letter.dataset.letter);
  if (e.target.closest('[data-close]')) return closeModal();
  const lang = e.target.closest('[data-lang]');
  if (lang && lang.dataset.lang !== state.lang) {
    state.lang = lang.dataset.lang;
    save();
    stopSpeaking();
    route();
  }
});

$('#voiceBtn').addEventListener('click', () => {
  state.voice = !state.voice;
  if (!state.voice) stopSpeaking();
  save();
  renderChrome();
});
$('#modeBadge').addEventListener('click', () => toast(ui.aiLive
  ? `🤖 ${t('mode_live')} · ${ui.model}`
  : (state.lang === 'te' ? '🤖 డెమో మోడ్: AI కీ లేకుండా ముందే రాసిన జవాబులు. .envలో AI_API_KEY జోడించండి.' : '🤖 Demo Mode: offline replies. Add AI_API_KEY in .env for live AI.')));
$('#resetBtn').addEventListener('click', () => {
  if (!confirm(sync.remote ? 'Start a fresh live room? (Old reports stay safe in the cloud.)' : 'Reset all demo data?')) return;
  if (sync.remote) newRoom(); else resetAll();
});
$('#liveBtn').addEventListener('click', openLive);
document.addEventListener('keydown', (e) => {
  if (currentView() === 'stage' && !e.target.matches('input, textarea')) {
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) startStageListening(); return; }
    if (e.key === 'Escape') { location.hash = '#home'; return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const i = RIVER_ORDER.indexOf(state.river) + (e.key === 'ArrowRight' ? 1 : -1);
      return selectRiver(RIVER_ORDER[(i + RIVER_ORDER.length) % RIVER_ORDER.length]);
    }
    if (e.key === 't' || e.key === 'T') { state.lang = state.lang === 'en' ? 'te' : 'en'; save(); stopSpeaking(); return route(); }
    if (e.key === 'f' || e.key === 'F') return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    if (e.key === 'c' || e.key === 'C') { location.hash = '#council'; return; }
    return;
  }
  if (e.key === 'Escape') return closeModal();
  if (e.target.matches('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'p' || e.key === 'P') return openStage();
  const n = +e.key;
  if (n >= 1 && n <= VIEWS.length) location.hash = '#' + VIEWS[n - 1][0];
});
document.addEventListener('keyup', (e) => {
  if (currentView() === 'stage' && e.code === 'Space' && !ui.conv) ui.stageRec?.stop();
});
$('#presentBtn').addEventListener('click', openStage);
window.addEventListener('hashchange', route);

// ───────── boot ─────────
(async function boot() {
  let status = {};
  try { status = await (await fetch('/api/status')).json(); } catch {}
  ui.aiLive = Boolean(status.ai);
  ui.model = status.model;
  ui.tts = Boolean(status.tts);

  if (status.firebase) {
    const params = new URLSearchParams(location.search);
    const room = (params.get('room') || state.room || 'main').replace(/[^\w-]/g, '').slice(0, 40) || 'main';
    state.room = room;
    save();
    try {
      await Promise.race([
        connectFirebase(status.firebase, room, {
          onReports: onRemoteReports,
          onComplaints: onRemoteComplaints,
          onError: (e) => console.error('Firestore', e),
        }),
        sleep(10000).then(() => { throw new Error('Firebase timeout'); }),
      ]);
    } catch (e) {
      console.error(e);
      sync.remote = false;
      toast(state.lang === 'te' ? '☁️ ఫైర్‌బేస్ కలవలేదు. ఈ పరికరంలోనే సేవ్ చేస్తున్నాం.' : '☁️ Could not reach Firebase. Saving on this device instead.', 'warn');
    }
  }
  if (!sync.remote) await seedIfNeeded();
  route();
})();
