// Hand-drawn SVG art: the river's face and the Future Mirror scene.

let uid = 0;

export function riverAvatar(mood, c1, c2, size = 220) {
  const id = `av${uid++}`;
  const sick = mood === 'sick', stressed = mood === 'stressed';
  const tint = sick ? 0.55 : stressed ? 0.25 : 0;
  const eyes = {
    happy: `<path d="M68 112 Q80 98 92 112" class="eye-l"/><path d="M108 112 Q120 98 132 112" class="eye-r"/>`,
    stressed: `<ellipse cx="80" cy="110" rx="8" ry="10" fill="#0b1324"/><ellipse cx="120" cy="110" rx="8" ry="10" fill="#0b1324"/>
               <circle cx="83" cy="106" r="3" fill="#fff"/><circle cx="123" cy="106" r="3" fill="#fff"/>
               <path d="M66 94 L92 98" class="brow"/><path d="M134 94 L108 98" class="brow"/>`,
    sick: `<path d="M68 112 Q80 118 92 112" class="eye-l"/><path d="M108 112 Q120 118 132 112" class="eye-r"/>
           <path d="M66 100 L92 94" class="brow"/><path d="M134 100 L108 94" class="brow"/>`,
  }[mood];
  const mouth = {
    happy: `<path d="M74 140 Q100 168 126 140" fill="#0b1324"/><path d="M84 150 Q100 162 116 150" fill="#fb7185" opacity=".8"/>`,
    stressed: `<path d="M80 152 Q100 144 120 152" class="mouth"/>`,
    sick: `<path d="M80 160 Q100 140 120 160" class="mouth"/>`,
  }[mood];
  const extra = {
    happy: `<ellipse cx="62" cy="132" rx="10" ry="6" fill="#fb7185" opacity=".45"/><ellipse cx="138" cy="132" rx="10" ry="6" fill="#fb7185" opacity=".45"/>
            <circle cx="150" cy="60" r="4" fill="#fff" opacity=".8" class="sparkle"/><circle cx="160" cy="76" r="2.5" fill="#fff" opacity=".7" class="sparkle s2"/>`,
    stressed: `<path d="M146 78 q6 10 0 14 q-6 -4 0 -14z" fill="#bfe8ff" class="sweat"/>`,
    sick: `<path d="M86 124 q5 10 0 14 q-5 -4 0 -14z" fill="#bfe8ff" class="tear"/><path d="M126 124 q5 10 0 14 q-5 -4 0 -14z" fill="#bfe8ff" class="tear t2"/>`,
  }[mood];

  return `<svg class="avatar mood-${mood}" viewBox="0 0 200 215" width="${size}" height="${size * 1.075}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/>
      </linearGradient>
      <clipPath id="${id}c"><path d="M100 8 C100 8 26 92 26 136 A74 74 0 0 0 174 136 C174 92 100 8 100 8Z"/></clipPath>
      <radialGradient id="${id}s" cx=".35" cy=".3" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="avatar-body">
      <path d="M100 8 C100 8 26 92 26 136 A74 74 0 0 0 174 136 C174 92 100 8 100 8Z" fill="url(#${id}g)"/>
      <g clip-path="url(#${id}c)">
        <path class="wave w1" d="M-100 170 Q-75 160 -50 170 T0 170 T50 170 T100 170 T150 170 T200 170 T250 170 T300 170 V230 H-100Z" fill="#fff" opacity=".12"/>
        <path class="wave w2" d="M-100 182 Q-75 172 -50 182 T0 182 T50 182 T100 182 T150 182 T200 182 T250 182 T300 182 V230 H-100Z" fill="#fff" opacity=".1"/>
        <rect x="0" y="0" width="200" height="215" fill="#5b4a2f" opacity="${tint}"/>
      </g>
      <path d="M100 8 C100 8 26 92 26 136 A74 74 0 0 0 174 136 C174 92 100 8 100 8Z" fill="url(#${id}s)"/>
      <g class="face">${eyes}<g class="mouth-g">${mouth}</g>${extra}</g>
    </g>
  </svg>`;
}

// ── Future Mirror ──
export function futureSceneSVG() {
  const trees = [60, 130, 210, 300, 520, 600, 680, 750]
    .map((x, i) => `<g class="tree" data-i="${i}" transform="translate(${x} ${238 - (i % 3) * 6})">
      <rect x="-3" y="0" width="6" height="22" fill="#5b3a1e"/>
      <circle cx="0" cy="-6" r="${16 + (i % 3) * 4}" class="leaf"/>
      <circle cx="-10" cy="2" r="${10 + (i % 2) * 3}" class="leaf"/><circle cx="10" cy="2" r="${10 + ((i + 1) % 2) * 3}" class="leaf"/>
    </g>`).join('');
  const fish = [[150, 350], [260, 380], [420, 340], [560, 372], [680, 350], [330, 400]]
    .map(([x, y], i) => `<g class="fish" data-i="${i}" transform="translate(${x} ${y})"><g class="swim">
      <path d="M0 0 q14 -10 28 0 q-14 10 -28 0z" fill="#fbbf24"/><path d="M28 0 l10 -7 v14z" fill="#f59e0b"/><circle cx="7" cy="-1" r="1.6" fill="#0b1324"/>
    </g></g>`).join('');
  const trash = [[110, 320], [200, 395], [300, 330], [380, 385], [470, 315], [540, 400], [610, 335], [700, 390], [760, 330], [250, 355], [440, 365], [650, 360]]
    .map(([x, y], i) => i % 3 === 0
      ? `<g class="trash" data-i="${i}" transform="translate(${x} ${y}) rotate(${i * 37})"><rect x="-4" y="-10" width="8" height="18" rx="2" fill="#93c5fd" opacity=".85"/><rect x="-2" y="-13" width="4" height="4" fill="#ef4444"/></g>`
      : i % 3 === 1
        ? `<g class="trash" data-i="${i}" transform="translate(${x} ${y})"><path d="M-9 -6 q9 -6 18 0 l-3 12 h-12z" fill="#f1f5f9" opacity=".75"/></g>`
        : `<g class="trash" data-i="${i}" transform="translate(${x} ${y}) rotate(${i * 21})"><rect x="-7" y="-5" width="14" height="10" rx="1" fill="#f97316" opacity=".8"/></g>`).join('');
  const foam = [[90, 300], [180, 308], [290, 298], [400, 306], [510, 299], [620, 307], [720, 300]]
    .map(([x, y], i) => `<g class="foam" data-i="${i}"><ellipse cx="${x}" cy="${y}" rx="38" ry="12" fill="#f8fafc"/><ellipse cx="${x + 20}" cy="${y - 7}" rx="22" ry="10" fill="#fff"/><ellipse cx="${x - 18}" cy="${y - 5}" rx="16" ry="8" fill="#e2e8f0"/></g>`).join('');

  return `<svg id="futureSvg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="River in the future">
    <defs>
      <linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1"><stop id="skyTop" offset="0"/><stop id="skyBot" offset="1"/></linearGradient>
      <linearGradient id="fWater" x1="0" y1="0" x2="0" y2="1"><stop id="waterTop" offset="0"/><stop id="waterBot" offset="1"/></linearGradient>
    </defs>
    <rect width="800" height="420" fill="url(#fSky)"/>
    <circle id="fSun" cx="640" cy="80" r="38" fill="#fde68a"/>
    <g id="fBirds" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round">
      <path d="M180 80 q8 -8 16 0 q8 -8 16 0"/><path d="M230 60 q6 -6 12 0 q6 -6 12 0"/><path d="M270 95 q7 -7 14 0 q7 -7 14 0"/>
    </g>
    <path id="fHillBack" d="M0 230 Q120 150 260 210 T520 190 T800 215 V300 H0Z"/>
    <g id="fFactory" transform="translate(380 150)">
      <rect x="0" y="40" width="90" height="56" fill="#475569"/><rect x="12" y="0" width="14" height="44" fill="#334155"/><rect x="52" y="10" width="14" height="34" fill="#334155"/>
      <rect x="10" y="56" width="12" height="12" fill="#fde047" opacity=".7"/><rect x="38" y="56" width="12" height="12" fill="#fde047" opacity=".7"/><rect x="66" y="56" width="12" height="12" fill="#fde047" opacity=".7"/>
      <g id="fSmoke" fill="#57534e"><circle cx="19" cy="-12" r="12" class="smoke"/><circle cx="30" cy="-34" r="16" class="smoke s2"/><circle cx="59" cy="-4" r="10" class="smoke s3"/><circle cx="70" cy="-26" r="14" class="smoke"/></g>
      <path id="fPipe" d="M90 86 h40 v60" stroke="#334155" stroke-width="8" fill="none"/>
    </g>
    <path id="fLand" d="M0 250 Q200 236 400 252 T800 246 V300 H0Z"/>
    <g id="fTrees">${trees}</g>
    <path id="fRiver" d="M0 292 Q200 280 400 294 T800 288 V420 H0Z" fill="url(#fWater)"/>
    <g id="fWaves" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round">
      <path class="fw" d="M40 320 q20 -8 40 0 M220 345 q20 -8 40 0 M480 330 q20 -8 40 0 M640 370 q20 -8 40 0 M120 390 q20 -8 40 0 M360 400 q20 -8 40 0"/>
    </g>
    <path id="fEffluent" d="M506 296 q10 30 -30 60 q-30 30 -10 64" stroke="#3f3f2a" stroke-width="26" fill="none" opacity=".0"/>
    <g id="fFoam">${foam}</g>
    <g id="fFish">${fish}</g>
    <g id="fTrash">${trash}</g>
    <g id="fBoat" transform="translate(230 300)"><path d="M0 0 h90 l-14 18 h-62z" fill="#7c2d12"/><rect x="42" y="-40" width="3" height="40" fill="#451a03"/><path d="M46 -38 l30 30 h-30z" fill="#fef3c7"/></g>
    <g id="fKids" transform="translate(600 330)">
      <circle cx="0" cy="0" r="9" fill="#a16207"/><path d="M-14 8 q14 -8 28 0" stroke="#a16207" stroke-width="4" fill="none"/>
      <circle cx="40" cy="12" r="9" fill="#92400e"/><path d="M26 20 q14 -8 28 0" stroke="#92400e" stroke-width="4" fill="none"/>
      <circle cx="20" cy="-14" r="4" fill="#bfdbfe" class="splash"/><circle cx="56" cy="0" r="3" fill="#bfdbfe" class="splash s2"/>
    </g>
    <rect id="fSmog" width="800" height="420" fill="#78716c" opacity="0" pointer-events="none"/>
  </svg>`;
}

const hex = (h) => h.match(/\w\w/g).map((x) => parseInt(x, 16));
const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

// score 0–100 → visuals
export function paintFuture(score, foamy = false) {
  const t = 1 - Math.max(0, Math.min(100, score)) / 100; // 0 = pristine, 1 = dead
  const set = (id, attr, val) => document.getElementById(id)?.setAttribute(attr, val);
  set('skyTop', 'stop-color', mix('#38bdf8', '#57534e', t));
  set('skyBot', 'stop-color', mix('#e0f2fe', '#a8a29e', t));
  set('waterTop', 'stop-color', mix('#22d3ee', '#4d4a2a', t));
  set('waterBot', 'stop-color', mix('#1d4ed8', '#292516', t));
  set('fHillBack', 'fill', mix('#15803d', '#57534e', t));
  set('fLand', 'fill', mix('#4ade80', '#a16207', Math.min(1, t * 1.2)));
  set('fSun', 'opacity', String(1 - t * 0.75));
  set('fSmog', 'opacity', String(Math.max(0, t - 0.35) * 0.55));
  set('fFactory', 'opacity', String(Math.min(1, t * 1.6)));
  set('fSmoke', 'opacity', String(Math.max(0, t - 0.2) * 1.2));
  set('fEffluent', 'opacity', String(Math.max(0, t - 0.4) * 1.4));
  set('fBirds', 'opacity', score > 55 ? '1' : '0');
  set('fKids', 'opacity', score > 78 ? '1' : '0');
  set('fWaves', 'opacity', String(0.4 - t * 0.3));
  document.querySelectorAll('#fTrees .tree').forEach((el, i, all) => {
    const alive = Math.round(all.length * (1 - t * 0.95));
    el.style.opacity = i < alive ? 1 : 0;
    el.querySelectorAll('.leaf').forEach((l) => l.setAttribute('fill', mix('#16a34a', '#854d0e', t)));
  });
  document.querySelectorAll('#fFish .fish').forEach((el, i, all) => {
    el.style.opacity = i < Math.round(all.length * (1 - t * 1.3)) ? 1 : 0;
  });
  document.querySelectorAll('#fTrash .trash').forEach((el, i, all) => {
    el.style.opacity = i < Math.round(all.length * Math.max(0, t * 1.4 - 0.15)) ? 1 : 0;
  });
  document.querySelectorAll('#fFoam .foam').forEach((el, i, all) => {
    const amount = foamy ? t * 1.6 - 0.2 : t * 1.3 - 0.6;
    el.style.opacity = i < Math.round(all.length * Math.max(0, amount)) ? 0.95 : 0;
  });
}
