// Storage + tamper-proof evidence chain (SHA-256 hash chain).
// Two modes:
//  • Local   – everything in this browser's localStorage (works offline).
//  • Firebase – reports and complaints live in Cloud Firestore and sync live
//               across every phone and laptop in the same "room".
import { RIVERS, RIVER_ORDER, SEED, CATEGORIES, COMPLAINT_THRESHOLD } from './data.js';

const KEY = 'prakruti.v2';
const FB_VERSION = '13.5.0';
const ZERO = '0'.repeat(64);

const defaults = () => ({
  ledger: [],
  complaints: [],
  points: 0,
  badges: [],
  myReports: 0,
  river: 'krishna',
  lang: 'en',
  voice: true,
  chats: {},
  seeded: false,
  room: 'main',
});

export const state = load();
export const sync = { remote: false, room: null, fs: null, db: null };

function load() {
  try {
    return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return defaults();
  }
}

export function save() {
  // In Firebase mode the ledger lives in the cloud; keep only personal data locally.
  const data = sync.remote ? { ...state, ledger: [], complaints: [] } : state;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    for (const r of state.ledger) if (r.photo) { r.photo = null; break; }
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
  }
}

export function resetAll() {
  localStorage.removeItem(KEY);
  location.href = location.pathname;
}

// ── Hashing ──
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Canonical JSON: keys sorted at every level, so the hash is identical
// no matter which device or database stored the report.
function canonical(v) {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;
  return JSON.stringify(v ?? null);
}

function payload(r) {
  const { hash, photo, ...rest } = r; // the photo is covered by photoHash
  return canonical(rest);
}

async function sealed(report, index, prevHash) {
  const r = { ...report, index, prevHash, photoHash: report.photoHash ?? null };
  r.hash = await sha256(payload(r));
  return r;
}

async function withPhotoHash(report) {
  return { ...report, photoHash: report.photo ? await sha256(report.photo) : null };
}

export async function verifyLedger() {
  for (let i = 0; i < state.ledger.length; i++) {
    const r = state.ledger[i];
    const expectedPrev = i === 0 ? ZERO : state.ledger[i - 1].hash;
    if (r.prevHash !== expectedPrev) return { ok: false, index: i };
    if ((await sha256(payload(r))) !== r.hash) return { ok: false, index: i };
  }
  return { ok: true, count: state.ledger.length };
}

// ── Queries ──
export function reportsFor(riverId) {
  return state.ledger.filter((r) => r.river === riverId);
}

function distKm(a, b) {
  const R = 6371, toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearHotspot(riverId, lat, lng) {
  return distKm({ lat, lng }, RIVERS[riverId].hotspot) <= 3;
}

export function hotspotReports(riverId) {
  const hs = RIVERS[riverId].hotspot;
  return reportsFor(riverId).filter((r) => distKm(r, hs) <= 3);
}

export function complaintFor(riverId) {
  return state.complaints.find((c) => c.river === riverId);
}

function buildComplaint(riverId) {
  const evidence = hotspotReports(riverId);
  if (evidence.length < COMPLAINT_THRESHOLD) return null;
  const river = RIVERS[riverId];
  return {
    id: `PRK/${river.code}/${new Date().getFullYear()}/${String(RIVER_ORDER.indexOf(riverId) + 1).padStart(4, '0')}`,
    river: riverId,
    date: new Date().toISOString(),
    evidence: evidence.map((r) => r.index),
    rootHash: evidence[evidence.length - 1].hash,
  };
}

// ── Seed data ──
function seedReports() {
  const now = Date.now();
  const all = [];
  for (const id of Object.keys(SEED)) for (const s of SEED[id]) all.push({ id, s });
  all.sort((a, b) => b.s.d - a.s.d);
  return all.map(({ id, s }) => {
    const hs = RIVERS[id].hotspot;
    return {
      river: id,
      category: s.category,
      severity: CATEGORIES[s.category].sev,
      desc: s.desc,
      lat: +(hs.lat + s.dy).toFixed(5),
      lng: +(hs.lng + s.dx).toFixed(5),
      place: hs.name,
      anonymous: s.anon,
      by: s.anon ? null : s.by,
      time: new Date(now - s.d * 86400000).toISOString(),
      photo: null,
      photoHash: null,
      source: 'seed',
    };
  });
}

// ════════════════ Public API (works in both modes) ════════════════

export async function seedIfNeeded() {
  if (sync.remote) return seedRemote();
  if (state.seeded && state.ledger.length) return;
  state.ledger = [];
  let prev = ZERO;
  for (const rep of seedReports()) {
    const r = await sealed(rep, state.ledger.length, prev);
    state.ledger.push(r);
    prev = r.hash;
  }
  state.seeded = true;
  save();
}

export async function addToLedger(report) {
  const rep = await withPhotoHash(report);
  if (sync.remote) return addRemote(rep);
  const prev = state.ledger[state.ledger.length - 1];
  const r = await sealed(rep, state.ledger.length, prev ? prev.hash : ZERO);
  state.ledger.push(r);
  save();
  return r;
}

// Returns a new complaint if the hotspot just crossed the threshold.
export async function checkComplaint(riverId) {
  if (complaintFor(riverId)) return null;
  if (sync.remote) return complaintRemote(riverId);
  const c = buildComplaint(riverId);
  if (!c) return null;
  state.complaints.push(c);
  save();
  return c;
}

export function addPoints(p, badge) {
  state.points += p;
  let newBadge = null;
  if (badge && !state.badges.includes(badge)) {
    state.badges.push(badge);
    newBadge = badge;
  }
  save();
  return newBadge;
}

// ════════════════ Firebase (Cloud Firestore) ════════════════

export async function connectFirebase(config, room, { onReports, onComplaints, onError }) {
  const base = `https://www.gstatic.com/firebasejs/${FB_VERSION}`;
  const [{ initializeApp }, fs] = await Promise.all([import(`${base}/firebase-app.js`), import(`${base}/firebase-firestore.js`)]);
  const { emulator, ...firebaseConfig } = config;
  const app = initializeApp(firebaseConfig);
  const db = fs.getFirestore(app);
  if (emulator) {
    const [host, port] = emulator.split(':');
    fs.connectFirestoreEmulator(db, host, Number(port));
  }
  Object.assign(sync, { fs, db, room, remote: true });
  state.ledger = [];
  state.complaints = [];

  await seedRemote();

  const col = (name) => fs.collection(db, 'rooms', room, name);
  await new Promise((resolve, reject) => {
    let pending = 2;
    const ready = () => --pending === 0 && resolve();
    let firstReports = true, firstComplaints = true;
    fs.onSnapshot(fs.query(col('reports'), fs.orderBy('index')), (snap) => {
      const added = snap.docChanges().filter((c) => c.type === 'added').map((c) => c.doc.data());
      state.ledger = snap.docs.map((d) => d.data());
      onReports?.(added, firstReports);
      if (firstReports) { firstReports = false; ready(); }
    }, (err) => { onError?.(err); reject(err); });
    fs.onSnapshot(col('complaints'), (snap) => {
      const added = snap.docChanges().filter((c) => c.type === 'added').map((c) => c.doc.data());
      state.complaints = snap.docs.map((d) => d.data()).sort((a, b) => a.date.localeCompare(b.date));
      onComplaints?.(added, firstComplaints);
      if (firstComplaints) { firstComplaints = false; ready(); }
    }, (err) => { onError?.(err); reject(err); });
  });
}

function refs() {
  const { fs, db, room } = sync;
  return {
    meta: fs.doc(db, 'rooms', room, 'meta', 'chain'),
    report: (i) => fs.doc(db, 'rooms', room, 'reports', String(i).padStart(6, '0')),
    complaint: (river) => fs.doc(db, 'rooms', room, 'complaints', river),
  };
}

async function seedRemote() {
  const { fs, db } = sync;
  const R = refs();
  const reports = seedReports();
  await fs.runTransaction(db, async (tx) => {
    if ((await tx.get(R.meta)).exists()) return;
    let prev = ZERO;
    for (let i = 0; i < reports.length; i++) {
      const r = await sealed(reports[i], i, prev);
      tx.set(R.report(i), r);
      prev = r.hash;
    }
    tx.set(R.meta, { count: reports.length, head: prev });
  });
}

// The transaction makes the chain safe even when many phones report at once:
// each new report gets the next index and the latest hash as its prevHash.
async function addRemote(rep) {
  const { fs, db } = sync;
  const R = refs();
  const r = await fs.runTransaction(db, async (tx) => {
    const meta = await tx.get(R.meta);
    const head = meta.exists() ? meta.data() : { count: 0, head: ZERO };
    const sealedRep = await sealed(rep, head.count, head.head);
    tx.set(R.report(head.count), sealedRep);
    tx.set(R.meta, { count: head.count + 1, head: sealedRep.hash });
    return sealedRep;
  });
  if (!state.ledger.some((x) => x.index === r.index)) state.ledger.push(r);
  return r;
}

async function complaintRemote(riverId) {
  const { fs, db } = sync;
  const ref = refs().complaint(riverId);
  const c = buildComplaint(riverId);
  if (!c) return null;
  return fs.runTransaction(db, async (tx) => {
    if ((await tx.get(ref)).exists()) return null; // another phone filed it first
    tx.set(ref, c);
    return c;
  });
}
