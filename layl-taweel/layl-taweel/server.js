/* سيرفر لعبة «الليل الطويل». ما يحتاج أي مكتبات: node server.js
   اللعبة كلها تنحسب هنا، وكل لاعب يوصله اللي يحق له يشوفه بس. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), zlib = require('zlib');
const { Room } = require('./engine.js');

const PORT = +process.env.PORT || 3000;
const MAX_ROOMS = 300, GRACE = 8000, LOBBY_GONE = 90000, EMPTY_ROOM = 10 * 60000; // مهلة تحديث الصفحة، طرد المنقطع من اللوبي، حذف الغرفة الفاضية
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// ---------- ملفات الموقع: هذي بس اللي تنفتح ----------
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }, files = {};
for (const f of ['index.html', 'engine.js', 'art.js', 'scene.js', 'retro.css']) {
  const raw = fs.readFileSync(path.join(__dirname, f));
  files['/' + f] = { raw, gz: zlib.gzipSync(raw), type: TYPES[path.extname(f)] + '; charset=utf-8', tag: '"' + crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16) + '"' };
}
files['/'] = files['/index.html'];

// ---------- الغرف ----------
const rooms = new Map(); // code -> { room, tokens: token->id, streams: id->Set, gone: id->وقت الانقطاع, hold, seen, empty }
const newCode = () => { for (;;) { let c = ''; for (let i = 0; i < 5; i++) c += LETTERS[crypto.randomInt(LETTERS.length)]; if (!rooms.has(c)) return c; } };
const bad = (msg, status = 400) => { throw Object.assign(new Error(msg), { rule: true, status }); };
const seat = (r, m) => { const token = crypto.randomBytes(18).toString('hex'); r.tokens.set(token, m.id); r.gone.set(m.id, Date.now()); return { code: r.room.s.code, token }; };
function who(b) {
  const r = rooms.get(String(b.code || '').toUpperCase()), id = r && r.tokens.get(String(b.token || ''));
  if (!id || !r.room.s.members.some(m => m.id === id)) bad('هالغرفة انتهت', 404);
  return { r, id };
}

// كم ياخذ عرض الحدث عند اللاعبين. السيرفر ينتظره عشان وقت الدور ما يضيع في الأنيميشن
const SLOW = ['rob', 'camel', 'arson'], RED = ['acc', 'evi', 'wit'];
const showTime = e => e.t === 'play' ? RED.includes(e.k) ? 1500 : SLOW.includes(e.k) ? 5000 : 3600 : { draw: 600, black: 3400, flip: 4600, raid: 9000, swap: 3500 }[e.t] || 0;
function pace(r) {
  const g = r.room.s.g; if (!g) { r.seen = 0; r.hold = 0; r.dead = 0; return; }
  const fx = g.fx || [], last = fx.length ? fx[fx.length - 1].i : 0; if (last < r.seen) r.seen = 0;
  const dead = g.players.filter(p => !p.alive).length, died = Math.max(0, dead - (r.dead || 0)); r.dead = dead; // مشهد القتل
  const ms = Math.min(22000, fx.filter(e => e.i > r.seen).reduce((n, e) => n + showTime(e), died ? 5000 + died * 3000 : 0)); r.seen = last; if (!ms) return;
  const now = Date.now(), add = Math.max(0, now + ms - Math.max(now, r.hold)); r.hold = Math.max(r.hold, now + ms); g.since += add; g.until += add; for (const k in g.botAt) g.botAt[k] += add;
}
function push(r) {
  pace(r);
  for (const [id, set] of r.streams) if (set.size) {
    if (!r.room.s.members.some(m => m.id === id)) { for (const res of set) res.end(); r.streams.delete(id); continue; }
    const data = `data: ${JSON.stringify(r.room.view(id))}\n\n`; for (const res of set) res.write(data);
  }
}
setInterval(() => {
  const now = Date.now();
  for (const [code, r] of rooms) {
    try {
      let changed = false;
      for (const [id, t] of r.gone) {
        const m = r.room.s.members.find(x => x.id === id); if (!m) { r.gone.delete(id); continue; }
        if (m.on && now - t > GRACE) { r.room.online(id, false); changed = true; }
        if (!r.room.s.g && now - t > LOBBY_GONE) { r.room.leave(id); r.gone.delete(id); changed = true; }
      }
      if ([...r.streams.values()].some(s => s.size)) r.empty = now; else if (now - r.empty > EMPTY_ROOM) { rooms.delete(code); continue; }
      if (now >= r.hold && r.room.tick()) changed = true;
      if (changed) push(r);
    } catch (e) { console.error('room', code, e); }
  }
}, 250).unref();
setInterval(() => { for (const r of rooms.values()) for (const s of r.streams.values()) for (const res of s) res.write(': \n\n'); }, 20000).unref();

// ---------- الطلبات ----------
const body = req => new Promise((ok, no) => { let s = ''; req.setEncoding('utf8'); req.on('data', c => { s += c; if (s.length > 4096) { no(Object.assign(new Error('طلب كبير'), { rule: true, status: 413 })); req.destroy(); } }); req.on('end', () => { try { const j = JSON.parse(s || '{}'); ok(j && typeof j === 'object' ? j : {}); } catch { no(Object.assign(new Error('طلب غير مفهوم'), { rule: true, status: 400 })); } }); req.on('error', no); });
const json = (res, status, o) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };

const api = {
  ping: () => ({ online: true }),
  create(b) {
    if (rooms.size >= MAX_ROOMS) bad('السيرفر مليان الحين، جرب بعد شوي', 503);
    const code = newCode(), r = { room: new Room(code), tokens: new Map(), streams: new Map(), gone: new Map(), hold: 0, seen: 0, empty: Date.now() };
    const m = r.room.join(b.name); rooms.set(code, r); return seat(r, m);
  },
  join(b) {
    const r = rooms.get(String(b.code || '').trim().toUpperCase()); if (!r) bad('ما لقينا غرفة بهالكود', 404);
    const s = seat(r, r.room.join(b.name)); push(r); return s;
  },
  act(b) {
    const { r, id } = who(b), a = b.a; if (a && a.t === 'say' && !String(a.text || '').trim()) return {}; // فحص اتصال بس
    r.room.act(id, a); push(r); return {};
  },
};
function stream(req, res, q) {
  const { r, id } = who({ code: q.get('code'), token: q.get('token') });
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' }); res.write('retry: 1500\n\n');
  if (!r.streams.has(id)) r.streams.set(id, new Set()); const set = r.streams.get(id); set.add(res); r.gone.delete(id); r.room.online(id, true); push(r);
  req.on('close', () => { set.delete(res); if (!set.size) r.gone.set(id, Date.now()); });
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x'), f = Object.hasOwn(files, u.pathname) && files[u.pathname];
    if (req.method === 'GET' || req.method === 'HEAD') {
      if (u.pathname === '/api/stream' && req.method === 'GET') return stream(req, res, u.searchParams);
      if (u.pathname === '/health') return json(res, 200, { ok: true });
      if (!f) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('الصفحة غير موجودة'); }
      const h = { 'Content-Type': f.type, 'Cache-Control': 'no-cache', ETag: f.tag, Vary: 'Accept-Encoding', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
      if (req.headers['if-none-match'] === f.tag) { res.writeHead(304, h); return res.end(); }
      const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || ''); if (gz) h['Content-Encoding'] = 'gzip'; res.writeHead(200, h); return res.end(req.method === 'HEAD' ? undefined : gz ? f.gz : f.raw);
    }
    const name = u.pathname.startsWith('/api/') ? u.pathname.slice(5) : '';
    if (req.method !== 'POST' || !Object.hasOwn(api, name)) return json(res, 404, { error: 'غير موجود' });
    json(res, 200, api[name](await body(req)));
  } catch (e) {
    if (!e.rule) console.error(e); if (!res.headersSent) json(res, e.status || (e.rule ? 400 : 500), { error: e.rule ? e.message : 'صار خطأ في السيرفر' }); else res.end();
  }
});
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  الليل الطويل شغالة\n  على جهازك:  http://localhost:${PORT}`);
  if (!process.env.PORT) for (const L of Object.values(os.networkInterfaces())) for (const a of L) if (a.family === 'IPv4' && !a.internal) console.log(`  لربعك على نفس الواي فاي:  http://${a.address}:${PORT}`);
  console.log('');
});
