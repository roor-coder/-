/* محرك لعبة "الليل الطويل" — يشتغل على السيرفر (أونلاين) وفي المتصفح (ضد البوتات).
   كل القوانين هنا. الواجهة ما تشوف إلا اللي ترجعه view(id). */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Layl = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- إعدادات تقدر تعدلها ----------
  // count = كم نسخة من الورقة في السحابات
  const CARDS = {
    acc:    { n: 'اتهام',   c: 'red',   v: 1, count: 35, d: 'اتهام واحد. سبعة تكشف ورقة محاكمة.' },
    evi:    { n: 'دليل',    c: 'red',   v: 3, count: 5,  d: 'ينحسب بثلاثة اتهامات.' },
    wit:    { n: 'شاهد',    c: 'red',   v: 7, count: 1,  d: 'ينحسب بسبعة اتهامات.' },
    alibi:  { n: 'فزعة',    c: 'green', count: 3, d: 'شِل عن لاعب غيرك لين ثلاثة اتهامات.' },
    camel:  { n: 'الناقة',  c: 'green', count: 2, d: 'انقل كل الأوراق اللي قدام لاعب إلى لاعب ثاني.' },
    rob:    { n: 'سرقة',    c: 'green', count: 2, d: 'خذ كل ورق يد لاعب وعطه لاعب ثاني.' },
    arson:  { n: 'حريقة',   c: 'green', count: 1, d: 'احرق كل ورق يد لاعب.' },
    pardon: { n: 'إعفاء',   c: 'green', count: 1, d: 'احرق ورقة زرقاء من قدام لاعب.' },
    wind:   { n: 'ريح شوي', c: 'green', count: 3, d: 'اللاعب يفوته دوره الجاي.' },
    fort:   { n: 'حصن',     c: 'blue',  count: 1, d: 'محد يقدر يلعب عليه أوراق حمراء مباشرة.' },
    weapon: { n: 'سلاح',    c: 'blue',  count: 1, d: 'ما ينغتال بالليل.' },
    link:   { n: 'ارتباط',  c: 'blue',  count: 2, d: 'اثنين مربوطين: إذا مات واحد مات الثاني.' },
    cat:    { n: 'القطة السوداء', c: 'blue', count: 1, d: 'إذا طلعت المؤامرة تنكشف ورقة من صاحبها، واللي سحب المؤامرة هو اللي يختارها.' },
    consp:  { n: 'مؤامرة',  c: 'black', count: 1, d: 'كل واحد يسحب ورقة محاكمة من اللي على يساره.' },
    night:  { n: 'الليل',   c: 'black', count: 1, d: 'الخونة يصحون.' },
  };
  const INNOCENTS = { 4: 18, 5: 23, 6: 27, 7: 32, 8: 29, 9: 33, 10: 27, 11: 30, 12: 33 };
  const SECONDS = { reveal: 30, consp: 40, confess: 40 }; // وقت الدور نفسه من إعدادات الغرفة (opt.secs)
  const NIGHT = { look: 75, close: 4, tra: 45, shut: 4.5, eld: 25, out: 2.5 }, OPTIMES = [0, 30, 45, 60, 90, 120], FOREVER = 9e8;
  const OFFLINE_SECONDS = 15;

  const CHARS = [
    { k: 'story',  n: 'ناصر الراوي',    d: 'يسحب ثلاث أوراق بدال ثنتين.' },
    { k: 'broker', n: 'مشعان الدلّال',   d: 'ورقة "دليل" منه تنحسب بأربعة اتهامات.' },
    { k: 'guard',  n: 'جابر الناطور',    d: 'يحتاج ثمانية اتهامات عشان تنكشف ورقته.' },
    { k: 'baker',  n: 'هزّاع الخبّاز',   d: 'فزعته تشيل لين خمسة اتهامات.' },
    { k: 'hasty',  n: 'سطّام العجول',    d: 'بعد ما يسحب يقدر يلعب ورقة وحدة.' },
    { k: 'ghost',  n: 'غازي المنسي',    d: '"ريح شوي" ما تفوّت دوره.' },
    { k: 'camel',  n: 'راشد الجمّال',    d: 'يقدر يستخدم الناقة على اللي قدامه هو.' },
    { k: 'tailor', n: 'لافي الخيّاط',   d: 'إذا أحد لعب عليه فزعة، تشيل كل اتهاماته.' },
    { k: 'lucky',  n: 'دحيّم المحظوظ',   d: 'ينجو من أول محاولة اغتيال عليه.' },
    { k: 'heir',   n: 'مفلح الوارث',    d: 'إذا مات أحد ياخذ ورق يده.' },
    { k: 'loner',  n: 'فالح الغريب',     d: 'ما تمشي عليه السرقة ولا الحريقة.' },
    { k: 'rich',   n: 'شجاع التاجر',    d: 'يبدأ اللعبة بثلاث أوراق زيادة.' },
  ];
  const ROLES = { inn: 'مسالم', tra: 'خائن', eld: 'الشايب' };
  const BOTS = ['أبو فهد', 'أبو سعود', 'عبيد', 'مزيد', 'سعيدان', 'جزّاع', 'مرزوق', 'طراد', 'غانم', 'بندر', 'عايض'];
  const SAY = ['قلبي مب مرتاح لـ{t}.', '{t}، وش عندك ساكت؟', 'والله ما هقيتها منك يا {t}.', 'أنا بريء، شوفوا {t}.', 'خلونا نركز على {t}.'];

  // ---------- أدوات ----------
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fail = m => { const e = new Error(m); e.rule = true; throw e; };

  const col = c => CARDS[c.k].c;
  const alive = g => g.players.filter(p => p.alive);
  const P = (g, id) => g.players.find(p => p.id === id);
  const cur = g => g.players[g.turn];
  const has = (p, k) => p.front.some(c => c.k === k);
  const down = p => p.trials.map((t, i) => (t.up ? -1 : i)).filter(i => i >= 0);
  const points = p => p.front.reduce((s, c) => s + (col(c) === 'red' ? c.v : 0), 0);
  const need = p => (p.char === 'guard' ? 8 : 7);
  const blues = p => p.front.filter(c => col(c) === 'blue');
  const elder = g => g.players.find(p => p.alive && p.trials.some(t => t.role === 'eld' && !t.up));
  const leftOf = (g, p) => { let i = g.players.indexOf(p); do i = (i + 1) % g.players.length; while (!g.players[i].alive); return g.players[i]; };
  const log = (g, t, k) => { g.log.push({ i: ++g.n, t, k: k || '' }); if (g.log.length > 80) g.log.shift(); };

  // أحداث علنية للواجهة: مين سحب، وش انلعب، وش انكشف
  const fx = (g, e) => { g.fxn = (g.fxn || 0) + 1; (g.fx = g.fx || []).push({ i: g.fxn, ...e }); if (g.fx.length > 40) g.fx.shift(); };

  const clock = (g, sec) => { g.since = Date.now(); g.until = g.since + sec * 1000; g.botAt = {}; };
  function phase(g, name) {
    g.phase = name; g.step = null; clock(g, g.opt.secs ? (name === 'play' ? g.opt.secs : SECONDS[name]) : FOREVER);
  }

  // ---------- تجهيز ----------
  function newGame(members, opt) {
    const n = members.length;
    if (n < 4 || n > 12) fail('اللعبة من ٤ إلى ١٢ لاعب');
    const base = n < 6 ? 1 : 2, tra = base + (opt.hard ? 1 : 0), inn = INNOCENTS[n] - (tra - base);
    const trials = shuffle([].concat(Array(inn).fill('inn'), Array(tra).fill('tra'), ['eld']));
    const per = n <= 7 ? 5 : n <= 9 ? 4 : 3;
    const chars = shuffle(CHARS.map(c => c.k));
    let id = 0;
    const deck = [];
    for (const k in CARDS) if (k !== 'night' && k !== 'cat')
      for (let i = 0; i < CARDS[k].count; i++) deck.push({ k, id: ++id });
    shuffle(deck);
    const g = {
      n: 0, log: [], deck, burn: [], turn: 0, played: 0, drawn: false, drawLeft: 0, postUsed: false, nightTurn: false,
      two: false, nights: 0, picks: {}, votes: {}, guard: null, opt: { hand: opt.hand, hard: opt.hard, one: !!opt.one, secs: opt.secs }, winner: null,
      players: members.map((m, i) => ({
        id: m.id, name: m.name, bot: m.bot, char: chars[i], alive: true, traitor: false, luck: true, words: false,
        hand: [], front: [], trials: trials.splice(0, per).map(role => ({ role, up: false })),
      })),
    };
    g.cat = { k: 'cat', id: ++id }; g.nightCard = { k: 'night', id: ++id };
    for (const p of g.players) {
      p.traitor = p.trials.some(t => t.role === 'tra');
      let take = opt.hand + (p.char === 'rich' ? 3 : 0);
      while (take-- > 0) { // أوراق البداية ما فيها مؤامرة
        const i = deck.findIndex(c => c.k !== 'consp'); p.hand.push(deck.splice(i, 1)[0]);
      }
    }
    shuffle(deck); deck.push(g.nightCard);
    log(g, 'طلع الفجر. الخونة يتعرفون على بعض.', 'dawn');
    dark(g, 'dawn'); g.ready = {}; if (members.some(m => !m.bot)) step(g, 'look'); // أول شي كل واحد يشوف أوراقه ويحطها على الطاولة
    return g;
  }

  // ---------- الموت والكشف والفوز ----------
  function kill(g, p, why) {
    if (!p.alive) return;
    p.alive = false; p.words = true;
    log(g, `مات ${p.name}. ${why}`, 'death');
    p.trials.forEach(t => (t.up = true));
    const mate = has(p, 'link') && g.players.find(q => q !== p && q.alive && has(q, 'link'));
    const heir = g.players.find(q => q.alive && q.char === 'heir');
    if (heir && p.hand.length) { heir.hand.push(...p.hand); log(g, `${heir.name} أخذ ورق ${p.name}.`); }
    else g.burn.push(...p.hand);
    g.burn.push(...p.front); p.hand = []; p.front = [];
    if (mate) kill(g, mate, `كان مربوط مع ${p.name}.`);
    if (!g.two && alive(g).length <= 2) {
      g.two = true;
      const keep = c => col(c) !== 'blue' && c.k !== 'camel' && c.k !== 'rob';
      g.deck = g.deck.filter(keep); g.burn = g.burn.filter(keep);
      g.players.forEach(q => { q.hand = q.hand.filter(keep); q.front = q.front.filter(keep); });
      log(g, 'ما بقى إلا اثنين: طلعت الأوراق الزرقاء والناقة والسرقة من اللعبة.');
    }
  }
  function reveal(g, p, i, by) {
    const t = p.trials[i]; if (!p.alive || !t || t.up) return;
    t.up = true; fx(g, { t: 'flip', to: p.id, n: i, role: t.role, by: by ? by.id : null });
    log(g, by && by !== p ? `${by.name} كشف ورقة من ${p.name}: ${ROLES[t.role]}.` : `انكشفت ورقة من ${p.name}: ${ROLES[t.role]}.`, t.role === 'tra' ? 'bad' : 'reveal');
    if (t.role === 'tra') kill(g, p, 'طلع خائن!');
    else if (!down(p).length) kill(g, p, 'انكشفت كل أوراقه.');
  }
  function won(g) {
    if (g.phase === 'end') return true;
    const left = g.players.some(p => p.trials.some(t => t.role === 'tra' && !t.up));
    const w = !left ? 'inn' : alive(g).every(p => p.traitor) ? 'tra' : null;
    if (!w) return false;
    g.phase = 'end'; g.winner = w; g.until = 0;
    log(g, w === 'inn' ? 'انكشف آخر خائن. فازت الديرة!' : 'ما بقى مسالم حي. فازوا الخونة!', 'end');
    return true;
  }

  // ---------- سير الأدوار ----------
  function nextTurn(g) {
    g.played = 0; g.drawn = false; g.drawLeft = 0; g.postUsed = false; g.nightTurn = false;
    for (;;) {
      g.turn = (g.turn + 1) % g.players.length;
      const p = cur(g); if (!p.alive) continue;
      const w = p.front.findIndex(c => c.k === 'wind');
      if (w < 0) break;
      g.burn.push(p.front.splice(w, 1)[0]);
      if (p.char === 'ghost') { log(g, `الريح ما أثرت على ${p.name}.`); break; }
      log(g, `ريح شوي: فات الدور على ${p.name}.`); fx(g, { t: 'skip', to: p.id });
    }
    phase(g, 'play');
  }
  function drawOn(g) {
    const p = cur(g);
    while (g.drawLeft > 0) {
      if (g.nightTurn && g.deck.length === 1) { g.drawLeft = 0; break; } // ما بقى إلا الليل وتوه خلص
      const c = g.deck.shift(); g.drawLeft--;
      if (c.k === 'night' || c.k === 'consp') fx(g, { t: 'black', k: c.k, by: p.id });
      if (c.k === 'night') return startNight(g);
      if (c.k === 'consp') { g.burn.push(c); return startConsp(g); }
      p.hand.push(c); fx(g, { t: 'draw', by: p.id });
    }
    if (p.char === 'hasty' && p.hand.length) return phase(g, 'play');
    nextTurn(g);
  }
  function resume(g) {
    if (won(g)) return;
    if (!cur(g).alive || g.postUsed || (g.played && !cur(g).hand.length)) return nextTurn(g);
    if (g.drawn) return drawOn(g);
    phase(g, 'play'); if (g.opt.secs && g.keep) g.until = g.since + g.keep;
  }
  function askReveal(g, by, target, then) {
    g.keep = g.phase === 'play' ? Math.max(15000, g.until - Date.now()) : 0;
    phase(g, 'reveal'); g.ask = { by: by.id, target: target.id, then };
  }
  function checkSeven(g, by, t) {
    if (points(t) < need(t)) return false;
    g.burn.push(...t.front.filter(c => col(c) === 'red'));
    t.front = t.front.filter(c => col(c) !== 'red');
    log(g, `كملت الاتهامات على ${t.name}. لازم تنكشف ورقة.`, 'trial');
    askReveal(g, by, t, 'resume'); // الكتيب: اللي حط السابع هو اللي يختار
    return true;
  }

  // ---------- المؤامرة ----------
  function startConsp(g) {
    log(g, `${cur(g).name} سحب المؤامرة!`, 'consp');
    const c = g.players.find(p => p.alive && has(p, 'cat'));
    if (c) askReveal(g, cur(g), c, 'consp'); else startSwap(g);
  }
  function startSwap(g) { if (won(g)) return; g.picks = {}; phase(g, 'consp'); }
  function endSwap(g) {
    fx(g, { t: 'swap', to: alive(g).map(p => [leftOf(g, p).id, p.id]) });
    const L = alive(g), got = L.map(p => leftOf(g, p).trials[g.picks[p.id]]);
    L.forEach(p => { p.lost = p.trials.findIndex(t => got.includes(t)); p.trials = p.trials.filter(t => !got.includes(t)); });
    if (g.opt.hard) shuffle(got);
    L.forEach((p, i) => {
      p.got = rnd(p.trials.length + 1); p.trials.splice(p.got, 0, got[i]); // ترتيب اللاعب يبقى، والجديدة تندس بينها
      if (got[i].role === 'tra') p.traitor = true;
    });
    log(g, 'تبدلت أوراق المحاكمة. شيّك على ورقك.', 'consp');
    resume(g);
  }

  // ---------- الفجر والليل ----------
  // close: الكل مغمض > tra: الخونة يفتحون ويختارون > shut: يغمضون > eld: الشايب يفتح ويحمي > out: الكل يفتح
  function dark(g, name) { g.phase = name; g.votes = {}; g.sure = {}; g.stub = {}; g.mark = null; g.split = false; step(g, 'close'); }
  function step(g, name) { g.step = name; clock(g, !g.opt.secs && (name === 'tra' || name === 'eld' || name === 'look') ? FOREVER : NIGHT[name]); }
  function advance(g) {
    const dawn = g.phase === 'dawn';
    if (g.step === 'look') return step(g, 'close');
    if (g.step === 'close') return step(g, 'tra');
    if (g.step === 'tra') { // اتفقوا؟ وإذا لا، يطلع واحد من اختياراتهم
      g.split = new Set(Object.values(g.votes)).size > 1;
      g.mark = tally(g) || (pick(dawn ? g.players : alive(g).filter(p => !p.traitor)) || pick(alive(g))).id; return step(g, 'shut');
    }
    if (g.step === 'shut' && !dawn && elder(g)) return step(g, 'eld');
    if (g.step !== 'out') return step(g, 'out');
    return dawn ? endDawn(g) : endNight(g);
  }
  function startNight(g) {
    g.nightTurn = true; g.nights++; g.guard = null; g.burn.push(g.nightCard);
    log(g, 'حلّ الليل. الكل يغمض.', 'night'); dark(g, 'night');
  }
  // الإيهام: الخونة يختارون واحد منهم. ما يموت، بس يكشف ورقة كأنه نجا من اغتيال، والباقين ما يدرون
  const safeCards = p => down(p).filter(i => p.trials[i].role !== 'tra');
  const canDecoy = p => p.alive && p.traitor && down(p).length > 1 && safeCards(p).length > 0;
  const decoyed = (g, p) => g.phase === 'confess' && g.victim === p.id && p.traitor;
  function tally(g) {
    const n = {}; Object.values(g.votes).forEach(v => (n[v] = (n[v] || 0) + 1));
    const top = Math.max(0, ...Object.values(n)); return top ? pick(Object.keys(n).filter(k => n[k] === top)) : null;
  }
  function endDawn(g) {
    const t = P(g, g.mark);
    t.front.push(g.cat); fx(g, { t: 'play', k: 'cat', c: g.cat.id, by: null, to: t.id }); g.turn = g.players.indexOf(t);
    log(g, `القطة السوداء قدام ${t.name}، والدور يبدأ من عنده.`, 'cat'); phase(g, 'play');
  }
  function endNight(g) {
    g.victim = g.mark;
    if (g.guard) log(g, `الشايب حط الدرع قدام ${P(g, g.guard).name}.`, 'shield');
    g.picks = {}; phase(g, 'confess');
    if (!waiting(g).length) endConfess(g);
  }
  const exempt = (g, p) => p.id === g.guard || has(p, 'weapon');
  function endConfess(g) {
    const v = P(g, g.victim), safe = exempt(g, v), armed = has(v, 'weapon') && v.id !== g.guard;
    alive(g).forEach(p => { if (g.picks[p.id] >= 0) { log(g, `${p.name} اختار يكشف ورقة.`); reveal(g, p, g.picks[p.id]); } });
    if (won(g)) return;
    log(g, `الخونة اختاروا يغتالون ${v.name}.`, 'night');
    if (v.alive) {
      const hid = g.picks[v.id] >= 0 || v.traitor || v.char === 'lucky' && v.luck; fx(g, { t: 'raid', k: safe && !armed ? 'many' : safe || hid ? 'none' : 'one', v: rnd(5), how: armed ? 'weapon' : safe ? 'shield' : !hid ? '' : g.picks[v.id] < 0 && !v.traitor ? 'lucky' : 'card', to: v.id }); // طلقة = انقتل، تبادل نار = الشايب، غيرها = نجا بنفسه
      if (safe) log(g, armed ? `${v.name} كان معه سلاح ونجا.` : `الدرع حمى ${v.name}.`, 'shield');
      else if (g.picks[v.id] >= 0) log(g, `${v.name} حصّن نفسه بالكشف ونجا.`, 'shield');
      else if (v.char === 'lucky' && v.luck) { v.luck = false; log(g, `${v.name} محظوظ، نجا هالمرة.`, 'shield'); }
      else if (!v.traitor) kill(g, v, 'اغتالوه الخونة.');
    }
    g.guard = null; g.victim = null;
    g.burn = g.burn.filter(c => c.k !== 'night');
    g.deck = shuffle(g.deck.filter(c => c.k !== 'night').concat(g.burn)); g.deck.push(g.nightCard); g.burn = [];
    if (won(g)) return;
    log(g, 'انتهى الليل وبدأ يوم جديد.', 'dawn');
    resume(g);
  }

  // مين ننتظر؟
  function waiting(g) {
    const A = alive(g);
    switch (g.phase) {
      case 'play': return [cur(g)];
      case 'reveal': return [P(g, g.ask.by)];
      case 'consp': return A.filter(p => g.picks[p.id] === undefined);
      case 'dawn': case 'night': { const e = elder(g); return g.step === 'look' ? A.filter(p => !p.bot && !g.ready[p.id]) : g.step === 'tra' ? A.filter(p => p.traitor && !g.sure[p.id]) : g.step === 'eld' && e && !g.guard ? [e] : []; }
      case 'confess': return A.filter(p => !exempt(g, p) && g.picks[p.id] === undefined);
    }
    return [];
  }

  // ---------- لعب الأوراق ----------
  // ترجع سبب المنع، أو null إذا اللعبة صحيحة
  function why(g, p, c, t, t2, cid) {
    if (!t || !t.alive) return 'اختر لاعب حي';
    if (t === p && !(c.k === 'camel' && p.char === 'camel')) return 'ما تقدر تلعبها على نفسك';
    if (col(c) === 'red' && has(t, 'fort')) return `${t.name} عنده حصن`;
    if (c.k === 'alibi' && !points(t)) return 'ما عليه اتهامات';
    if (c.k === 'pardon' && !blues(t).some(b => !cid || b.id === cid)) return 'ما قدامه أوراق زرقاء';
    if ((c.k === 'rob' || c.k === 'arson') && (t.char === 'loner' || !t.hand.length)) return t.char === 'loner' ? `${t.name} ما تمشي عليه` : 'ما في يده ورق';
    if (c.k === 'camel' && !t.front.length) return 'ما قدامه أوراق';
    if (c.k === 'camel' || c.k === 'rob') {
      if (t2 === undefined) return null;
      if (!t2 || !t2.alive || t2 === t) return 'اختر لاعب ثاني';
      if (t2 === p) return 'ما تقدر تعطيها نفسك';
    }
    return null;
  }
  function burnPair(g, t) {
    if (t.front.filter(c => c.k === 'link').length < 2) return;
    g.burn.push(...t.front.filter(c => c.k === 'link')); t.front = t.front.filter(c => c.k !== 'link');
    log(g, `اجتمع الارتباطين عند ${t.name} وانحرقوا.`);
  }
  function play(g, p, a) {
    if (g.played && g.opt.one) fail('لعبت ورقتك في هالدور');
    if (g.drawn && p.char !== 'hasty') fail('سحبت خلاص');
    const i = p.hand.findIndex(c => c.id === a.card); if (i < 0) fail('الورقة مب معك');
    const c = p.hand[i], t = P(g, a.to), two = c.k === 'camel' || c.k === 'rob', t2 = two ? P(g, a.to2) || null : undefined;
    const no = why(g, p, c, t, t2, a.cid); if (no) fail(no);
    p.hand.splice(i, 1); g.played++; if (g.drawn || g.opt.one) g.postUsed = true; // الكتيب: العب ورقة أو أكثر. خيار one يخليها وحدة
    const name = CARDS[c.k].n; fx(g, { t: 'play', k: c.k, c: c.id, by: p.id, to: t.id, to2: t2 ? t2.id : null });
    log(g, two ? `${p.name} لعب ${name}: من ${t.name} إلى ${t2.name}.` : `${p.name} لعب ${name} على ${t.name}.`, col(c));
    let asked = false;
    if (col(c) === 'red') {
      c.v = c.k === 'evi' && p.char === 'broker' ? 4 : CARDS[c.k].v;
      t.front.push(c); asked = checkSeven(g, p, t);
    } else if (col(c) === 'blue' || c.k === 'wind') { t.front.push(c); burnPair(g, t); }
    else {
      g.burn.push(c);
      if (c.k === 'alibi') {
        let left = t.char === 'tailor' ? 99 : p.char === 'baker' ? 5 : 3;
        for (const r of t.front.filter(x => col(x) === 'red').sort((x, y) => y.v - x.v))
          if (r.v <= left) { left -= r.v; t.front.splice(t.front.indexOf(r), 1); g.burn.push(r); }
      } else if (c.k === 'pardon') {
        const b = blues(t).find(x => !a.cid || x.id === a.cid);
        t.front.splice(t.front.indexOf(b), 1); g.burn.push(b); log(g, `انحرقت "${CARDS[b.k].n}".`);
      } else if (c.k === 'arson') { g.burn.push(...t.hand); t.hand = []; }
      else if (c.k === 'rob') { t2.hand.push(...t.hand); t.hand = []; }
      else if (c.k === 'camel') { t2.front.push(...t.front); t.front = []; burnPair(g, t2); asked = checkSeven(g, p, t2); }
    }
    if (!asked && (g.postUsed || !p.hand.length)) nextTurn(g); // خلص ورق يده = خلص دوره
  }

  // كل لاعب يرتب أوراق محاكمته في دوره بس، والكل يشوف إنه حركها
  const canArrange = (g, p) => p.alive && g.phase === 'play' && cur(g) === p;
  function arrange(g, p, from, to) {
    const n = p.trials.length, ok = i => Number.isInteger(i) && i >= 0 && i < n;
    if (!canArrange(g, p)) fail('تقدر تحرك أوراقك في دورك بس'); if (!ok(from) || !ok(to) || from === to) fail('حركة غير معروفة');
    p.trials.splice(to, 0, p.trials.splice(from, 1)[0]); fx(g, { t: 'arrange', by: p.id, from, to });
    const t = `${p.name} غيّر أماكن أوراق محاكمته.`; if (g.log[g.log.length - 1].t !== t) log(g, t, 'move');
  }

  function act(g, id, a) {
    const p = P(g, id); if (!p || !p.alive) fail('ما تقدر تلعب الحين');
    if (a.t === 'order') return arrange(g, p, a.from, a.to);
    if (!waiting(g).includes(p)) fail('مب دورك');
    const mine = g.phase;
    if (mine === 'play') {
      if (a.t === 'draw') {
        if (g.played || g.drawn) fail('يا تسحب يا تلعب، مب الاثنين');
        g.drawn = true; g.drawLeft = p.char === 'story' ? 3 : 2; log(g, `${p.name} يسحب من السحابات.`); return drawOn(g);
      }
      if (a.t === 'end') { if (!g.played && !g.drawn) fail('اسحب أو العب ورقة أول'); return nextTurn(g); }
      if (a.t === 'play') return play(g, p, a);
    } else if (mine === 'reveal' && a.t === 'pick') {
      const t = P(g, g.ask.target); if (!down(t).includes(a.i)) fail('اختر ورقة مقلوبة');
      const then = g.ask.then; g.ask = null; reveal(g, t, a.i, p);
      return then === 'consp' ? startSwap(g) : resume(g);
    } else if (mine === 'consp' && a.t === 'pick') {
      if (!down(leftOf(g, p)).includes(a.i)) fail('اختر ورقة مقلوبة');
      g.picks[id] = a.i; if (!waiting(g).length) endSwap(g); return;
    } else if (mine === 'dawn' || mine === 'night') {
      if (g.step === 'look') { // الترتيب اللي حط فيه أوراقه
        if (a.t !== 'ready') fail('حط أوراقك أول');
        if (a.order) { const o = a.order; if (!Array.isArray(o) || o.length !== p.trials.length || p.trials.some((_, i) => !o.includes(i))) fail('ترتيب غير معروف'); p.trials = o.map(i => p.trials[i]); }
        g.ready[id] = true; if (!waiting(g).length) advance(g); return;
      }
      if (a.t === 'sure' && g.step === 'tra') { if (!g.votes[id]) fail('اختر ورقة أول'); g.sure[id] = true; if (!waiting(g).length) advance(g); return; }
      const t = P(g, a.to); if (!t || !t.alive) fail('اختر لاعب حي');
      if (a.t === 'vote' && g.step === 'tra') { if (g.phase === 'night' && t.traitor && !canDecoy(t)) fail('ما عنده ورقة يقدر يكشفها للإيهام'); g.votes[id] = t.id; return; }
      if (a.t === 'guard' && g.step === 'eld') { if (t === p) fail('الشايب ما يحمي نفسه'); g.guard = t.id; return advance(g); }
      fail('مب دورك');
    } else if (mine === 'confess' && a.t === 'pick') {
      if (a.i !== -1 && !down(p).includes(a.i)) fail('اختر ورقة مقلوبة');
      if (decoyed(g, p) && !safeCards(p).includes(a.i)) fail('الإيهام: لازم تكشف ورقة غير ورقة الخائن');
      g.picks[id] = a.i; if (!waiting(g).length) endConfess(g); return;
    }
    fail('حركة غير معروفة');
  }

  // ---------- البوتات ----------
  function think(g, p, lazy) {
    const others = alive(g).filter(q => q !== p);
    if (g.phase === 'dawn' || g.phase === 'night') {
      if (g.step === 'look') return { t: 'ready' };
      if (g.step === 'eld') return { t: 'guard', to: pick(others).id };
      // الخونة: كل واحد يرفع ورقة، والبوت غالباً يتبع اللاعب الحقيقي ومرات يعاند
      const mates = alive(g).filter(q => q.traitor && q !== p), human = mates.filter(q => !q.bot);
      const lead = (human.length ? human : mates).map(q => g.votes[q.id]).find(Boolean);
      if (!g.votes[p.id]) {
        g.stub[p.id] = Math.random() < .25;
        const prey = g.phase === 'dawn' ? alive(g) : alive(g).filter(q => !q.traitor && !has(q, 'weapon'));
        if (g.phase === 'night' && !lead && canDecoy(p) && Math.random() < .1) return { t: 'vote', to: p.id };
        return { t: 'vote', to: lead && !g.stub[p.id] ? lead : pick(prey.length ? prey : alive(g).filter(q => !q.traitor)).id };
      }
      if (human.some(q => !g.sure[q.id])) return null;
      if (lead && lead !== g.votes[p.id] && !g.stub[p.id]) return { t: 'vote', to: lead };
      return { t: 'sure' };
    }
    if (g.phase === 'reveal') return { t: 'pick', i: pick(down(P(g, g.ask.target))) };
    if (g.phase === 'consp') return { t: 'pick', i: pick(down(leftOf(g, p))) };
    if (g.phase === 'confess') {
      if (decoyed(g, p)) { const s = safeCards(p), inn = s.filter(i => p.trials[i].role === 'inn'); return { t: 'pick', i: pick(inn.length ? inn : s) }; }
      const ok = down(p).filter(i => p.trials[i].role === 'inn');
      return { t: 'pick', i: !lazy && !p.traitor && down(p).length > 2 && ok.length && Math.random() < .35 ? pick(ok) : -1 };
    }
    if (g.phase !== 'play') return null;
    const canDraw = !g.played && !g.drawn;
    if (lazy) return canDraw ? { t: 'draw' } : { t: 'end' };
    if (canDraw && (p.hand.length < 2 || Math.random() < (p.hand.length > 2 ? .1 : .35))) return { t: 'draw' };
    if (g.played && (g.opt.one || Math.random() < .3)) return { t: 'end' };
    const foes = others.filter(q => !(p.traitor && q.traitor));
    const moves = [];
    for (const c of p.hand) {
      const k = c.k;
      if (col(c) === 'red') foes.filter(q => !why(g, p, c, q)).forEach(q => moves.push({ w: 3 + points(q) * 2 + CARDS[k].v, a: { t: 'play', card: c.id, to: q.id } }));
      else if (k === 'camel' || k === 'rob') {
        const from = others.filter(q => !why(g, p, c, q)), to = foes;
        from.forEach(q => to.forEach(r => { if (r !== q && !why(g, p, c, q, r)) moves.push({ w: k === 'camel' ? points(q) - 2 : 1, a: { t: 'play', card: c.id, to: q.id, to2: r.id } }); }));
      } else others.filter(q => !why(g, p, c, q)).forEach(q => {
        const friend = p.traitor && q.traitor;
        const w = k === 'alibi' ? (friend ? 9 : points(q) > 4 ? 1 : 0) : k === 'pardon' ? (has(q, 'fort') && !friend ? 4 : 1)
          : k === 'fort' || k === 'weapon' ? (friend ? 6 : 1) : friend ? 0 : 2;
        moves.push({ w, a: { t: 'play', card: c.id, to: q.id } });
      });
    }
    const good = moves.filter(m => m.w > 0); let r = Math.random() * good.reduce((s, m) => s + m.w, 0);
    for (const m of good) if ((r -= m.w) <= 0) return m.a;
    return canDraw ? { t: 'draw' } : { t: 'end' };
  }

  // ---------- الغرفة: لوبي + لعبة + سوالف ----------
  class Room {
    constructor(code) { this.s = { code, host: null, members: [], opt: { hand: 0, hard: false, one: false, secs: 60 }, g: null, chat: [], c: 0, next: 1 }; }
    static from(s) { const r = new Room(''); r.s = s; return r; }
    join(name, bot) {
      const s = this.s; name = String(name || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 16);
      if (s.g) fail('اللعبة بدأت خلاص');
      if (s.members.length >= 12) fail('الغرفة مليانة');
      if (!name) fail('اكتب اسمك');
      if (s.members.some(m => m.name === name)) fail('الاسم مأخوذ في هالغرفة');
      const m = { id: 'p' + s.next++, name, bot: !!bot, on: true };
      s.members.push(m); if (!bot && !s.host) s.host = m.id; return m;
    }
    online(id, on) {
      const m = this.s.members.find(x => x.id === id); if (!m) return; m.on = on;
      const h = this.s.members.find(x => x.id === this.s.host);
      if (!h || !h.on) { const o = this.s.members.find(x => !x.bot && x.on); if (o) this.s.host = o.id; }
    }
    act(id, a) {
      const s = this.s, m = s.members.find(x => x.id === id); if (!m) fail('مب في الغرفة');
      if (!a || typeof a !== 'object') fail('حركة غير معروفة');
      const host = id === s.host, lobby = !s.g;
      switch (a.t) {
        case 'say': return this.say(m, a);
        case 'bot': if (!host || !lobby) fail('للمضيف فقط'); return void this.join(pick(BOTS.filter(b => !s.members.some(x => x.name === b))), true);
        case 'kick': if (!host || !lobby || a.id === id) fail('للمضيف فقط'); s.members = s.members.filter(x => x.id !== a.id); return;
        case 'opt': if (!host || !lobby) fail('للمضيف فقط'); if (a.hand !== undefined) s.opt.hand = a.hand === 3 ? 3 : 0; if (a.hard !== undefined) s.opt.hard = !!a.hard; if (a.one !== undefined) s.opt.one = !!a.one; if (OPTIMES.includes(a.secs)) s.opt.secs = a.secs; return;
        case 'start': if (!host || !lobby) fail('للمضيف فقط'); s.g = newGame(s.members, s.opt); return;
        case 'again': if (!host || !s.g || s.g.phase !== 'end') fail('للمضيف فقط'); s.g = null; return;
        case 'leave': this.leave(id); return;
      }
      if (!s.g) fail('اللعبة ما بدأت');
      act(s.g, id, a);
    }
    leave(id) {
      const s = this.s, m = s.members.find(x => x.id === id); if (!m) return;
      this.online(id, false);
      if (!s.g) s.members = s.members.filter(x => x !== m);
      else { m.bot = true; m.on = true; P(s.g, id).bot = true; } // بوت يكمل عنه
      if (s.host === id) { const o = s.members.find(x => !x.bot); s.host = o ? o.id : null; }
    }
    say(m, a) {
      const s = this.s, g = s.g, p = g && P(g, m.id); let text = String(a.text || '').trim().slice(0, 160); if (!text) return;
      let ch = 'all';
      if (p && g.phase !== 'end') {
        if (!p.alive) {
          if (!p.words) fail('الميت ما يتكلم لين تخلص اللعبة');
          p.words = false; text = text.split(/\s+/).slice(0, 3).join(' '); ch = 'last';
        } else if (g.phase === 'night' || g.phase === 'dawn') { if (!p.traitor || g.step !== 'tra') fail('أنت مغمض الحين'); ch = 'tra'; }
      }
      s.chat.push({ i: ++s.c, by: m.id, name: m.name, text, ch }); if (s.chat.length > 80) s.chat.shift();
    }
    // تنادى كل نص ثانية تقريباً. ترجع true إذا تغير شي
    tick() {
      const g = this.s.g; if (!g || g.phase === 'end') return false;
      const now = Date.now(); let changed = false;
      if (g.step) { // مراحل الليل تمشي لحالها، وإذا خلص الوقت أو انقطع اللي ننتظره نكمل
        const W = waiting(g), gone = W.length && W.every(p => { const m = this.s.members.find(x => x.id === p.id); return !p.bot && m && !m.on; });
        if (now > g.until || (gone && now > g.since + OFFLINE_SECONDS * 1000)) { advance(g); return true; }
      }
      if (g.phase === 'play' && !g.played && !g.drawn && !cur(g).bot && !cur(g).hand.length && now > g.since + 4000) { act(g, cur(g).id, { t: 'draw' }); return true; } // ما معه ورق: نسحب له
      for (const p of waiting(g)) {
        if (g.phase === 'end' || !waiting(g).includes(p)) break;
        const m = this.s.members.find(x => x.id === p.id), off = m && !m.on;
        if (p.bot) {
          if (!g.botAt[p.id]) { g.botAt[p.id] = now + 1500 + rnd(1700); continue; }
          if (now < g.botAt[p.id]) continue;
          if (g.phase === 'play' && !g.played && !g.drawn && Math.random() < .08) { // البوتات بعد تحرك أوراقها
            const n = p.trials.length, from = rnd(n); arrange(g, p, from, (from + 1 + rnd(n - 1)) % n); g.botAt[p.id] = now + 1800; return true;
          }
          const a = think(g, p, now > g.until); if (!a) continue;
          delete g.botAt[p.id]; const ph = g.phase; act(g, p.id, a); changed = true;
          if (a.t === 'play' && Math.random() < .16 && a.to !== p.id) this.say(m, { text: pick(SAY).replace('{t}', P(g, a.to).name) });
          if (ph !== g.phase || ph === 'play') break;
        } else if (!g.step && now > (off ? Math.min(g.until, g.since + OFFLINE_SECONDS * 1000) : g.until)) {
          act(g, p.id, think(g, p, true)); changed = true; break;
        }
      }
      return changed;
    }
    // وضع المطوّر: للتجربة ضد البوتات بس، والسيرفر ما يوصل له
    dev(id, a) {
      const s = this.s, g = s.g; if (s.code !== 'SOLO' || !g || g.phase === 'end') fail('ما يشتغل الحين');
      const p = P(g, a.to || id), day = () => { if (g.phase !== 'play') fail('هذي تشتغل بالنهار بس، خطّ المرحلة أول'); }, nid = () => (g.devId = (g.devId || 5000) + 1);
      const live = () => { if (!p.alive) fail('هاللاعب ميت'); };
      const trade = (q, i, role) => { // بدّل ورقتي بورقة من لاعب ثاني عشان يبقى العدد صحيح
        for (const o of g.players) { if (o === q || !o.alive) continue; const j = o.trials.findIndex(t => !t.up && t.role === role); if (j < 0) continue;
          [o.trials[j].role, q.trials[i].role] = [q.trials[i].role, role]; o.traitor = o.trials.some(t => t.role === 'tra'); return true; } return false; };
      switch (a.t) {
        case 'card': live(); if (!CARDS[a.k] || col({ k: a.k }) === 'black') fail('اختر ورقة'); p.hand.push({ k: a.k, id: nid() }); break;
        case 'role': {
          live(); if (g.phase !== 'play') day();
          p.trials.forEach((t, i) => { if (!t.up && t.role !== 'inn' && t.role !== a.role) trade(p, i, 'inn'); });
          let ok = true;
          if (a.role !== 'inn' && !p.trials.some(t => !t.up && t.role === a.role)) { const i = p.trials.findIndex(t => !t.up && t.role === 'inn'); ok = i >= 0 && trade(p, i, a.role); }
          p.traitor = p.trials.some(t => t.role === 'tra'); won(g); if (!ok) fail('ما فيه ورقة مقلوبة من هالنوع'); break;
        }
        case 'turn': live(); day(); Object.assign(g, { turn: g.players.indexOf(p), played: 0, drawn: false, drawLeft: 0, postUsed: false, nightTurn: false }); phase(g, 'play'); break;
        case 'night': day(); fx(g, { t: 'black', k: 'night', by: cur(g).id }); startNight(g); break;
        case 'consp': day(); fx(g, { t: 'black', k: 'consp', by: cur(g).id }); startConsp(g); break;
        case 'use': { // الأول يلعب الورقة على الثاني
          day(); const p = P(g, a.by), to = P(g, a.to); if (!p || !p.alive) fail('هاللاعب ميت'); const oth = alive(g).filter(x => x !== p && x !== to); if (!to || !CARDS[a.k] || col({ k: a.k }) === 'black') fail('اختر ورقة ولاعبين');
          const c = { k: a.k, id: nid() }, bad = why(g, p, c, to, a.k === 'camel' || a.k === 'rob' ? pick(oth) || null : undefined); if (bad) fail(bad);
          Object.assign(g, { turn: g.players.indexOf(p), played: 0, drawn: false, drawLeft: 0, postUsed: false, nightTurn: false }); phase(g, 'play');
          p.hand.push(c); play(g, p, { card: c.id, to: to.id, to2: (oth.find(x => x.id === a.to2) || pick(oth) || {}).id }); break;
        }
        case 'acc': live(); day(); while (points(p) < need(p) - 1) p.front.push({ k: 'acc', v: 1, id: nid() }); break;
        case 'kill': live(); day(); kill(g, p, 'بوضع المطوّر.'); if (!won(g) && !cur(g).alive) nextTurn(g); break;
        case 'slay': { // لاعب يقتل لاعب على طول
          live(); day(); const by = P(g, a.by); if (!by || by === p || !by.alive) fail('اختر لاعبين مختلفين وعايشين'); fx(g, { t: 'exec', by: by.id, to: p.id }); kill(g, p, `قتله ${by.name} بوضع المطوّر.`); if (!won(g) && !cur(g).alive) nextTurn(g); break;
        }
        case 'link': {
          live(); const q = P(g, a.by); if (!q || q === p || !q.alive) fail('اختر لاعبين مختلفين وعايشين'); g.players.forEach(x => (x.front = x.front.filter(c => c.k !== 'link'))); for (const x of [p, q]) x.front.push({ k: 'link', id: nid() }); log(g, `${q.name} و${p.name} صاروا مربوطين.`); break;
        }
        case 'skip':
          if (g.step) advance(g); else { const ph = g.phase; for (const q of waiting(g)) if (g.phase === ph && waiting(g).includes(q)) { act(g, q.id, think(g, q, true)); if (ph === 'play') break; } } break;
        case 'be': { // العب مكان لاعب ثاني
          const set = (i, bot) => { P(g, i).bot = bot; s.members.find(m => m.id === i).bot = bot; }; if (p.id !== id) set(id, true); set(p.id, false); s.host = p.id; g.botAt = {}; break;
        }
        case 'auto': { const m = s.members.find(x => x.id === id), q = P(g, id); q.bot = m.bot = !!a.on; g.botAt = {}; break; }
        default: fail('حركة غير معروفة');
      }
    }
    view(id, peek) {
      const s = this.s, g = s.g;
      peek = peek && s.code === 'SOLO';
      const v = { code: s.code, me: id, host: s.host, opt: s.opt, members: s.members.map(m => ({ id: m.id, name: m.name, bot: m.bot, on: m.on })), g: null };
      const p = g && P(g, id), end = g && g.phase === 'end', after = g && p && p.traitor && g.mark && (g.step === 'shut' || (g.phase === 'dawn' && g.step === 'out'));
      const eyes = !g || !g.step ? null : !p || !p.alive ? 'dead' : g.step === 'look' ? 'look' : g.step === 'tra' && p.traitor ? 'red' : after ? 'mark' : g.step === 'eld' && elder(g) === p ? 'blue' : 'shut';
      const sees = p && (!p.alive || end || eyes === 'red' || eyes === 'mark');
      v.chat = s.chat.filter(c => c.ch !== 'tra' || sees);
      if (!g) return v;
      const W = waiting(g), secret = g.phase === 'dawn' || g.phase === 'night', eld = elder(g);
      v.g = {
        phase: g.phase, turn: cur(g).id, left: Math.max(0, g.until - Date.now()), deck: g.deck.length, burn: g.burn.length,
        top: g.burn.length ? g.burn[g.burn.length - 1].k : null, winner: g.winner, log: g.log.slice(-50), fx: g.fx || [], nights: g.nights,
        played: g.played, drawn: g.drawn, ask: g.ask || null, wait: secret ? [] : W.map(q => q.id), my: !!p && W.includes(p),
        guard: g.phase === 'confess' ? g.guard : null, votes: secret && sees ? g.votes : null, sure: secret && sees ? g.sure : null, mark: secret && sees ? g.mark : null, split: !!(secret && sees && g.split), step: g.step, eyes,
        voted: p && secret ? g.votes[id] || null : null, isElder: !!p && eld === p, decoy: !!p && decoyed(g, p), canArrange: !!p && canArrange(g, p), canGuard: eyes === 'blue', guarded: p && eld === p ? g.guard : null,
        leftOf: p && p.alive ? leftOf(g, p).id : null,
        players: g.players.map(q => ({
          id: q.id, name: q.name, bot: q.bot, on: (s.members.find(m => m.id === q.id) || { on: true }).on, char: q.char, alive: q.alive, hand: q.hand.length,
          front: q.front.slice(), points: points(q), need: need(q), traitor: sees || peek || q === p ? q.traitor : null, cards: peek ? q.hand : null, canDecoy: !!(secret && sees && canDecoy(q)),
          trials: q.trials.map(t => ({ up: t.up, role: t.up || q === p || end || peek ? t.role : null })),
        })),
        got: p && p.got !== undefined ? { i: p.got, lost: p.lost } : null, ready: !!(p && g.ready && g.ready[id]),
        hand: p ? p.hand.slice() : [], words: !!p && p.words,
      };
      return v;
    }
  }

  return { Room, CARDS, CHARS, ROLES, _: { newGame, act, waiting, think, alive, down, why } };
});
