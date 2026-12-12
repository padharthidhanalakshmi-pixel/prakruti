// ───────────────────────────────────────────────────────────────
// River data. Water-quality values are SAMPLE values for the demo.
// Before the event, replace them with real numbers from CPCB / APPCB
// water quality reports (cpcb.nic.in) for the stretch you present.
// ───────────────────────────────────────────────────────────────

export const RIVERS = {
  krishna: {
    id: 'krishna',
    code: 'KRI',
    name: { en: 'Krishna', te: 'కృష్ణమ్మ' },
    title: { en: 'Krishnamma', te: 'కృష్ణమ్మ' },
    tagline: { en: 'The mother of the Deccan', te: 'దక్కన్ తల్లి' },
    persona:
      'Krishnamma, a gentle, caring mother. Born at Mahabaleshwar, flows 1,400 km through Maharashtra, Karnataka, Telangana and Andhra Pradesh to the Bay of Bengal. Feeds the paddy fields of Krishna delta. Proud of Prakasam Barrage and Amaravati.',
    places: 'Mahabaleshwar, Srisailam, Nagarjuna Sagar, Vijayawada (Prakasam Barrage), Krishna delta',
    color: '#3b82f6',
    color2: '#06b6d4',
    center: [16.5062, 80.608],
    station: { en: 'Prakasam Barrage, Vijayawada', te: 'ప్రకాశం బ్యారేజ్, విజయవాడ' },
    hotspot: { name: { en: 'Ibrahimpatnam', te: 'ఇబ్రహీంపట్నం' }, lat: 16.586, lng: 80.522 },
    authority: {
      en: 'The Member Secretary, Andhra Pradesh Pollution Control Board, Vijayawada',
      te: 'సభ్య కార్యదర్శి, ఆంధ్రప్రదేశ్ కాలుష్య నియంత్రణ మండలి, విజయవాడ',
    },
    health: { do: 4.0, bod: 5.8, ph: 8.1, fc: 6000 },
    length: 1400,
    people: { en: '8 crore people', te: '8 కోట్ల మంది' },
  },
  godavari: {
    id: 'godavari',
    code: 'GOD',
    name: { en: 'Godavari', te: 'గోదావరి' },
    title: { en: 'Godavari Talli', te: 'గోదావరి తల్లి' },
    tagline: { en: 'The Dakshina Ganga', te: 'దక్షిణ గంగ' },
    persona:
      'Godavari Talli, grand, generous and wise, the Dakshina Ganga. Born at Trimbakeshwar, the longest river of peninsular India (about 1,465 km). Hosts the Pushkaralu festival every 12 years at Rajahmundry. Loves the Papikondalu hills and the Konaseema coconut groves.',
    places: 'Trimbakeshwar, Bhadrachalam, Papikondalu, Rajahmundry, Dowleswaram, Konaseema',
    color: '#10b981',
    color2: '#22d3ee',
    center: [17.0005, 81.7799],
    station: { en: 'Rajahmundry', te: 'రాజమహేంద్రవరం' },
    hotspot: { name: { en: 'Dowleswaram', te: 'ధవళేశ్వరం' }, lat: 16.952, lng: 81.783 },
    authority: {
      en: 'The Member Secretary, Andhra Pradesh Pollution Control Board, Vijayawada',
      te: 'సభ్య కార్యదర్శి, ఆంధ్రప్రదేశ్ కాలుష్య నియంత్రణ మండలి, విజయవాడ',
    },
    health: { do: 6.6, bod: 2.6, ph: 7.9, fc: 900 },
    length: 1465,
    people: { en: '6 crore people', te: '6 కోట్ల మంది' },
  },
  ganga: {
    id: 'ganga',
    code: 'GAN',
    name: { en: 'Ganga', te: 'గంగ' },
    title: { en: 'Ganga Maa', te: 'గంగమ్మ' },
    tagline: { en: 'The lifeline of the north', te: 'ఉత్తర భారత జీవనాడి' },
    persona:
      'Ganga Maa, ancient, sacred and deeply patient but hurt. Born at Gangotri glacier, flows 2,525 km past Haridwar, Kanpur, Prayagraj and Varanasi to the Sundarbans. Home of the Ganges river dolphin, India\'s national aquatic animal.',
    places: 'Gangotri, Haridwar, Kanpur, Prayagraj, Varanasi, Patna, Sundarbans',
    color: '#f59e0b',
    color2: '#fb7185',
    center: [26.4499, 80.3319],
    station: { en: 'Jajmau, Kanpur', te: 'జాజ్‌మౌ, కాన్పూర్' },
    hotspot: { name: { en: 'Jajmau tannery belt', te: 'జాజ్‌మౌ తోళ్ళ పరిశ్రమల ప్రాంతం' }, lat: 26.437, lng: 80.429 },
    authority: {
      en: 'The Member Secretary, Uttar Pradesh Pollution Control Board, Lucknow',
      te: 'సభ్య కార్యదర్శి, ఉత్తరప్రదేశ్ కాలుష్య నియంత్రణ మండలి, లక్నో',
    },
    health: { do: 3.4, bod: 8.0, ph: 8.0, fc: 9000 },
    length: 2525,
    people: { en: '40 crore people', te: '40 కోట్ల మంది' },
  },
  yamuna: {
    id: 'yamuna',
    code: 'YAM',
    name: { en: 'Yamuna', te: 'యమున' },
    title: { en: 'Yamuna', te: 'యమునమ్మ' },
    tagline: { en: 'The river that wants to breathe', te: 'ఊపిరి కోసం పోరాడుతున్న నది' },
    persona:
      'Yamuna, the sister of Yama, once the river of Krishna\'s childhood in Vrindavan. Born at Yamunotri. Tired, honest and gasping in Delhi, where toxic white foam covers her at Okhla and Kalindi Kunj. Still dreams of being clean again.',
    places: 'Yamunotri, Delhi (Wazirabad, ITO, Okhla), Mathura, Vrindavan, Agra (Taj Mahal), Prayagraj',
    color: '#8b5cf6',
    color2: '#ec4899',
    center: [28.6129, 77.2595],
    station: { en: 'Okhla, Delhi', te: 'ఓఖ్లా, ఢిల్లీ' },
    hotspot: { name: { en: 'Okhla Barrage', te: 'ఓఖ్లా బ్యారేజ్' }, lat: 28.547, lng: 77.307 },
    authority: {
      en: 'The Member Secretary, Delhi Pollution Control Committee, New Delhi',
      te: 'సభ్య కార్యదర్శి, ఢిల్లీ కాలుష్య నియంత్రణ కమిటీ, న్యూఢిల్లీ',
    },
    health: { do: 1.4, bod: 21, ph: 7.6, fc: 48000 },
    length: 1376,
    people: { en: '5 crore people', te: '5 కోట్ల మంది' },
  },
};

export const RIVER_ORDER = ['krishna', 'godavari', 'ganga', 'yamuna'];

export const COMPLAINT_THRESHOLD = 5;

// Health score 0-100 from water quality, using CPCB bathing water criteria
// (DO ≥ 5 mg/L, BOD ≤ 3 mg/L, pH 6.5–8.5, fecal coliform ≤ 2500 MPN/100ml).
export function healthOf(h, extraReports = 0) {
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const sDO = clamp(h.do / 7);
  const sBOD = clamp(1 - (h.bod - 2) / 18);
  const sPH = h.ph >= 6.5 && h.ph <= 8.5 ? 1 : 0.5;
  const sFC = clamp(1 - Math.log10(Math.max(h.fc, 100) / 100) / 3);
  let score = Math.round(100 * (0.35 * sDO + 0.3 * sBOD + 0.1 * sPH + 0.25 * sFC));
  score = Math.max(3, score - Math.min(15, extraReports));
  const mood = score >= 70 ? 'happy' : score >= 45 ? 'stressed' : 'sick';
  return { ...h, score, mood };
}

export const CATEGORIES = {
  plastic: { icon: '🧴', en: 'Plastic waste', te: 'ప్లాస్టిక్ వ్యర్థాలు', sev: 3 },
  sewage: { icon: '🚱', en: 'Sewage outflow', te: 'మురుగు నీరు', sev: 4 },
  industrial: { icon: '🏭', en: 'Industrial effluent', te: 'పరిశ్రమల వ్యర్థ జలాలు', sev: 5 },
  dumping: { icon: '🗑️', en: 'Garbage dumping', te: 'చెత్త పారవేయడం', sev: 3 },
  foam: { icon: '🫧', en: 'Toxic foam', te: 'విషపు నురగ', sev: 5 },
  burning: { icon: '🔥', en: 'Waste burning', te: 'చెత్త కాల్చడం', sev: 3 },
  other: { icon: '⚠️', en: 'Other pollution', te: 'ఇతర కాలుష్యం', sev: 2 },
};

// Seed reports so the demo reaches the complaint threshold with ONE live report.
export const SEED = {
  krishna: [
    { category: 'industrial', d: 10, dx: 0.004, dy: -0.003, anon: true, desc: { en: 'Dark effluent flowing from a drain into the river.', te: 'కాలువ నుండి నల్లటి వ్యర్థ జలం నదిలోకి ప్రవహిస్తోంది.' } },
    { category: 'plastic', d: 7, dx: -0.006, dy: 0.002, anon: false, by: 'Ravi K.', desc: { en: 'Plastic bottles and covers piled on the bank.', te: 'ఒడ్డున ప్లాస్టిక్ సీసాలు, కవర్లు పోగుపడ్డాయి.' } },
    { category: 'sewage', d: 5, dx: 0.002, dy: 0.006, anon: true, desc: { en: 'Foul-smelling sewage outlet near the ghat.', te: 'ఘాట్ దగ్గర దుర్వాసన వచ్చే మురుగు నీటి కాలువ.' } },
    { category: 'industrial', d: 2, dx: -0.003, dy: -0.005, anon: false, by: 'Lakshmi P.', desc: { en: 'Oily layer on water, dead fish seen.', te: 'నీటిపై నూనె పొర, చనిపోయిన చేపలు కనిపించాయి.' } },
  ],
  godavari: [
    { category: 'dumping', d: 9, dx: 0.003, dy: 0.004, anon: false, by: 'Sai C.', desc: { en: 'Garbage dumped from a truck near the barrage.', te: 'బ్యారేజ్ దగ్గర లారీ నుండి చెత్త పారబోశారు.' } },
    { category: 'plastic', d: 6, dx: -0.004, dy: -0.002, anon: true, desc: { en: 'Festival plastic and idols left in the water.', te: 'పండుగ ప్లాస్టిక్, విగ్రహాలు నీటిలో వదిలేశారు.' } },
    { category: 'sewage', d: 4, dx: 0.005, dy: -0.004, anon: true, desc: { en: 'Untreated drain water entering the river.', te: 'శుద్ధి చేయని కాలువ నీరు నదిలో కలుస్తోంది.' } },
    { category: 'burning', d: 1, dx: -0.002, dy: 0.005, anon: false, by: 'Anjali M.', desc: { en: 'Waste being burnt on the river bank.', te: 'నది ఒడ్డున చెత్తను కాల్చుతున్నారు.' } },
  ],
  ganga: [
    { category: 'industrial', d: 11, dx: 0.004, dy: 0.002, anon: true, desc: { en: 'Blue-grey tannery water entering the Ganga.', te: 'తోళ్ళ పరిశ్రమ నీలి-బూడిద నీరు గంగలో కలుస్తోంది.' } },
    { category: 'industrial', d: 8, dx: -0.005, dy: 0.003, anon: true, desc: { en: 'Chromium-smelling discharge at night.', te: 'రాత్రి వేళ రసాయన వాసనతో వ్యర్థ జలం విడుదల.' } },
    { category: 'sewage', d: 5, dx: 0.002, dy: -0.006, anon: false, by: 'Amit S.', desc: { en: 'Open sewage nala flowing directly into the river.', te: 'తెరిచిన మురుగు కాలువ నేరుగా నదిలోకి.' } },
    { category: 'dumping', d: 3, dx: -0.003, dy: -0.002, anon: false, by: 'Pooja R.', desc: { en: 'Leather scraps dumped on the bank.', te: 'ఒడ్డున తోలు ముక్కలు పారవేశారు.' } },
  ],
  yamuna: [
    { category: 'foam', d: 12, dx: 0.003, dy: 0.003, anon: false, by: 'Neha G.', desc: { en: 'Thick white toxic foam covering the water.', te: 'నీటిని దట్టమైన తెల్లటి విషపు నురగ కప్పేసింది.' } },
    { category: 'sewage', d: 8, dx: -0.004, dy: 0.002, anon: true, desc: { en: 'Black sewage water from a major drain.', te: 'పెద్ద కాలువ నుండి నల్లటి మురుగు నీరు.' } },
    { category: 'foam', d: 4, dx: 0.005, dy: -0.003, anon: true, desc: { en: 'Foam reaching the ghat where people pray.', te: 'ప్రజలు పూజ చేసే ఘాట్ వరకు నురగ వచ్చింది.' } },
    { category: 'plastic', d: 2, dx: -0.002, dy: -0.004, anon: false, by: 'Arjun V.', desc: { en: 'Plastic bags trapped along the barrage.', te: 'బ్యారేజ్ వెంట ప్లాస్టిక్ సంచులు చిక్కుకున్నాయి.' } },
  ],
};

// Approximate carbon footprints (kg CO2e) for common Indian groceries.
// Sources: rounded averages from public life-cycle studies; label as estimates.
export const CARBON_ITEMS = [
  { id: 'rice', en: 'Rice (1 kg)', te: 'బియ్యం (1 కిలో)', price: 60, co2: 2.7, swap: { en: 'Millets (1 kg)', te: 'చిరుధాన్యాలు (1 కిలో)' }, swapCo2: 0.9 },
  { id: 'milk', en: 'Milk (1 L packet)', te: 'పాలు (1 లీ ప్యాకెట్)', price: 56, co2: 1.4, swap: { en: 'Local dairy milk in steel can', te: 'స్టీల్ డబ్బాలో స్థానిక పాలు' }, swapCo2: 1.2 },
  { id: 'chicken', en: 'Chicken (1 kg)', te: 'చికెన్ (1 కిలో)', price: 240, co2: 6.1, swap: { en: 'Dal / chickpeas (1 kg)', te: 'పప్పు / శనగలు (1 కిలో)' }, swapCo2: 0.9 },
  { id: 'mutton', en: 'Mutton (1 kg)', te: 'మటన్ (1 కిలో)', price: 800, co2: 24, swap: { en: 'Chicken or eggs', te: 'చికెన్ లేదా గుడ్లు' }, swapCo2: 6 },
  { id: 'water', en: 'Bottled water (1 L)', te: 'బాటిల్ నీళ్లు (1 లీ)', price: 20, co2: 0.25, swap: { en: 'Steel bottle refill', te: 'స్టీల్ బాటిల్ రీఫిల్' }, swapCo2: 0.01 },
  { id: 'cola', en: 'Soft drink (1.25 L)', te: 'కూల్ డ్రింక్ (1.25 లీ)', price: 65, co2: 0.6, swap: { en: 'Buttermilk (majjiga)', te: 'మజ్జిగ' }, swapCo2: 0.2 },
  { id: 'bag', en: 'Plastic carry bags (5)', te: 'ప్లాస్టిక్ సంచులు (5)', price: 10, co2: 0.2, swap: { en: 'Cloth bag', te: 'గుడ్డ సంచి' }, swapCo2: 0.0 },
  { id: 'chips', en: 'Chips packets (3)', te: 'చిప్స్ ప్యాకెట్లు (3)', price: 60, co2: 0.3, swap: { en: 'Roasted groundnuts (paper)', te: 'వేయించిన వేరుశెనగలు (కాగితంలో)' }, swapCo2: 0.1 },
  { id: 'veg', en: 'Vegetables (2 kg)', te: 'కూరగాయలు (2 కిలోలు)', price: 120, co2: 0.8, swap: { en: 'Same, from local rythu bazaar', te: 'అదే, స్థానిక రైతు బజార్ నుండి' }, swapCo2: 0.5 },
  { id: 'paneer', en: 'Paneer (200 g)', te: 'పనీర్ (200 గ్రా)', price: 90, co2: 1.8, swap: { en: 'Tofu / soya chunks', te: 'టోఫు / సోయా ముక్కలు' }, swapCo2: 0.4 },
];

export const SAMPLE_BILL = ['rice', 'chicken', 'water', 'cola', 'bag', 'chips', 'veg'];

export const LEADERBOARD_SEED = [
  { name: 'Ravi K.', pts: 420, city: 'Vijayawada' },
  { name: 'Lakshmi P.', pts: 360, city: 'Mylavaram' },
  { name: 'Sai C.', pts: 310, city: 'Rajahmundry' },
  { name: 'Neha G.', pts: 280, city: 'Delhi' },
  { name: 'Amit S.', pts: 190, city: 'Kanpur' },
];

export const BADGES = {
  first: { icon: '🌱', en: 'First Drop', te: 'మొదటి బొట్టు', desc: { en: 'Made your first report', te: 'మొదటి రిపోర్ట్ చేశారు' } },
  guardian: { icon: '🛡️', en: 'River Guardian', te: 'నది సంరక్షకుడు', desc: { en: '3 reports filed', te: '3 రిపోర్టులు' } },
  witness: { icon: '🕶️', en: 'Silent Witness', te: 'మౌన సాక్షి', desc: { en: 'Filed an anonymous report', te: 'అజ్ఞాత రిపోర్ట్ చేశారు' } },
  voice: { icon: '🎙️', en: 'Voice of the Village', te: 'గ్రామ గొంతు', desc: { en: 'Reported by speaking', te: 'మాట్లాడి రిపోర్ట్ చేశారు' } },
  lawyer: { icon: '⚖️', en: "Nature's Lawyer", te: 'ప్రకృతి న్యాయవాది', desc: { en: 'Your report triggered a complaint', te: 'మీ రిపోర్ట్‌తో ఫిర్యాదు దాఖలైంది' } },
  green: { icon: '🛍️', en: 'Green Shopper', te: 'పచ్చని కొనుగోలుదారు', desc: { en: 'Chose a greener swap', te: 'పచ్చని ప్రత్యామ్నాయం ఎంచుకున్నారు' } },
  poet: { icon: '📔', en: "Diary Keeper", te: 'డైరీ సంరక్షకుడు', desc: { en: "Shared the river's diary", te: 'నది డైరీని పంచుకున్నారు' } },
};
