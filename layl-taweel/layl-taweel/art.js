/* كل رسومات اللعبة — SVG مرسومة بالكود */
(function (root) {
  'use strict';
  const INK = '#1d0c10';
  const L = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const F = (d, f, w) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w === undefined ? 2.4 : w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const N = (d, f, o) => `<path d="${d}" fill="${f}" opacity="${o || 1}"/>`;

  // ---------- الشخصيات ----------
  const WHO = {
    story: { bg: '#b9553f', head: 'ghutra', cloth: '#f3ead6', robe: '#7c2430', beard: '#e4ddd0', bisht: 1, prop: 'book' },
    broker: { bg: '#4f8f86', head: 'ghutra', cloth: '#f3ead6', robe: '#5b3a22', beard: '#2a1712', prop: 'coins' },
    guard:  { bg: '#6d4a57', head: 'turban', cloth: '#a8382e', robe: '#2f3f4c', beard: '#2a1712', scar: 1, prop: 'lamp' },
    baker: { bg: '#c78f45', head: 'cap', cloth: '#fbf5e6', robe: '#a8543a', stache: '#2a1712', prop: 'bread' },
    hasty:  { bg: '#a8433a', head: 'shemagh', cloth: '#f3ead6', robe: '#d9c08e', beard: '', stache: '#2a1712', young: 1, prop: 'dust' },
    ghost: { bg: '#53656d', head: 'ghutra', cloth: '#c3cdca', robe: '#87989b', beard: '#7d888a', pale: 1, prop: 'mist' },
    camel:  { bg: '#d0a055', head: 'turban', cloth: '#f0e2c4', robe: '#8a5a35', beard: '#6b4a38', prop: 'rope' },
    tailor: { bg: '#3f7f77', head: 'cap', cloth: '#8e2f3b', robe: '#d9b56b', beard: '#8f8378', specs: 1, prop: 'needle' },
    lucky:  { bg: '#7f9a62', head: 'ghutra', cloth: '#fbf5e6', robe: '#f0e6cf', beard: '#3a231a', wink: 1, prop: 'star' },
    heir: { bg: '#7c3a4a', head: 'shemagh', cloth: '#fbf5e6', robe: '#1f1a1c', stache: '#1d0c10', bisht: 1, prop: 'key' },
    loner:  { bg: '#7b6a58', head: 'hood', cloth: '#3f3129', robe: '#3f3129', beard: '#d8d0c4', prop: 'moon' },
    rich: { bg: '#2f6f8a', head: 'ghutra', cloth: '#fbf5e6', robe: '#214a5e', beard: '#3a231a', bisht: 1, prop: 'pearls' },
  };
  const PROPS = {
    book: F('M80 122l16-5 16 5v18l-16-5-16 5z', '#ecd9b0') + L('M96 117v18'),
    coins: [0, 6, 12].map(y => `<ellipse cx="98" cy="${136 - y}" rx="12" ry="5" fill="#e2ad45" stroke="${INK}" stroke-width="2"/>`).join(''),
    lamp: F('M90 118h16l4 20h-24z', '#f2c25b') + F('M92 112h12v6h-12z', '#5b3a22') + L('M92 112q6-12 12 0'),
    bread: `<ellipse cx="96" cy="132" rx="17" ry="9" fill="#dba55a" stroke="${INK}" stroke-width="2.2"/>` + L('M87 130l5 4M94 127l5 5M101 128l4 4', 1.8),
    dust: L('M8 118h16M4 128h22M10 138h13', 3), mist: L('M4 132q14-9 28 0t28 0 28 0 28 0', 2),
    rope: `<ellipse cx="97" cy="130" rx="14" ry="10" fill="none" stroke="#e8cf98" stroke-width="6"/><ellipse cx="97" cy="130" rx="14" ry="10" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 4"/>`,
    needle: L('M82 142l24-28', 3) + L('M104 116q14 6 4 18t2 14', 1.8),
    star: F('M99 114l4 10 11 1-9 7 3 11-9-6-9 6 3-11-9-7 11-1z', '#e2ad45'),
    key: `<circle cx="98" cy="118" r="7" fill="none" stroke="#e2ad45" stroke-width="5"/>` + `<path d="M98 125v18h8M98 136h6" stroke="#e2ad45" stroke-width="5" fill="none"/>`,
    moon: N('M20 14a13 13 0 1 0 12 18a11 11 0 0 1-12-18z', '#f0e2c4'),
    pearls: [0, 1, 2, 3, 4].map(i => `<circle cx="${84 + i * 6.5}" cy="${134 + Math.sin(i * .8) * 5}" r="4" fill="#fbf5e6" stroke="${INK}" stroke-width="1.6"/>`).join(''),
  };
  function face(o) {
    const skin = o.pale ? '#e3d3c0' : '#c48a62', sh = o.pale ? '#c3b3a4' : '#a26a48';
    let s = F('M50 78v20q10 8 20 0V78z', sh);
    s += F('M39 48q0-24 21-24t21 24q0 17-7 27-7 9-14 9t-14-9q-7-10-7-27z', skin);
    s += N('M70 26q11 6 11 22 0 17-7 27-7 9-14 9 12-12 12-32 0-16-2-26z', sh, .75);
    const eye = x => F(`M${x - 6} 52q6-6 12 0-6 5-12 0z`, '#fbf5e6', 1.8) + `<circle cx="${x + 1}" cy="51.6" r="2.6" fill="${INK}"/>`;
    s += eye(51) + (o.wink ? L('M64 52q5 4 11 0', 2.4) : eye(70));
    s += L('M43 45q7-5 13-1M64 44q7-4 13 1', 3.4);
    s += L('M61 52q-1 9-4 12 3 3 7 1', 1.9);
    if (o.beard) s += F('M40 58q2 9 8 9 6-5 12-5t12 5q6 0 8-9 1 18-7 26-6 8-13 8t-13-8q-8-8-7-26z', o.beard) + L('M54 72q6 3 12 0', 2.4);
    else s += L('M53 73q7 5 15-1', 2.4) + (o.young ? L('M53 68q6-2 13 0', 1.4) : '');
    if (o.stache) s += F('M45 71q7-9 15-5 8-4 15 5-8 1-15-2-7 3-15 2z', o.stache, 1.6);
    if (o.specs) s += `<g fill="#fff" fill-opacity=".18" stroke="${INK}" stroke-width="2.2"><circle cx="50" cy="52" r="9.5"/><circle cx="71" cy="52" r="9.5"/><path d="M59.500 51h2"/></g>`;
    if (o.scar) s += L('M73 57l4 10', 1.8);
    return s;
  }
  function portrait(k) {
    const o = WHO[k]; let back = '', front = '';
    const robe = F('M8 152q2-40 34-52l18 10 18-10q32 12 34 52z', o.robe) + (o.bisht ? '<path d="M41 101q10 22 8 51M79 101q-10 22-8 51" fill="none" stroke="#e2ad45" stroke-width="5"/>' : '') + N('M78 100q32 12 34 52H86q4-30-8-52z', INK, .22);
    {
      front = F('M50 102l10 9 10-9 4 6-14 16-14-16z', '#f0e2c4', 2);
      if (o.head === 'turban') front += F('M34 42q-6-30 26-32 32 2 26 32-8-10-26-10t-26 10z', o.cloth) + L('M36 32q22-14 46-4M40 22q20-8 38 4M52 12q14 6 24 24', 1.8) + F('M82 36q10 10 6 30l-7-4q2-14-3-22z', o.cloth);
      else if (o.head === 'cap') front += F('M36 42q-3-31 24-31t24 31q-24-9-48 0z', o.cloth) + L('M37 35q23-9 46 0M42 25l5 7 6-9 7 9 7-9 6 9 5-7', 1.6);
      else if (o.head === 'hood') { back = F('M22 116Q18 12 60 10t38 106z', o.cloth); front += F('M36 54Q34 22 60 22t24 32q8-44-24-46-32 2-24 46z', o.cloth) + L('M28 60q-4 26 0 46M92 60q4 26 0 46', 1.6); }
      else {
        back = F('M24 118q2-20 6-62Q34 10 60 10t30 46q4 42 6 62-14-8-20-20H44q-6 12-20 20z', o.cloth) + N('M76 16q12 12 14 40 4 42 6 62-14-8-20-20 6-40 0-82z', INK, .14);
        front += F('M35 54q0-32 25-34 25 2 25 34 8-44-25-46-33 2-25 46z', o.cloth);
        if (o.head === 'shemagh') front += L('M40 32l6-10M50 24l4-12M62 22l1-12M72 24l-3-11M80 34l-5-12M38 26q22-18 45 2', 1.6).replace(INK, '#b5322a') ;
        front += `<path d="M36 34q24-18 48 0" fill="none" stroke="${INK}" stroke-width="6"/><path d="M37 27q23-17 46 0" fill="none" stroke="${INK}" stroke-width="4"/>`;
      }
    }
    return `<svg viewBox="0 0 120 150" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 0h120v150H0z" fill="${o.bg}"/><path d="M0 0h120L60 70z" fill="#fff" opacity=".1"/>${back}${robe}${face(o)}${front}${PROPS[o.prop]}</svg>`;
  }

  // ---------- رموز الأوراق (100×100) ----------
  const I = {
    acc: F('M14 20h72v44H52L34 82V64H14z', '#b5322a', 4) + `<path d="M50 28v18" stroke="#f3e6c8" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="56" r="4.6" fill="#f3e6c8"/>`,
    evi: [[34, 66, -14], [64, 34, 14]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">` + F('M-9-12q9-10 18 0 3 12-3 18l0 12q-6 8-12 0V6q-6-6-3-18z', '#8a5a35', 3.4) + [-9, -3, 3, 9].map(a => `<circle cx="${a}" cy="${-21 + Math.abs(a) / 4}" r="3" fill="${INK}"/>`).join('') + '</g>').join(''),
    wit: F('M6 50Q50 6 94 50 50 94 6 50z', '#fbf5e6', 4) + `<circle cx="50" cy="50" r="19" fill="#49948a" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="50" r="8" fill="${INK}"/><circle cx="56" cy="43" r="4" fill="#fff"/>`,
    alibi: F('M30 88V58L20 40q-3-8 4-9l12 14V18q5-7 10 0v18l2-24q5-6 10 0v25l4-20q6-5 9 2l-2 24 4-10q7-4 9 3L74 66v22z', '#c48a62', 3.6) + F('M26 80h52v12H26z', '#3f7f77', 3.4),
    camel: F('M10 60q2-14 14-16 4-20 16-14 6 4 8 14 4-18 15-14 8 4 8 18 6 4 9-4l2-20q4-8 14-4l-2 8q-6 0-6 4l-2 22q-4 12-16 14l-2 22h-7l-2-22H34l-2 22h-7l-2-24q-10-2-13-6z', '#d0a055', 3.6),
    rob: F('M36 26q14 6 28 0 24 22 22 46-4 18-36 18T14 72q-2-24 22-46z', '#8a5a35', 4) + F('M36 26l-6-14q20 8 40 0l-6 14q-14 6-28 0z', '#a97a4d', 3.6) + L('M34 48q-8 12-8 22', 3),
    arson: F('M50 6q6 18 20 30 14 14 12 32-4 24-32 24T18 68q-2-16 10-28 2 8 8 10Q36 24 50 6z', '#d0502e', 4) + F('M50 46q12 14 14 26 0 14-14 16-14-2-14-16 2-12 14-26z', '#f2c25b', 3),
    pardon: F('M22 12h52v64H22z', '#f3e6c8', 3.6) + L('M32 28h32M32 40h32M32 52h20', 3.4) + `<circle cx="68" cy="72" r="15" fill="#b5322a" stroke="${INK}" stroke-width="3.6"/>` + L('M61 72l5 6 9-11', 3.6),
    wind: `<g fill="none" stroke="#49948a" stroke-width="8" stroke-linecap="round"><path d="M10 38h48q14 0 14-12T60 14t-10 9"/><path d="M10 56h66q14 0 14 12T76 80t-10-9"/><path d="M10 74h34q10 0 10 9t-9 8"/></g>`,
    fort: F('M20 92l6-62h48l6 62z', '#c7955c', 4) + F('M22 30l5-14 9 10 7-14 7 14 7-14 7 14 9-10 5 14z', '#e2bd83', 3.6) + F('M42 92V70l8-9 8 9v22z', '#4a2a1c', 3) + [36, 50, 64].map(x => F(`M${x} 40l5 9h-10z`, '#4a2a1c', 0)).join(''),
    weapon: F('M48 8q28 26 10 56l-14-4Q58 34 48 8z', '#dfe3df', 3.6) + F('M34 56l32 9-3 8-32-9z', '#e2ad45', 3.4) + F('M40 68l12 4-6 18q-8 4-12-3z', '#5b3a22', 3.4),
    link: `<g fill="none"><circle cx="36" cy="50" r="21" stroke="${INK}" stroke-width="15"/><circle cx="36" cy="50" r="21" stroke="#e2ad45" stroke-width="8"/><circle cx="64" cy="50" r="21" stroke="${INK}" stroke-width="15"/><circle cx="64" cy="50" r="21" stroke="#c9d2cf" stroke-width="8"/><path d="M50 34a21 21 0 0 1 6 10" stroke="#e2ad45" stroke-width="8"/></g>`,
    cat: N('M30 40L28 14l15 11q8-3 16 0L74 14l-2 26q0 8-6 13 14 10 14 28v9H30q-4-26 6-36-6-6-6-14z', INK) + `<path d="M78 86q18-2 12-22" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M39 38q5-5 9 1-5 3-9-1zM55 39q4-6 9-1-4 4-9 1z" fill="#f2c25b"/>`,
    consp: [[24, 34, .8], [76, 34, .8], [50, 30, 1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">` + F('M-24 58q0-34 10-48Q-12-18 0-22 12-18 14 10q10 14 10 48z', '#5a2532', 3.6) + N('M-10 6Q-8-10 0-12 8-10 10 6 6 16 0 18-6 16-10 6z', '#0f0508') + `<path d="M-6 3l5 2M6 3l-5 2" stroke="#f2c25b" stroke-width="2.6" stroke-linecap="round"/></g>`).join(''),
    night: `<path d="M58 10a34 34 0 1 0 26 48A30 30 0 0 1 58 10z" fill="#f0e2c4"/><path d="M4 86q24-18 48-4t44-6v18H4z" fill="#8a3a3a"/><circle cx="76" cy="26" r="2.6" fill="#f0e2c4"/><circle cx="88" cy="44" r="2" fill="#f0e2c4"/>`,
    mask: F('M12 24q38 14 76 0 4 34-10 50-10 12-20 2-8-8-16 0-10 10-20-2Q8 58 12 24z', '#6d3f8f', 4) + F('M24 42q12-8 20 4-10 8-20-4zM76 42q-12-8-20 4 10 8 20-4z', '#f2c25b', 2.6),
    kill: F('M50 12q34 0 34 32 0 14-10 21v15H26V65Q16 58 16 44q0-32 34-32z', '#f0e2c4', 3.6) + '<ellipse cx="36" cy="45" rx="9" ry="10" fill="#1d0c10"/><ellipse cx="64" cy="45" rx="9" ry="10" fill="#1d0c10"/><path d="M50 54l5 9H45z" fill="#1d0c10"/>' + L('M38 80V71M46 80V71M54 80V71M62 80V71', 3) + F('M30 84h40v7H30z', '#f0e2c4', 3),
    inn: F('M50 90V44', '#5b3a22', 7) + ['M50 44Q30 20 10 34q20 0 40 12z', 'M50 44Q70 20 90 34q-20 0-40 12z', 'M50 44Q34 8 22 10q14 14 28 36z', 'M50 44Q66 8 78 10 64 24 50 46z', 'M50 46Q24 46 16 62q16-10 34-14z', 'M50 46q26 0 34 16-16-10-34-14z'].map(d => F(d, '#5d8a55', 2.8)).join(''),
    tra: F('M44 6h12l4 50-10 38-10-38z', '#dfe3df', 3.8) + F('M22 52h56v10H22z', '#b5322a', 3.6) + L('M50 14v66', 2),
    eld: F('M50 6l36 12q2 48-36 74Q12 66 14 18z', '#8a5a35', 4) + F('M50 20l24 8q0 32-24 50Q26 60 26 28z', '#e2ad45', 3.4) + F('M50 32l10 14-10 16-10-16z', '#b5322a', 3),
  };
  const icon = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${I[k]}</svg>`;

  // ظهر ورقة المحاكمة: باب نجدي
  const tri = (y, n, w, f, up) => Array.from({ length: n }, (_, i) => `<path d="M${i * w} ${y}h${w}l-${w / 2} ${up ? -w * .7 : w * .7}z" fill="${f}"/>`).join('');
  const back = `<svg viewBox="0 0 60 84" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h60v84H0z" fill="#5b2a1c"/><path d="M0 0h60v11H0zM0 73h60v11H0z" fill="#8e2f3b"/>${tri(2, 6, 10, '#ecd9b0')}${tri(82, 6, 10, '#ecd9b0', 1)}
    <path d="M6 15h48v54H6z" fill="#8a4d2c" stroke="#2c110c" stroke-width="2"/><path d="M30 15v54M6 33h48M6 51h48" stroke="#2c110c" stroke-width="1.6"/>
    ${[[18, 24], [42, 24], [18, 60], [42, 60]].map(([x, y]) => `<path d="M${x} ${y - 7}l8 7-8 7-8-7z" fill="#49948a" stroke="#ecd9b0" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="1.8" fill="#ecd9b0"/>`).join('')}
    <circle cx="30" cy="42" r="6.5" fill="#e2ad45" stroke="#2c110c" stroke-width="1.6"/><circle cx="30" cy="42" r="2.4" fill="#2c110c"/></svg>`;

  // ظهر ورق السحابات: هلال ونقش سدو
  const deck = `<svg viewBox="0 0 60 84" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h60v84H0z" fill="#ecd9b0"/><path d="M3 3h54v78H3z" fill="#241038"/><path d="M3 3h54v12H3zM3 69h54v12H3z" fill="#8e2f3b"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${3 + i * 9} 15h9l-4.500-8zM${3 + i * 9} 69h9l-4.500 8z" fill="#ecd9b0"/>`).join('')}<path d="M30 20l20 22-20 22-20-22z" fill="none" stroke="#e2ad45" stroke-width="1.4"/><path d="M34 31a12 12 0 1 0 7 17a10.500 10.500 0 0 1-7-17z" fill="#f0e2c4"/><g fill="#e2ad45"><circle cx="10" cy="24" r="1.300"/><circle cx="50" cy="24" r="1.300"/><circle cx="10" cy="60" r="1.300"/><circle cx="50" cy="60" r="1.300"/></g></svg>`;

  // مشهد الديرة بالليل
  function tower(x, y, w, h, f, s) {
    const n = Math.round(w / 12), c = w / n;
    return `<path d="M${x} ${y + h}l${w * .06} -${h}h${w * .88}l${w * .06} ${h}z" fill="${f}"/><path d="M${x + w * .66} ${y}h${w * .28}l${w * .06} ${h}h-${w * .3}z" fill="${s}"/>` +
      Array.from({ length: n }, (_, i) => `<path d="M${x + i * c + c * .1} ${y + 1}l${c * .4}-${c * .95} ${c * .4} ${c * .95}z" fill="${f}"/>`).join('') +
      Array.from({ length: n - 1 }, (_, i) => `<path d="M${x + (i + .7) * c} ${y + 16}h${c * .6}l-${c * .3}-${c * .6}z" fill="#1d0c10" opacity=".55"/>`).join('');
  }
  const glow = (x, y) => `<circle cx="${x + 6}" cy="${y + 9}" r="26" fill="url(#gl)"/><path d="M${x} ${y + 18}V${y + 6}l6-6 6 6v12z" fill="#ffd271"/>`;
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#170a0d" fill="none" stroke-linecap="round"><path d="M0 0q6-60-4-120" stroke-width="9"/>${[[-58, 8], [-50, -26], [-22, -46], [16, -48], [46, -26], [54, 10]].map(([a, b]) => `<path d="M-4-120q${a * .5} ${b - 24} ${a} ${b + 12}" stroke-width="7"/>`).join('')}</g>`;
  const stars = Array.from({ length: 70 }, (_, i) => { const h = n => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); }, x = h(i + 1) * 1600, y = h(i + 200) * 430; return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * .6}" opacity="${.35 + (i % 4) * .18}"/>`; }).join('');
  const scene = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f0c12"/><stop offset=".62" stop-color="#6b2530"/><stop offset="1" stop-color="#b9553f"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffd271" stop-opacity=".6"/><stop offset="1" stop-color="#ffd271" stop-opacity="0"/></radialGradient></defs>
    <path d="M0 0h1600v900H0z" fill="url(#sk)"/><g fill="#f0e2c4">${stars}</g><circle cx="800" cy="330" r="210" fill="#f3dfb4" opacity=".08"/><circle cx="800" cy="330" r="150" fill="#f3dfb4"/><path d="M880 203a150 150 0 0 1-60 276 170 170 0 0 0 60-276z" fill="#d9b483"/><circle cx="750" cy="300" r="20" fill="#e2c592"/><circle cx="792" cy="392" r="13" fill="#e2c592"/><circle cx="716" cy="368" r="9" fill="#e2c592"/>
    <path d="M0 600q220-90 480-20t520-20 600 10v330H0z" fill="#8a3a3a"/>
    <g>${tower(330, 480, 110, 190, '#6b2a30', '#582028')}${tower(1130, 460, 120, 210, '#6b2a30', '#582028')}${tower(470, 540, 230, 130, '#612630', '#501c26')}${tower(900, 530, 220, 140, '#612630', '#501c26')}</g>
    <path d="M0 690q300-60 640-20t960-20v250H0z" fill="#53202a"/>
    <g>${tower(120, 540, 170, 240, '#451a22', '#37131a')}${tower(290, 630, 250, 150, '#3f171f', '#321118')}${tower(1080, 620, 230, 160, '#3f171f', '#321118')}${tower(1310, 520, 180, 260, '#451a22', '#37131a')}</g>
    ${glow(190, 620)}${glow(360, 690)}${glow(450, 690)}${glow(1150, 690)}${glow(1240, 690)}${glow(1390, 610)}
    ${palm(80, 800, 1.7)}${palm(1530, 810, 1.9)}${palm(600, 790, 1)}
    <path d="M0 780q400-50 820 0t780-10v130H0z" fill="#260d13"/>
    <g transform="translate(985 712) scale(1.05)">${I.cat.replace(/#1d0c10/g, '#12060a')}</g></svg>`;

  root.Art = { portrait, icon, back, deck, scene, raw: { back, WHO, PROPS, icons: Object.keys(I) } };
})(typeof self !== 'undefined' ? self : this);
