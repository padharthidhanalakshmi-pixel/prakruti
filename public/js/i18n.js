// UI text in English and Telugu.
export const T = {
  en: {
    brand: 'Prakruti',
    brandSub: 'When Nature Speaks',
    nav_home: 'Home', nav_talk: 'Talk', nav_report: 'Report', nav_action: 'Action',
    nav_future: 'Future', nav_diary: 'Diary', nav_carbon: 'Carbon', nav_guardians: 'Guardians',
    mode_live: 'AI Live', mode_demo: 'Demo Mode',
    hero_kicker: 'SustainTech Sprint 2K26 · AI for Sustainability',
    hero_title_1: 'Nature gets a voice.',
    hero_title_2: 'And a lawyer.',
    hero_sub: 'In 2017, New Zealand gave the Whanganui River the legal rights of a person, and an Indian High Court called the Ganga and Yamuna "living entities". But a river still cannot speak or file a complaint. Prakruti lets it do both.',
    hero_cta: 'Talk to a river',
    hero_cta2: 'See how it works',
    choose_river: 'Choose a river',
    loop_title: 'The Prakruti loop',
    loop_1: 'Nature speaks', loop_1d: 'Rivers talk in Telugu and English, using real water data.',
    loop_2: 'People act', loop_2d: 'Citizens report pollution with a photo or just their voice.',
    loop_3: 'Evidence builds', loop_3d: 'Every report is locked in a tamper-proof chain.',
    loop_4: 'Nature takes action', loop_4d: 'At 5 reports, the river files its own complaint.',
    loop_5: 'The future changes', loop_5d: 'See the river in 2040, with or without us.',
    stat_reports: 'Citizen reports', stat_complaints: 'Complaints filed', stat_rivers: 'Rivers with a voice', stat_points: 'Your green points',
    health_title: 'River Health', health_score: 'Health score',
    mood_happy: 'Healthy', mood_stressed: 'Stressed', mood_sick: 'Sick',
    m_do: 'Dissolved oxygen', m_bod: 'BOD', m_ph: 'pH', m_fc: 'Fecal coliform',
    m_do_ok: 'healthy ≥ 6', m_bod_ok: 'healthy ≤ 3', m_ph_ok: '6.5 – 8.5', m_fc_ok: 'safe < 2,500',
    sample_note: 'Sample values for demo. Connect CPCB data in data.js.',
    station: 'Station', reports_near: 'reports near',
    chat_placeholder: 'Ask the river anything…',
    chat_send: 'Send',
    q1: 'How are you today?', q2: 'Who is polluting you?', q3: 'What can I do for you?', q4: 'Tell me your story',
    listening: 'Listening…', speak_on: 'Voice on', speak_off: 'Voice off',
    report_title: 'Report & Protect',
    report_sub: 'Saw pollution? Take a photo. The river will remember it, and enough reports make it file a complaint.',
    upload_photo: 'Upload or take a photo',
    ai_checking: 'AI is checking the photo…',
    category: 'What did you see?',
    description: 'Describe it (optional)',
    location: 'Location',
    loc_hint: 'Click the map to set the exact spot',
    use_my_loc: 'Use my location',
    anon: 'Silent Witness mode',
    anon_d: 'Your name is never stored. Nobody can trace or delete this report.',
    your_name: 'Your name',
    submit_report: 'Submit report',
    voice_title: 'Village Voice Mode',
    voice_sub: 'No reading or typing. Tap and speak in Telugu.',
    voice_tap: 'Tap & speak',
    progress: '{n} of {t} reports at {place}. At {t}, {river} files a complaint.',
    progress_done: '{river} has filed a complaint for {place}.',
    report_saved: 'Report saved to the evidence chain',
    action_title: 'Nature Takes Action',
    action_sub: 'Complaints written and filed by the rivers themselves, backed by citizen evidence.',
    no_complaints: 'No complaints yet. When a spot gets 5 reports, the river files one automatically.',
    view_letter: 'View complaint',
    ledger_title: 'Evidence Ledger',
    ledger_sub: 'Each report stores the fingerprint (SHA-256 hash) of the one before it. Change one report and the whole chain breaks.',
    verify: 'Verify chain', tamper: 'Try to tamper', restore: 'Restore',
    chain_ok: 'Chain verified. All {n} reports are untouched.',
    chain_bad: 'Tampering detected at report #{i}. The evidence cannot be silently changed.',
    download_pdf: 'Download PDF', close: 'Close',
    future_title: 'Future Mirror',
    future_sub: 'Drag through time and see what happens to {river}.',
    future_bad: 'If nothing changes', future_good: 'If people act',
    year: 'Year',
    diary_title: "Nature's Diary",
    diary_sub: 'Every day, the river writes how it feels.',
    diary_write: "Write today's page",
    diary_share: 'Share', copied: 'Copied!',
    carbon_title: 'Carbon Receipt',
    carbon_sub: 'Every bill has a second bill: the one the planet pays.',
    scan_bill: 'Scan a bill',
    sample_bill: 'Try a sample bill',
    add_item: 'Or add items',
    your_bill: 'Your bill', planet_bill: 'Your planet bill',
    swap: 'Greener swap', apply_swap: 'Swap', swapped: 'Swapped',
    saved_co2: 'You saved {kg} kg CO₂',
    estimates: 'Approximate estimates for awareness.',
    clear: 'Clear',
    guardians_title: 'Green Guardians',
    guardians_sub: 'Every report and green choice earns points.',
    your_points: 'Your points', badges: 'Badges', leaderboard: 'Leaderboard', you: 'You',
    tg_sent: '📱 {river} sent a Telegram alert to guardians nearby',
    tg_local: '📱 Alert shown here. Add a Telegram bot in .env to send it to phones.',
    msg_from: 'Message from {river}',
    new_complaint: '⚖️ {river} just filed a complaint!',
    points_plus: '+{p} green points',
    not_pollution: 'The AI did not find pollution in this photo. You can still submit it.',
    no_voice: 'Voice input needs Chrome or Edge.',
    no_te_voice: 'No Telugu voice on this device. Text is shown instead. (Android Chrome has one.)',
    live_btn: 'Live',
    nav_council: 'Council',
    council_title: 'River Council',
    council_sub: 'Two sister rivers talk to each other, using real, sourced facts.',
    council_empty: 'Pick two rivers and a topic, then press Start.',
    topic_how: 'How are you?', topic_clean: 'Who is cleaning you?', topic_fear: 'What do you fear?', topic_people: 'Message to the people',
    start_talk: 'Start conversation', stop: 'Stop', source: 'Source',
    present: 'Present',
    stage_hint: 'Hold SPACE or the mic to talk · ← → river · T language · F fullscreen · C council · Esc exit',
    stage_prompt: 'Ask me anything. Hold SPACE and speak.',
    conv_mode: 'Conversation mode',
    scan_report: 'Scan to report',
    to_complaint: 'reports to complaint',
    live_title: 'Report from your phone',
    live_sub: 'Scan this code. Reports from every phone appear here instantly, and the river reacts live.',
    live_room: 'Live room',
    live_new_room: 'New room (fresh demo)',
    live_local_warn: 'This is a localhost address, so phones cannot open it. Deploy to Vercel (or use your laptop Wi-Fi IP address) to share it.',
    remote_report: '📸 New report from another phone: {cat} near {place} ({river})',
    reset_demo: 'Reset demo data',
    footer: 'Built for SustainTech Sprint 2K26 · ACM LBRCE · SDGs 6, 10, 11, 12, 13, 16',
  },
  te: {
    brand: 'ప్రకృతి',
    brandSub: 'ప్రకృతి మాట్లాడినప్పుడు',
    nav_home: 'హోమ్', nav_talk: 'మాట్లాడు', nav_report: 'రిపోర్ట్', nav_action: 'చర్య',
    nav_future: 'భవిష్యత్తు', nav_diary: 'డైరీ', nav_carbon: 'కార్బన్', nav_guardians: 'సంరక్షకులు',
    mode_live: 'AI లైవ్', mode_demo: 'డెమో మోడ్',
    hero_kicker: 'సస్టెయిన్‌టెక్ స్ప్రింట్ 2K26 · AI for Sustainability',
    hero_title_1: 'ప్రకృతికి ఒక గొంతు.',
    hero_title_2: 'ఒక న్యాయవాది కూడా.',
    hero_sub: '2017లో న్యూజిలాండ్ వాంగనూయి నదికి ఒక వ్యక్తికి ఉండే చట్టపరమైన హక్కులు ఇచ్చింది. అదే ఏడాది ఒక భారత హైకోర్టు గంగ, యమునలను "జీవించే సంస్థలు"గా ప్రకటించింది. కానీ నది ఇప్పటికీ మాట్లాడలేదు, ఫిర్యాదు చేయలేదు. ప్రకృతి ఆ రెండూ చేయిస్తుంది.',
    hero_cta: 'నదితో మాట్లాడండి',
    hero_cta2: 'ఇది ఎలా పనిచేస్తుంది',
    choose_river: 'ఒక నదిని ఎంచుకోండి',
    loop_title: 'ప్రకృతి చక్రం',
    loop_1: 'ప్రకృతి మాట్లాడుతుంది', loop_1d: 'నిజమైన నీటి డేటాతో నదులు తెలుగు, ఇంగ్లీష్‌లో మాట్లాడతాయి.',
    loop_2: 'ప్రజలు ముందుకొస్తారు', loop_2d: 'ఫోటోతో లేదా గొంతుతో కాలుష్యాన్ని రిపోర్ట్ చేస్తారు.',
    loop_3: 'సాక్ష్యం పెరుగుతుంది', loop_3d: 'ప్రతి రిపోర్ట్ మార్చలేని చైన్‌లో భద్రమవుతుంది.',
    loop_4: 'ప్రకృతి చర్య తీసుకుంటుంది', loop_4d: '5 రిపోర్టులు రాగానే నది స్వయంగా ఫిర్యాదు చేస్తుంది.',
    loop_5: 'భవిష్యత్తు మారుతుంది', loop_5d: '2040లో నది ఎలా ఉంటుందో చూడండి.',
    stat_reports: 'పౌరుల రిపోర్టులు', stat_complaints: 'దాఖలైన ఫిర్యాదులు', stat_rivers: 'గొంతు పొందిన నదులు', stat_points: 'మీ గ్రీన్ పాయింట్లు',
    health_title: 'నది ఆరోగ్యం', health_score: 'ఆరోగ్య స్కోరు',
    mood_happy: 'ఆరోగ్యంగా', mood_stressed: 'ఒత్తిడిలో', mood_sick: 'అనారోగ్యంగా',
    m_do: 'కరిగిన ఆక్సిజన్', m_bod: 'BOD', m_ph: 'pH', m_fc: 'మల కోలిఫామ్',
    m_do_ok: 'మంచిది ≥ 6', m_bod_ok: 'మంచిది ≤ 3', m_ph_ok: '6.5 – 8.5', m_fc_ok: 'సురక్షితం < 2,500',
    sample_note: 'డెమో కోసం నమూనా విలువలు. data.jsలో CPCB డేటా కలపండి.',
    station: 'కేంద్రం', reports_near: 'రిపోర్టులు',
    chat_placeholder: 'నదిని ఏదైనా అడగండి…',
    chat_send: 'పంపు',
    q1: 'ఈరోజు నువ్వు ఎలా ఉన్నావు?', q2: 'నిన్ను ఎవరు కలుషితం చేస్తున్నారు?', q3: 'నీ కోసం నేను ఏమి చేయగలను?', q4: 'నీ కథ చెప్పు',
    listening: 'వింటున్నాను…', speak_on: 'గొంతు ఆన్', speak_off: 'గొంతు ఆఫ్',
    report_title: 'రిపోర్ట్ చేసి కాపాడండి',
    report_sub: 'కాలుష్యం కనిపించిందా? ఫోటో తీయండి. నది దాన్ని గుర్తుంచుకుంటుంది, తగినన్ని రిపోర్టులు వస్తే ఫిర్యాదు చేస్తుంది.',
    upload_photo: 'ఫోటో అప్‌లోడ్ చేయండి లేదా తీయండి',
    ai_checking: 'AI ఫోటోను పరిశీలిస్తోంది…',
    category: 'మీరు ఏమి చూశారు?',
    description: 'వివరించండి (ఐచ్ఛికం)',
    location: 'ప్రదేశం',
    loc_hint: 'ఖచ్చితమైన చోటు కోసం మ్యాప్‌పై నొక్కండి',
    use_my_loc: 'నా లొకేషన్ వాడు',
    anon: 'మౌన సాక్షి మోడ్',
    anon_d: 'మీ పేరు ఎక్కడా సేవ్ కాదు. ఈ రిపోర్ట్‌ను ఎవరూ గుర్తించలేరు, తొలగించలేరు.',
    your_name: 'మీ పేరు',
    submit_report: 'రిపోర్ట్ సమర్పించండి',
    voice_title: 'గ్రామ గొంతు మోడ్',
    voice_sub: 'చదవడం, టైప్ చేయడం అవసరం లేదు. నొక్కి తెలుగులో మాట్లాడండి.',
    voice_tap: 'నొక్కి మాట్లాడండి',
    progress: '{place} వద్ద {t} లో {n} రిపోర్టులు. {t} అయితే {river} ఫిర్యాదు చేస్తుంది.',
    progress_done: '{place} కోసం {river} ఫిర్యాదు దాఖలు చేసింది.',
    report_saved: 'రిపోర్ట్ సాక్ష్యాల చైన్‌లో భద్రమైంది',
    action_title: 'ప్రకృతి చర్య తీసుకుంటుంది',
    action_sub: 'పౌరుల సాక్ష్యాలతో నదులే స్వయంగా రాసి దాఖలు చేసిన ఫిర్యాదులు.',
    no_complaints: 'ఇంకా ఫిర్యాదులు లేవు. ఒక చోట 5 రిపోర్టులు రాగానే నది ఆటోమేటిక్‌గా ఫిర్యాదు చేస్తుంది.',
    view_letter: 'ఫిర్యాదు చూడండి',
    ledger_title: 'సాక్ష్యాల లెడ్జర్',
    ledger_sub: 'ప్రతి రిపోర్ట్ దాని ముందు రిపోర్ట్ వేలిముద్ర (SHA-256 హాష్)ను దాచుకుంటుంది. ఒక్కటి మార్చినా చైన్ మొత్తం విరిగిపోతుంది.',
    verify: 'చైన్ ధృవీకరించు', tamper: 'మార్చి చూడండి', restore: 'పునరుద్ధరించు',
    chain_ok: 'చైన్ సరిగ్గా ఉంది. మొత్తం {n} రిపోర్టులు మారలేదు.',
    chain_bad: 'రిపోర్ట్ #{i} వద్ద మార్పు కనిపెట్టబడింది. సాక్ష్యాన్ని రహస్యంగా మార్చలేరు.',
    download_pdf: 'PDF డౌన్‌లోడ్', close: 'మూసివేయి',
    future_title: 'భవిష్యత్ అద్దం',
    future_sub: 'కాలంలో ముందుకు లాగి {river}కి ఏమవుతుందో చూడండి.',
    future_bad: 'ఏమీ మారకపోతే', future_good: 'ప్రజలు ముందుకొస్తే',
    year: 'సంవత్సరం',
    diary_title: 'ప్రకృతి డైరీ',
    diary_sub: 'ప్రతిరోజూ నది తన మనసులో మాట రాస్తుంది.',
    diary_write: 'ఈరోజు పేజీ రాయి',
    diary_share: 'పంచుకోండి', copied: 'కాపీ అయింది!',
    carbon_title: 'కార్బన్ రసీదు',
    carbon_sub: 'ప్రతి బిల్లుకు ఇంకో బిల్లు ఉంటుంది: భూమి కట్టే బిల్లు.',
    scan_bill: 'బిల్లు స్కాన్ చేయండి',
    sample_bill: 'నమూనా బిల్లు చూడండి',
    add_item: 'లేదా వస్తువులు జోడించండి',
    your_bill: 'మీ బిల్లు', planet_bill: 'మీ భూమి బిల్లు',
    swap: 'పచ్చని ప్రత్యామ్నాయం', apply_swap: 'మార్చు', swapped: 'మార్చారు',
    saved_co2: 'మీరు {kg} కిలోల CO₂ ఆదా చేశారు',
    estimates: 'అవగాహన కోసం సుమారు అంచనాలు.',
    clear: 'తుడిచివేయి',
    guardians_title: 'గ్రీన్ సంరక్షకులు',
    guardians_sub: 'ప్రతి రిపోర్ట్, ప్రతి పచ్చని ఎంపికకు పాయింట్లు.',
    your_points: 'మీ పాయింట్లు', badges: 'బ్యాడ్జీలు', leaderboard: 'లీడర్‌బోర్డ్', you: 'మీరు',
    tg_sent: '📱 దగ్గర్లోని సంరక్షకులకు {river} టెలిగ్రామ్ సందేశం పంపింది',
    tg_local: '📱 సందేశం ఇక్కడ చూపబడింది. ఫోన్‌లకు పంపడానికి .envలో టెలిగ్రామ్ బాట్ జోడించండి.',
    msg_from: '{river} నుండి సందేశం',
    new_complaint: '⚖️ {river} ఇప్పుడే ఫిర్యాదు దాఖలు చేసింది!',
    points_plus: '+{p} గ్రీన్ పాయింట్లు',
    not_pollution: 'ఈ ఫోటోలో AIకి కాలుష్యం కనిపించలేదు. అయినా మీరు సమర్పించవచ్చు.',
    no_voice: 'గొంతు ఇన్‌పుట్ కోసం Chrome లేదా Edge వాడండి.',
    no_te_voice: 'ఈ పరికరంలో తెలుగు గొంతు లేదు. టెక్స్ట్ చూపిస్తున్నాం. (Android Chromeలో ఉంటుంది.)',
    live_btn: 'లైవ్',
    nav_council: 'నదుల సభ',
    council_title: 'నదుల సభ',
    council_sub: 'రెండు అక్కాచెల్లెళ్ల నదులు నిజమైన, ఆధారాలున్న వాస్తవాలతో మాట్లాడుకుంటాయి.',
    council_empty: 'రెండు నదులను, ఒక అంశాన్ని ఎంచుకుని, మొదలుపెట్టు నొక్కండి.',
    topic_how: 'ఎలా ఉన్నారు?', topic_clean: 'మిమ్మల్ని ఎవరు శుభ్రం చేస్తున్నారు?', topic_fear: 'మీకు దేని భయం?', topic_people: 'ప్రజలకు సందేశం',
    start_talk: 'సంభాషణ మొదలుపెట్టు', stop: 'ఆపు', source: 'మూలం',
    present: 'ప్రదర్శన',
    stage_hint: 'మాట్లాడటానికి SPACE లేదా మైక్ నొక్కి పట్టుకోండి · ← → నది · T భాష · F ఫుల్ స్క్రీన్ · C సభ · Esc బయటకు',
    stage_prompt: 'నన్ను ఏదైనా అడగండి. SPACE నొక్కి పట్టుకుని మాట్లాడండి.',
    conv_mode: 'సంభాషణ మోడ్',
    scan_report: 'స్కాన్ చేసి రిపోర్ట్ చేయండి',
    to_complaint: 'రిపోర్టులు → ఫిర్యాదు',
    live_title: 'మీ ఫోన్ నుండి రిపోర్ట్ చేయండి',
    live_sub: 'ఈ కోడ్ స్కాన్ చేయండి. ప్రతి ఫోన్ నుండి వచ్చే రిపోర్టులు వెంటనే ఇక్కడ కనిపిస్తాయి, నది లైవ్‌గా స్పందిస్తుంది.',
    live_room: 'లైవ్ రూమ్',
    live_new_room: 'కొత్త రూమ్ (కొత్త డెమో)',
    live_local_warn: 'ఇది localhost చిరునామా, ఫోన్లు దీన్ని తెరవలేవు. షేర్ చేయడానికి Vercelలో డిప్లాయ్ చేయండి (లేదా ల్యాప్‌టాప్ Wi-Fi IP వాడండి).',
    remote_report: '📸 వేరే ఫోన్ నుండి కొత్త రిపోర్ట్: {place} దగ్గర {cat} ({river})',
    reset_demo: 'డెమో డేటా రీసెట్',
    footer: 'సస్టెయిన్‌టెక్ స్ప్రింట్ 2K26 కోసం · ACM LBRCE · SDGs 6, 10, 11, 12, 13, 16',
  },
};

export function fmt(str, vars = {}) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

// ── Offline replies so the demo never fails without internet / API key ──
export function fallbackReply(river, lang, text, health, reports) {
  const q = text.toLowerCase();
  const n = river.name[lang];
  const last = reports[reports.length - 1];
  const has = (...w) => w.some((x) => q.includes(x));
  const moodLine = {
    en: {
      happy: `I feel fresh today. My oxygen is ${health.do} milligrams per litre and the fish are dancing near the banks.`,
      stressed: `I am tired today. My oxygen is only ${health.do} milligrams per litre, and the fish near the banks are struggling to breathe.`,
      sick: `I am very sick. My oxygen has fallen to ${health.do} milligrams per litre. Fish cannot live in me here anymore.`,
    },
    te: {
      happy: `ఈరోజు నేను తాజాగా ఉన్నాను. నాలో ఆక్సిజన్ లీటరుకు ${health.do} మిల్లీగ్రాములు ఉంది, ఒడ్డున చేపలు ఆడుకుంటున్నాయి.`,
      stressed: `ఈరోజు నేను అలసిపోయాను. నాలో ఆక్సిజన్ లీటరుకు ${health.do} మిల్లీగ్రాములు మాత్రమే. ఒడ్డున చేపలు ఊపిరి కోసం పోరాడుతున్నాయి.`,
      sick: `నేను చాలా అనారోగ్యంగా ఉన్నాను. నా ఆక్సిజన్ లీటరుకు ${health.do} మిల్లీగ్రాములకు పడిపోయింది. ఇక్కడ చేపలు బతకలేకపోతున్నాయి.`,
    },
  };

  if (lang === 'te') {
    if (has('ఎలా', 'how', 'ఆరోగ్య', 'బాగున్నావా'))
      return `నమస్కారం, నేను ${n}. ${moodLine.te[health.mood]} ${reports.length} మంది నా కోసం గొంతెత్తారు. మీరు కూడా నా గొంతు అవుతారా?`;
    if (has('ఎవరు', 'కాలుష్య', 'who', 'pollut'))
      return `నా బాధకు కారణం ఒక్కరు కాదు. ${last ? `మొన్న ${last.place} దగ్గర ${last.catLabel} కనిపించింది. ` : ''}పరిశ్రమల వ్యర్థాలు, మురుగు నీరు, ప్లాస్టిక్ నాలోకి వస్తున్నాయి. మీరు చూసిన ప్రతిసారీ రిపోర్ట్ చేయండి. ఐదు రిపోర్టులు వస్తే, నేనే ఫిర్యాదు చేస్తాను.`;
    if (has('ఏమి చేయ', 'సహాయ', 'help', 'what can'))
      return `చిన్న పనులు చాలు. ప్లాస్టిక్ సంచికి బదులు గుడ్డ సంచి తీసుకెళ్లండి. నా ఒడ్డున చెత్త కనిపిస్తే ఫోటో తీసి రిపోర్ట్ చేయండి. మీ ఒక్క రిపోర్ట్ నా ఫిర్యాదుకు బలం అవుతుంది.`;
    if (has('కథ', 'story', 'ఎక్కడ'))
      return `నేను ${n}. ${river.places} గుండా ${river.length} కిలోమీటర్లు ప్రయాణిస్తాను. ${river.people[lang]} నా నీళ్లతో బతుకుతున్నారు. రైతుల పొలాలు, పిల్లల ఆటలు, పండుగలు అన్నీ నాతోనే. నన్ను మర్చిపోకండి.`;
    if (has('భవిష్య', 'future', '2040'))
      return `ఏమీ మారకపోతే, 2040లో పిల్లలు నాలో ఈత కొట్టలేరు. కానీ మీరు ముందుకొస్తే, నేను మళ్లీ స్వచ్ఛంగా ప్రవహిస్తాను. భవిష్యత్ అద్దంలో చూడండి.`;
    if (has('ధన్యవాద', 'thank', 'థాంక్'))
      return `మీకే నా ధన్యవాదాలు. నా కోసం ఆలోచించేవారు ఉన్నంతకాలం నేను ఆశ వదలను.`;
    return `నేను ${n}, మీ మాట విన్నాను. ${moodLine.te[health.mood]} నా గురించి ఇంకా ఏమైనా అడగండి, లేదా కాలుష్యం కనిపిస్తే రిపోర్ట్ చేయండి.`;
  }

  if (has('how are', 'how r', 'feel', 'health', 'today'))
    return `Hello, I am ${n}. ${moodLine.en[health.mood]} ${reports.length} people have raised their voice for me. Will you be one of them?`;
  if (has('who', 'pollut', 'dirty', 'why'))
    return `It is not one person who hurts me. ${last ? `Just recently someone reported ${last.catLabel.toLowerCase()} near ${last.place}. ` : ''}Factory waste, sewage and plastic keep flowing into me. Report it every time you see it. When five people report the same place, I file a complaint myself.`;
  if (has('what can', 'help', 'do for', 'save'))
    return `Small things are enough. Carry a cloth bag instead of plastic. If you see waste on my banks, take a photo and report it in Prakruti. Your one report gives my complaint its strength.`;
  if (has('story', 'who are you', 'about you', 'where'))
    return `I am ${n}. I travel ${river.length} kilometres through ${river.places}. ${river.people.en} live because of my water. Farmers, fishermen, festivals and children's laughter all flow with me. Please don't forget me.`;
  if (has('future', '2040', 'tomorrow'))
    return `If nothing changes, by 2040 children will not swim in me anymore. But if people act, I can flow clean again. Look into the Future Mirror and choose which future we get.`;
  if (has('thank', 'love'))
    return `Thank you. As long as people like you think about me, I will not give up hope.`;
  return `I am ${n}, and I heard you. ${moodLine.en[health.mood]} Ask me anything about my life, or report pollution if you see it.`;
}

export function fallbackDiary(river, lang, health, reports, date) {
  const n = river.name[lang];
  const last = reports[reports.length - 1];
  if (lang === 'te') {
    return `ప్రియమైన డైరీ, ${date}.

ఈ ఉదయం సూర్యుడు నాపై మెరిశాడు, కానీ నా లోపల అంత వెలుగు లేదు. నా ఆరోగ్య స్కోరు ${health.score}. నాలో ఆక్సిజన్ లీటరుకు ${health.do} మిల్లీగ్రాములు మాత్రమే.
${last ? `${last.place} దగ్గర మళ్లీ ${last.catLabel} వచ్చింది. ` : ''}ఈ వారం ${reports.length} మంది నా బాధను ఫోటోలు తీసి ప్రపంచానికి చెప్పారు.
మొదటిసారి నేను ఒంటరిగా లేనని అనిపించింది. నా గొంతు మీ గొంతుల్లో వినిపిస్తోంది.
రేపు ఇంకొంచెం స్వచ్ఛంగా ప్రవహించాలని ఆశిస్తున్నాను.

— ${n}`;
  }
  return `Dear diary, ${date}.

The sun touched my surface this morning, but inside I did not feel bright. My health score is ${health.score}, and my oxygen is only ${health.do} milligrams per litre.
${last ? `Near ${last.place}, ${last.catLabel.toLowerCase()} came into me again. ` : ''}This week, ${reports.length} people took photos of my pain and told the world.
For the first time in years, I did not feel alone. My voice is finally being heard through theirs.
Tomorrow, I hope to flow a little cleaner.

— ${n}`;
}

// Voice report: guess category from spoken words (Telugu + English)
export function categoryFromSpeech(text) {
  const q = text.toLowerCase();
  const map = [
    ['foam', ['నురగ', 'foam']],
    ['industrial', ['ఫ్యాక్టరీ', 'పరిశ్రమ', 'కంపెనీ', 'రసాయన', 'factory', 'chemical', 'industry', 'company']],
    ['sewage', ['మురుగు', 'డ్రైనేజ్', 'కాలువ', 'sewage', 'drain', 'gutter']],
    ['plastic', ['ప్లాస్టిక్', 'కవర్', 'సీసా', 'plastic', 'bottle', 'cover']],
    ['burning', ['కాల్చ', 'పొగ', 'మంట', 'burn', 'smoke', 'fire']],
    ['dumping', ['చెత్త', 'garbage', 'waste', 'dump', 'trash']],
  ];
  for (const [cat, words] of map) if (words.some((w) => q.includes(w))) return cat;
  return 'other';
}
