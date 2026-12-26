/* جو اللعبة: غرفة ثري دي على طريقة البلايستيشن الأول (WebGL خام، بدون مكتبات)
   دقة منخفضة + رؤوس ترجف + خامات تنزلق + ألوان ١٥ بت منقطة.
   إحداثيات العالم بالبكسل: x يمين، y فوق الطاولة، z باتجاهك. ونفس زاوية الكاميرا يستخدمها CSS للوحة #board. */
(function (root) {
  'use strict';
  const cv = document.createElement('canvas'); cv.id = 'world'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  const Scene = root.Scene = { ok: !!gl, mood() {}, jolt() {}, seats() {}, look() {}, portrait: null };
  if (!gl) return;
  document.body.prepend(cv);

  // ---------- المظلل ----------
  const VS = `attribute vec3 p,n,c;attribute vec3 t;uniform mat4 M;uniform vec4 K;uniform vec3 O;uniform vec2 R,G;uniform float X;
  uniform vec4 L[3];uniform vec3 C[3];uniform vec3 A;uniform vec3 F;varying vec3 vc;varying vec3 vt;varying float vi,vf;
  void main(){vec4 w=M*vec4(p,1.);vec3 N=normalize((M*vec4(n,0.)).xyz);float d=-w.z;
   float up=O.y-O.z+d*K.x+w.y*K.y,z=K.z+K.w+d*K.y-w.y*K.x;
   vec3 l=A;for(int i=0;i<3;i++){vec3 v=L[i].xyz-w.xyz;float q=length(v)/L[i].w;l+=C[i]*(max(0.,dot(N,normalize(v)))*.75+.25)/(1.+q*q*3.);}
   float s=floor(t.z/10.+.01);vi=t.z-s*10.;vc=s>.5?c:c*l;vf=s>.5?0.:clamp((z-F.x)/(F.y-F.x),0.,1.);
   vec4 o=vec4((w.x-X)*2.*K.z/R.x+z*(2.*O.x/R.x-1.),z*(1.-2.*O.y/R.y)+up*2.*K.z/R.y,0.,z);
   vec2 g=G*.5;o.xy=floor(o.xy/o.w*g+.5)/g*o.w;o.z=z>8.?(z/6000.*2.-1.)*z:-2.*abs(z);gl_Position=o;vt=vec3(t.xy*z,z);}`;
  const FS = `precision mediump float;varying vec3 vc,vt;varying float vi,vf;uniform sampler2D T;uniform vec3 B;uniform float Z;
  float by(vec2 p){p=mod(p,4.);float x=p.x,y=p.y;vec2 a=mod(p,2.),b=floor(p/2.);return (4.*(a.x*2.+a.y*3.-4.*a.x*a.y)+(b.x*2.+b.y*3.-4.*b.x*b.y))/16.;}
  void main(){if(Z<.99&&by(gl_FragCoord.xy)>=Z)discard;vec2 u=fract(vt.xy/vt.z);float i=floor(vi+.5);vec4 x=texture2D(T,(vec2(mod(i,4.),floor(i/4.))+u*.98+.01)/vec2(4.,2.));
   if(x.a<.5)discard;vec3 c=mix(vc*x.rgb,B,vf);c=floor(c*31.+by(gl_FragCoord.xy))/31.;gl_FragColor=vec4(c,1.);}`;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { Scene.ok = false; cv.remove(); return; }
  gl.useProgram(pr); gl.enable(gl.DEPTH_TEST);
  const U = k => U[k] || (U[k] = gl.getUniformLocation(pr, k)), at = ['p', 'n', 'c', 't'].map(k => gl.getAttribLocation(pr, k)); at.forEach(a => gl.enableVertexAttribArray(a));

  // ---------- الخامات: ٨ مربعات ٦٤ بكسل ----------
  let tx; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    const noise = (ox, oy, lo, hi, s = 2) => { for (let i = 0; i < 64; i += s) for (let j = 0; j < 64; j += s) { const v = lo + rnd() * (hi - lo) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(ox + i, oy + j, s, s); } };
    noise(0, 0, 225, 255);                                             // 0 سادة
    noise(64, 0, 190, 225, 1);                                         // 1 خشب
    for (let i = 0; i < 64; i++) { const v = 150 + 60 * Math.sin(i * .9) + rnd() * 40 | 0; x.fillStyle = `rgba(${v},${v},${v},.55)`; x.fillRect(64, i, 64, 1); }
    x.fillStyle = '#222'; for (const y of [0, 16, 32, 48]) { x.fillRect(64, y, 64, 1); x.fillRect(64 + (y * 37 % 60), y, 1, 16); } 
    x.fillStyle = '#4448'; for (let i = 0; i < 9; i++) x.fillRect(64 + rnd() * 56, rnd() * 62, 5 + rnd() * 8, 1);
    x.fillStyle = '#7a1f22'; x.fillRect(128, 0, 64, 64);               // 2 سدو
    for (let r = 0; r < 4; r++) { x.fillStyle = r % 2 ? '#d8bf8c' : '#1a0c0c'; x.fillRect(128, r * 16, 64, 3); for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) { x.fillStyle = (i + r) % 2 ? '#d8bf8c' : '#c4622a'; x.fillRect(128 + i * 8 + k, r * 16 + 5 + k * 2, 8 - 2 * k, 2); } }
    noise(192, 0, 170, 235, 4); x.fillStyle = '#5558'; for (let i = 0; i < 14; i++) x.fillRect(192 + rnd() * 58, rnd() * 60, 2 + rnd() * 6, 1 + rnd() * 3); // 3 طين
    noise(0, 64, 200, 235, 1); x.fillStyle = '#0002'; for (let i = 0; i < 64; i += 4) x.fillRect(i, 64, 1, 64);   // 4 قماش
    x.fillStyle = '#efe6d2'; x.fillRect(64, 64, 64, 64); x.fillStyle = '#a3221c'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillRect(64 + i * 8, 64 + j * 8, 4, 4); x.fillRect(68 + i * 8, 68 + j * 8, 4, 4); } // 5 شماغ
    noise(128, 64, 200, 240, 4);                                       // 6 نقش نجدي مثلثات
    x.fillStyle = '#1a0d08'; for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) x.fillRect(128 + i * 16 + k + 1, 84 + 12 - k * 2, 14 - 2 * k, 2);
    noise(192, 64, 90, 255, 4);                                        // 7 حجر
    tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  }

  // ---------- بناء المجسمات ----------
  const rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 1.25);
  function mesh() {
    const v = [], m = {
      quad(q, col, o = {}) { // o.tile, o.uv مقاس الخامة, o.out نقطة نبعد عنها, o.lit=0 يضوي بنفسه
        const [a, b, c, d] = q, s = (i, j) => [0, 1, 2].map(k => j[k] - i[k]), e = s(a, c), f = s(b, d);
        let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const g = Math.hypot(...n) || 1; n = n.map(k => k / g);
        if (o.out && [0, 1, 2].reduce((t, k) => t + n[k] * ((a[k] + b[k] + c[k] + d[k]) / 4 - o.out[k]), 0) < 0) n = n.map(k => -k);
        const [u, w] = o.uv || [1, 1], [u0, w0] = o.uv0 || [0, 0], C = typeof col === 'string' ? rgb(col) : col, t = (o.tile || 0) + (o.lit === 0 ? 10 : 0), U = [[u0, w0], [u0 + u, w0], [u0 + u, w0 + w], [u0, w0 + w]];
        for (const i of [0, 1, 2, 0, 2, 3]) v.push(...q[i], ...n, ...C, ...U[i], t); return m;
      },
      grid(o0, ax, by, nx, ny, col, o = {}) { // سطح كبير مقسم عشان الإضاءة والخامة
        const P = (i, j) => [0, 1, 2].map(k => o0[k] + ax[k] * i / nx + by[k] * j / ny), [u, w] = o.uv || [1, 1];
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) m.quad([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], col, { ...o, uv: [u / nx, w / ny], uv0: [u / nx * i % 1, w / ny * j % 1] }); return m;
      },
      box(x, y, z, w, h, d, col, o = {}) { // مركزه x,z وقاعدته y
        const X = [x - w / 2, x + w / 2], Y = [y, y + h], Z = [z - d / 2, z + d / 2], p = (i, j, k) => [X[i], Y[j], Z[k]], out = [x, y + h / 2, z];
        for (const q of [[p(0, 1, 1), p(1, 1, 1), p(1, 0, 1), p(0, 0, 1)], [p(0, 1, 0), p(1, 1, 0), p(1, 0, 0), p(0, 0, 0)], [p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], [p(0, 1, 0), p(0, 1, 1), p(0, 0, 1), p(0, 0, 0)], [p(1, 1, 0), p(1, 1, 1), p(1, 0, 1), p(1, 0, 0)]]) m.quad(q, col, { ...o, out }); return m;
      },
      turn(x, y, z, prof, col, o = {}) { // جسم مخروط: prof = [[ارتفاع، نصف عرض، نصف عمق]]
        const n = o.n || 8, a0 = o.a0 || 0, a1 = o.a1 || Math.PI * 2, P = (r, a) => [x + r[1] * Math.sin(a), y + r[0], z + r[2] * Math.cos(a)];
        for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; m.quad([P(prof[j], a), P(prof[j], b), P(prof[j + 1], b), P(prof[j + 1], a)], col, { ...o, out: [x, y + (prof[j][0] + prof[j + 1][0]) / 2 - .01, z], uv: o.uv ? [o.uv[0] / n, o.uv[1] / (prof.length - 1)] : [.5, .5] }); }
        return m;
      },
      done() { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return { b, n: v.length / 12 }; },
    };
    return m;
  }
  function draw(g, M) {
    gl.bindBuffer(gl.ARRAY_BUFFER, g.b); [0, 12, 24, 36].forEach((o, i) => gl.vertexAttribPointer(at[i], 3, gl.FLOAT, false, 48, o));
    gl.uniformMatrix4fv(U('M'), false, M); gl.drawArrays(gl.TRIANGLES, 0, g.n);
  }
  function mat(x = 0, y = 0, z = 0, s = 1, yaw = 0, pitch = 0, roll = 0, sy = 1) { // إزاحة · دوران · حجم
    const a = Math.sin(yaw), b = Math.cos(yaw), c = Math.sin(pitch), d = Math.cos(pitch), e = Math.sin(roll), f = Math.cos(roll);
    // R = Rx(pitch) Ry(yaw) Rz(roll)
    return new Float32Array([s * b * f, s * (d * e + c * a * f), s * (c * e - d * a * f), 0, -s * sy * b * e, s * sy * (d * f - c * a * e), s * sy * (c * f + d * a * e), 0, s * a, -s * c * b, s * d * b, 0, x, y, z, 1]);
  }

  // ---------- الشخص: راس ولبس، وحدة القياس ≈ عُشر الراس ----------
  function folk(o) {
    const m = mesh(), skin = o.skin || (o.pale ? '#b9b3a2' : '#b0784f'), ink = '#1a0f0c', pi = Math.PI, robe = o.robe, cl = o.cloth, ct = o.head === 'shemagh' ? 5 : 4;
    m.turn(0, 0, 0, [[-22, 15, 8], [-13.5, 12.5, 6.8], [-9.6, 8, 5], [-7, 3, 3.2]], robe, { tile: 4, n: 10, uv: [4, 3] });
    if (o.sit) m.turn(0, 0, 0, [[-o.sit, 14, 9], [-22, 15, 8]], robe, { tile: 4, n: 8, uv: [4, 3] });
    m.turn(0, 0, 0, [[-9, 2.6, 2.6], [-4, 2.4, 2.4]], skin, { n: 6 });
    if (o.bisht) for (const s of [-1, 1]) m.quad([[s * 1.2, -8, 5.2], [s * 2.6, -8, 5.2], [s * 5, -22, 9.4], [s * 3.4, -22, 9.4]], o.hollow ? '#8a6434' : '#d99a35', { out: [0, -15, 0] });
    else m.quad([[-1.6, -7.6, 4.4], [1.6, -7.6, 4.4], [.5, -13, 7.6], [-.5, -13, 7.6]], '#d8cba8', { out: [0, -10, 0] });
    m.turn(0, 0, 0, [[-5.6, 1.5, 2], [-4.4, 2.8, 3.2], [-1.6, 3.7, 4], [1.5, 4, 4.2], [4, 3.7, 4], [6, 1.6, 2]], skin, { n: 10 });
    m.quad([[-.45, 1.4, 4.1], [.45, 1.4, 4.1], [1, -1.3, 5.7], [-1, -1.3, 5.7]], skin, { out: [0, 0, 0] });
    for (const s of [-1, 1]) m.quad([[s * .45, 1.4, 4.1], [s * 1.1, 0, 4], [s * 1.3, -1.5, 4], [s * 1, -1.3, 5.7]], skin, { out: [0, 0, 0] });
    m.quad([[-1, -1.3, 5.7], [1, -1.3, 5.7], [1.2, -1.7, 4], [-1.2, -1.7, 4]], '#5a3322', { out: [0, 2, 3] });
    for (const s of [-1, 1]) { // العيون والحواجب
      const x = s * 1.85, sq = (a, b, w, h, z, c, k) => m.quad([[a - w, b + h, z], [a + w, b + h, z], [a + w, b - h, z], [a - w, b - h, z]], c, { out: [0, 0, 0], lit: k });
      sq(x, .75, 1.15, .95, 4.02, '#3c2016');
      if (!o.hollow) { if (o.shut || (o.wink && s > 0)) sq(x, .5, .95, .2, 4.1, ink); else { sq(x, .7, .95, .55, 4.08, o.pale ? '#e8f0e0' : '#e9dcc0'); sq(x + (o.look || 0), .7, .42, .55, 4.16, ink); } }
      m.quad([[x - 1.2, 2 + s * -.0 + (s > 0 ? -.2 : .3), 4.35], [x + 1.2, 2 + (s > 0 ? .3 : -.2), 4.35], [x + 1.2, 1.5 + (s > 0 ? .3 : -.2), 4.45], [x - 1.2, 1.5 + (s > 0 ? -.2 : .3), 4.45]], o.beard && o.beard > '#7' ? o.beard : ink, { out: [0, 0, 0] });
      if (o.specs) for (const [dx, dy, w, h] of [[0, 1.3, 1.5, .18], [0, -1.3, 1.5, .18], [-1.5, 0, .18, 1.4], [1.5, 0, .18, 1.4]]) sq(x + dx * .95, .7 + dy, w, h, 4.7, '#d99a35');
    }
    if (o.scar) m.quad([[2.5, -.6, 4.05], [2.9, -.6, 4.05], [3.3, -3, 3.8], [2.9, -3, 3.8]], '#6d2418', { out: [0, 0, 0] });
    if (o.beard) {
      m.turn(0, 0, .1, [[-9 + (o.young ? 2 : 0), .5, 2], [-6.8, 2.4, 3.6], [-4.4, 3.4, 4.1], [-2.7, 3.95, 4.35]], o.beard, { n: 10, tile: 4 });
      m.turn(0, 0, .1, [[-2.7, 4, 4.3], [1.2, 4.1, 3.6]], o.beard, { n: 3, a0: .95, a1: 1.9 }); m.turn(0, 0, .1, [[-2.7, 4, 4.3], [1.2, 4.1, 3.6]], o.beard, { n: 3, a0: -1.9, a1: -.95 });
    }
    m.box(0, -3.5, 4.2, 2, .45, .6, '#3d130e');
    if (o.beard || o.stache) for (const s of [-1, 1]) m.quad([[0, -1.8, 4.95], [s * 1.4, -1.9, 4.8], [s * 2.6, -3.1, 4.3], [0, -2.8, 4.95]], o.stache || o.beard, { out: [0, 0, 0] });
    if (o.head === 'cap') m.turn(0, 0, -.2, [[2.6, 4.3, 4.5], [6, 4, 4.2], [6.9, 3, 3.2], [7, 0, 0]], cl, { n: 10, tile: 6, uv: [3, 3] });
    else if (o.head === 'turban') { m.turn(0, 0, -.2, [[2.4, 4.2, 4.4], [3.4, 5.4, 5.5], [5.4, 5.5, 5.6], [7.2, 4, 4.2], [8, 1.5, 1.6], [8, 0, 0]], cl, { n: 10, tile: 4, uv: [3, 5] }); m.quad([[-4.6, 3.4, 3.4], [4.8, 6.4, 3.2], [4.8, 5.4, 3.7], [-4.6, 2.4, 3.8]], ink, { out: [0, 0, 0] }); m.quad([[4, 3, -1], [5.4, 3, -2.4], [6.4, -9, 1], [4, -9, 3]], cl, { tile: 4, out: [0, 0, 0] }); }
    else {
      const w = o.head === 'hood' ? 1.12 : 1;
      m.turn(0, 0, -.2, [[2.9, 4.5 * w, 4.7 * w], [5.4, 4.3 * w, 4.6 * w], [7.1, 2.6 * w, 2.9 * w], [7.5, 0, 0]], cl, { n: 10, tile: ct, uv: [3, 2] });
      m.turn(0, 0, -.4, [[4.2, 4.6 * w, 4.8 * w], [0, 5.3 * w, 5 * w], [-5, 6.3, 5.4], [-10.5, 8.6, 6.4]], cl, { n: 9, a0: .82, a1: 2 * pi - .82, tile: ct, uv: [3, 3] });
      m.turn(0, 0, -.4, [[4.2, 4.2 * w, 4.4 * w], [0, 4.7 * w, 4.4 * w], [-5, 5.6, 4.8], [-10, 7.6, 5.6]], cl, { n: 9, a0: .8, a1: 2 * pi - .8, tile: ct, uv: [3, 3] });
      if (o.head !== 'hood') for (const y of [3.7, 4.7]) m.turn(0, 0, -.2, [[y, 4.75, 4.95], [y + .35, 5, 5.2], [y + .75, 4.6, 4.8]], ink, { n: 10 });
    }
    return m.done();
  }

  // ---------- إعداد اللقطة ----------
  function shot(w, h, W, H, cam, look) { // w,h دقة الرسم. W,H مقاس الشاشة بالبكسل
    gl.viewport(0, 0, w, h); gl.uniform2f(U('R'), W, H); gl.uniform2f(U('G'), w, h); gl.uniform4f(U('K'), Math.cos(cam.th), Math.sin(cam.th), cam.P, cam.dz || 0); gl.uniform1f(U('X'), cam.cx || 0); gl.uniform3f(U('O'), cam.ox, cam.oy, cam.yb);
    gl.uniform4fv(U('L[0]'), look.l.flat()); gl.uniform3fv(U('C[0]'), look.c.flat()); gl.uniform3fv(U('A'), look.a); gl.uniform3fv(U('B'), look.b); gl.uniform3f(U('F'), look.f[0], look.f[1], 0);
    gl.uniform1f(U('Z'), 1); gl.clearColor(...look.b, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  // صورة الشخصية: ٤ لقطات جنب بعض يحركها CSS
  Scene.portrait = (o, bg) => {
    const w = 64, h = 80, c = document.createElement('canvas'); c.width = w * 4; c.height = h; const x = c.getContext('2d'), B = rgb(bg).map(k => k * .3);
    cv.width = w; cv.height = h;
    [[-.32, 0, .15], [-.12, 0, 0], [.14, 0, -.15], [.02, 1, 0]].forEach(([yaw, shut, look], i) => {
      const g = folk({ ...o, shut, look });
      shot(w, h, w, h, { th: Math.PI / 2, P: 240, ox: w / 2, oy: h / 2, yb: h / 2 + 3 }, { l: [[-50, 60, 90, 130], [70, -30, 30, 90], [0, 60, -60, 90]], c: [[2.3, 1.75, 1.1], [.6, .22, .1], rgb(bg).map(k => k * 1.6)], a: [.16, .13, .13], b: B, f: [9e3, 1e4] });
      draw(g, mat(0, 0, 0, 3.05, yaw)); gl.deleteBuffer(g.b); x.drawImage(cv, i * w, 0);
    });
    return c;
  };

  // ---------- الغرفة ----------
  let room, rkey = '', narr, hand, flame, eyeG; const st = { mode: 'home', dark: 0, look: 0, red: 0 }, cur = { dark: 0, look: 0, red: 0, jolt: 0 };
  function build(W, H, S, home, x0, far) { // W عرض اللوحة، H طولها، S مقياس الأثاث
    if (room) gl.deleteBuffer(room.b);
    const m = mesh(), near = home ? 60 : 420, T = 190 * S;
    m.grid([-x0, 0, far], [2 * x0, 0, 0], [0, 0, near - far], 18, 16, '#6b4227', { tile: 1, uv: [Math.max(2, Math.round(2 * x0 / T)), Math.max(2, Math.round((near - far) / T))], out: [0, -9e3, 0] });
    m.grid([-x0, 0, far], [2 * x0, 0, 0], [0, -34 * S, 0], 12, 1, '#4a2a18', { tile: 1, uv: [5, .4], out: [0, 0, 0] });
    for (const s of [-1, 1]) m.grid([s * x0, 0, far], [0, 0, near - far], [0, -34 * S, 0], 10, 1, '#4a2a18', { tile: 1, uv: [5, .4], out: [0, 0, far / 2] });
    // مفرش سدو على طرف الطاولة البعيد
    m.grid([-x0 * .62, 1.5, far + 4], [x0 * 1.24, 0, 0], [0, 0, (home ? 88 : 46) * S], 10, 2, '#c9a58c', { tile: 2, uv: [Math.round(x0 * 1.24 / (88 * S)), 1], out: [0, -9e3, 0] });
    if (home) m.grid([-x0 * .3, 1.5, far + 92 * S], [x0 * .6, 0, 0], [0, 0, H + 60], 4, 10, '#c9a58c', { tile: 2, uv: [2, 6], out: [0, -9e3, 0] });
    // الجدار والأرض
    const wz = far - Math.max(330 * S, 440), RW = Math.max(W * 1.9, 1500 * S), fl = -300 * S, top = 760 * S;
    m.grid([-RW / 2, top, wz], [RW, 0, 0], [0, fl - top, 0], 14, 8, '#8a5a3a', { tile: 3, uv: [8, 5], out: [0, 0, wz - 99] });
    m.grid([-RW / 2, fl, wz], [RW, 0, 0], [0, 0, 1200 * S + H], 12, 10, '#5a3222', { tile: 2, uv: [10, 9], out: [0, -9e4, 0] });
    m.grid([-RW / 2, 330 * S, wz + 3], [RW, 0, 0], [0, -70 * S, 0], 14, 1, '#d9b384', { tile: 6, uv: [14, 1], out: [0, 0, wz - 99] });
    for (const x of [-430, -230, 230, 430]) { m.box(x * S, 60 * S, wz + 6, 84 * S, 150 * S, 10, '#1a0c08'); m.quad([[x * S, 262 * S, wz + 11], [(x + 42) * S, 210 * S, wz + 11], [(x - 42) * S, 210 * S, wz + 11], [(x - 42) * S, 210 * S, wz + 11]], '#1a0c08'); }
    for (const x of [-560, 560, -330, 330]) m.box(x * S, fl, wz + 40 * S, 34 * S, top - fl, 34 * S, '#4b2a1a', { tile: 1, uv: [.3, 4] });
    // على الطاولة: شمعتين ودلة وفناجيل وجمجمة ناقة صغيرة
    const cz = far + (home ? 44 : 27) * S;
    for (const [x, h, r] of cand(x0, S)) { m.turn(x, 0, cz, [[0, 20 * S, 20 * S], [5 * S, 17 * S, 17 * S], [5 * S, r + 3 * S, r + 3 * S]], '#b5782f', { n: 8 }); m.turn(x, 0, cz, [[4 * S, r * 1.2, r * 1.2], [h * .7, r, r], [h, r * .9, r * .9], [h - 2 * S, 0, 0]], '#d8c79a', { n: 6 }); m.box(x + r, h * .25, cz + r * .4, 5 * S, h * .55, 5 * S, '#d8c79a'); m.box(x, h - 2 * S, cz, 2.5 * S, 8 * S, 2.5 * S, '#140a06'); }
    const dx = x0 * .5, d = S * .92; // الدلة
    m.turn(dx, 0, cz, [[0, 22, 22], [6, 25, 25], [22, 23, 23], [40, 10, 10], [52, 13, 13], [58, 15, 15], [70, 4, 4], [80, 5, 5], [86, 0, 0]].map(p => p.map(k => k * d)), '#c98a35', { n: 8 });
    m.quad([[dx - 12 * d, 56 * d, cz], [dx - 48 * d, 64 * d, cz + 2], [dx - 40 * d, 50 * d, cz + 2], [dx - 12 * d, 44 * d, cz + 4]], '#c98a35', { out: [dx, 0, cz - 60] });
    m.box(dx + 32 * d, 14 * d, cz, 6 * d, 42 * d, 7 * d, '#8a5a22'); m.box(dx + 20 * d, 50 * d, cz, 24 * d, 6 * d, 7 * d, '#8a5a22'); m.box(dx + 22 * d, 12 * d, cz, 20 * d, 6 * d, 7 * d, '#8a5a22');
    for (const q of [1, 1.45]) m.turn(dx + 58 * d * q, 0, cz + (q > 1 ? 14 : -4) * S, [[0, 6, 6], [13, 10, 10], [12, 8, 8], [6, 0, 0]].map(p => p.map(k => k * S)), '#d8c79a', { n: 6 });
    const kx = -x0 * .5, k = S * .95; // جمجمة ناقة
    m.turn(kx, 13 * k, cz - 8 * S, [[-12, 11, 14], [0, 15, 19], [12, 12, 15], [17, 0, 0]].map(p => p.map(v => v * k)), '#cdbb92', { n: 7 }); m.box(kx, 1, cz + 22 * k, 17 * k, 15 * k, 36 * k, '#cdbb92'); m.box(kx, 1, cz + 38 * k, 20 * k, 9 * k, 8 * k, '#bba57a');
    for (const s of [-1, 1]) { m.box(kx + s * 8 * k, 12 * k, cz + 11 * k, 7 * k, 9 * k, 5 * k, '#120806'); m.box(kx + s * 4 * k, 9 * k, cz + 41 * k, 3 * k, 4 * k, 3 * k, '#120806'); }
    room = m.done();
  }

  // ---------- اللاعبين حول الطاولة ----------
  let seats = [], turnId = null; st.side = 90;
  let slots = {}; // مكان كل ورقة محاكمة على الطاولة
  Scene.seats = (list, side, turn, sl) => { slots = sl || {}; for (const p of list) { const q = seats.find(x => x.id === p.id); p.yaw = q ? q.yaw : 0; } seats = list; st.side = side; turnId = turn; };
  const FK = {}, WHO = root.Art.raw.WHO, model = (k, shut, sit = 34) => FK[k + shut + sit] || (FK[k + shut + sit] = folk({ ...WHO[k], shut, sit })), FAN = {};
  function fan(n) { // ورق في يد المجسم
    if (FAN[n]) return FAN[n]; const m = mesh();
    for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * Math.min(.34, 1.5 / n), c = Math.cos(a), s = -Math.sin(a), P = (x, y, z) => [x * c - y * s, -17 + x * s + y * c, 9.5 + i * .12 + z], o = { out: [0, -14, 0] }; m.quad([P(-1.9, 8.4, 0), P(1.9, 8.4, 0), P(1.9, 3, 0), P(-1.9, 3, 0)], '#e0cda0', o); m.quad([P(-1.5, 8, .07), P(1.5, 8, .07), P(1.5, 3.4, .07), P(-1.5, 3.4, .07)], i % 2 ? '#5a2436' : '#3b2358', o); m.quad([P(0, 7, .13), P(.9, 5.7, .13), P(0, 4.4, .13), P(-.9, 5.7, .13)], '#e2ad45', o); }
    for (const s of [-1, 1]) m.box(s * 2.4, -15.5, 10, 2.6, 2.6, 3, '#a87450'); return (FAN[n] = m.done());
  }
  function seatsAt(x0, far, S) { // مكان كل مجسم بالعالم
    const tops = seats.filter(p => !p.side), most = Math.max(seats.filter(p => p.side < 0).length, 1);
    return seats.map(p => { const fs = p.side ? st.side * (most > 2 ? .041 : .05) : Math.min(5.3 * S, p.w / 27, st.side * .054); return { p, fs, x: p.side ? p.side * (x0 + (seats.length > 6 ? 8.5 : 7.5) * fs) : p.x, y: (p.side ? 15 : 12.5) * fs, z: p.side ? -p.d + 4 * fs : far - 6 * fs }; });
  }
  const proj = (c, x, y, z) => { const s = Math.sin(c.th), k = Math.cos(c.th), D = c.P + (c.dz || 0) - z * s - y * k, f = c.P / D; return [c.ox + (x - (c.cx || 0)) * f, c.oy - (c.oy - c.yb - z * k + y * s) * f, f]; };
  // يد تمتد من المجسم: تسحب من السحابات أو ترمي ورقة على لاعب
  const SPK = [], acts = new Map(), SLV = {}, PALM = {}; let camNow = null;
  const pt = (M, a) => [0, 1, 2].map(i => M[i] * a[0] + M[4 + i] * a[1] + M[8 + i] * a[2] + M[12 + i]);
  const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  function sleeve(k) { if (!SLV[k]) { const o = WHO[k], m = mesh(), P = (y, r) => [[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r]], a = P(0, 1.9), b = P(1, 1.5); for (let i = 0; i < 4; i++) m.quad([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], o.robe, { tile: 4, out: [0, .5, 0] }); m.quad(b, o.robe, { out: [0, .5, 0] }); SLV[k] = m.done(); const h = mesh(), c = o.pale ? '#b9b3a2' : '#b0784f'; h.box(0, -.4, 0, 2.6, 2.8, 1.6, c); for (let i = 0; i < 3; i++) h.box(-.85 + i * .85, 2.2, .2, .7, 2, .9, c); h.box(1.6, .4, .3, .7, 1.7, .9, c); PALM[k] = h.done(); } return SLV[k]; }
  const ground = (c, x, y) => { const s = Math.sin(c.th), k = Math.cos(c.th), d = (c.yb - y) / (k - (c.oy - y) * s / c.P), D = c.P + d * s; return [(c.cx || 0) + (x - c.ox) * D / c.P, 0, -d]; }; // نقطة الشاشة على سطح الطاولة
  // kind: draw يمد يده ويرجعها بالورقة، play يرمي. late: ورق لسا ما وصل يده
  Scene.act = (id, x, y, kind, delay, ms, late = 0) => { if (camNow) acts.set(id, { to: ground(camNow, x, y), kind, t0: performance.now() + delay, ms, late }); };
  Scene.sync = snap => { if (st.mode !== 'game') return; const f = fcv; if (!st.focus) fcv = 0; frame(performance.now()); if (!snap) fcv = f; }; // يحط اللوحات مكانها قبل ما يطير الورق
  Scene.hand = id => { const p = seats.find(q => q.id === id); if (!p || !p.M || !camNow) return null; const [x, y, f] = proj(camNow, ...pt(p.M, [0, -11.5, 10])), w = Math.max(18, 4.4 * p.M[5] * f); return { left: x - w / 2, top: y - w * .7, width: w, height: w * 1.4 }; };
  function people(L, t, amb, cam, K, Q, FC) {
    if (Q) return Q.L.forEach((q, i) => Q.person(q, i, amb));
    const pit = -(Math.PI / 2 - cam.th) * .72, now = performance.now(); let tgt = L.find(q => q.p.id === turnId), doer = null; camNow = K ? null : cam;
    for (const [id, a] of acts) { if (now > a.t0 + a.ms) acts.delete(id); else if (now >= a.t0 - 50) doer = id; } if (doer) tgt = L.find(q => q.p.id === doer);
    for (const q of L) {
      const p = q.p, i = L.indexOf(q);
      if (!K && p.el && (!FC || fcv < .02)) { const [x, y1] = proj(cam, q.x, q.y + 6 * q.fs, q.z), [, y2, f] = proj(cam, q.x, q.y - 20 * q.fs, q.z), w = Math.max(52, 21 * q.fs * f), nw = Math.max(w, p.el._w || (p.el._w = p.el.querySelector('.nm').offsetWidth + (p.hot === 'now' ? 36 : 6))), top = y1 - 3 * q.fs, h = Math.max(46, y2 - top), key = [x | 0, top | 0, w | 0, h | 0].join(); if (p.el._k !== key) { p.el._k = key; p.el.style.cssText = `left:${Math.round(Math.max(nw / 2 + 2, Math.min(tb.getBoundingClientRect().right - nw / 2 - 2, x)))}px;top:${Math.round(top)}px;width:${w | 0}px;height:${h | 0}px`; } }
      const mine = FC && FC.v === q, dim = FC && !FC.me && !mine ? 1 - fcv : 1; if (dim < .05) continue; gl.uniform1f(U('Z'), dim);
      if (!p.alive && !(K && K.id === p.id) || K && !K.me && K.id !== p.id) continue;
      const br = calm ? 0 : Math.sin(t / 900 + i * 2) * .25 * q.fs, to = K ? 0 : tgt && tgt !== q ? Math.max(-.7, Math.min(.7, (tgt.x - q.x) / 500)) + (p.side ? -p.side * .35 : 0) : -p.side * .5;
      const A = !K && acts.get(p.id), u = A ? Math.max(0, Math.min(1, (now - A.t0) / A.ms)) : 0, go = A ? (A.kind === 'draw' ? rng(u, 0, .32) * (1 - rng(u, .4, .95)) : rng(u, .05, .3) * (1 - rng(u, .5, .95))) : 0, face = A ? Math.max(-1.1, Math.min(1.1, Math.atan2(A.to[0] - q.x, Math.max(60, A.to[2] - q.z)))) : 0;
      p.yaw += ((A ? face * .75 : to) - p.yaw) * (A ? .3 : .12); let M;
      if (K && K.id === p.id) M = K.body(q); else if (mine) { const u = hu(), h = hitAt && hitAt.id === p.id && u < 1 ? (u < .06 ? u / .06 : Math.exp(-(u - .06) * 5)) : 0, low = hitAt && hitAt.id === p.id && u < 3 ? rng(u, .1, .5) : 0; M = mat(q.x + Math.sin(u * 150) * h * .7 * q.fs, q.y + br - low * 1.6 * q.fs - h * q.fs, q.z - h * 5 * q.fs, q.fs, p.yaw * (1 - fcv) + Math.sin(u * 60) * h * .25, pit - h * .5 + low * .3, h * .22); if (G3 && G3.shot && G3.fall === p.id) { const f = ez((performance.now() - G3.shot - 90) / 620); M = mat(q.x + 5 * f * q.fs, q.y - 34 * f * f * q.fs, q.z - 16 * f * q.fs, q.fs, .3 * f, pit - 1.25 * f, .35 * f); } } else M = mat(q.x, q.y + br, q.z, q.fs, p.yaw + (calm ? 0 : Math.sin(t / 1900 + i) * .06), pit + go * .22, 0); p.M = M;
      const hot = doer ? (doer === p.id ? 'now' : p.hot === 'now' ? '' : p.hot) : p.hot, tint = hot === 'now' ? [.42, .27, .1] : hot === 'can' ? [.24, .34, .1] : hot === 'no' ? [.02, .02, .02] : [.15, .11, .09], pu = calm ? 1 : .8 + .2 * Math.sin(t / 220);
      gl.uniform3fv(U('A'), K ? amb : amb.map((v, j) => v + tint[j] * pu)); draw(model(p.k, mine && hitAt && hitAt.id === p.id && hu() < .5 || (t / 48 | 0) % (90 + i * 13) < 3 && !K ? 1 : 0, K || FC ? 60 : 34), M); const armed3 = G3 && G3.shooter === p.id && FC, held = armed3 || G3 && G3.fall === p.id && G3.shot ? 0 : p.hand - (A && u < .9 ? A.late : 0); if (held > 0 && !(K && K.id === p.id)) draw(fan(Math.min(7, held)), M);
      if (armed3) rifleman(q, M, cam, L, amb, t);
      if (mine && hitAt && hitAt.id === p.id && hu() < .5) { // شظايا الضربة تتطاير من صدره
        const u = hu() / .5; if (!SPK[0]) for (const c of ['#ff5a22', '#a3140c', '#ffc05a']) { const m = mesh(); m.box(0, -.5, 0, 1, 1, 1, c, { lit: 0 }); SPK.push(m.done()); }
        for (let k = 0; k < 22; k++) { const a = k * 2.4, v = 12 + k * 7 % 17, s = q.fs * (1.25 - u) * (.5 + k % 4 * .22); draw(SPK[k % 3], mat(q.x + Math.cos(a) * v * u * q.fs, q.y + (-9 + Math.abs(Math.sin(a * 1.7)) * v * 1.1 * u - 26 * u * u) * q.fs, q.z + (7 + (k % 5) * 2 * u) * q.fs, s, u * 9 + k, u * 7)); }
      }
      if (A && go > .01) {
        const a = A.to[0] < q.x ? -1 : 1, sh = pt(M, [a * 8.5, -12, 2]), rest = pt(M, [a * 2.6, -14, 10]), d = [0, 1, 2].map(j => A.to[j] - sh[j]), far = Math.hypot(...d) || 1, len = Math.min(far, 38 * q.fs), out = [sh[0] + d[0] / far * len, Math.max(2.5 * q.fs, sh[1] + d[1] / far * len), sh[2] + d[2] / far * len], h = mix3(rest, out, go), el = mix3(sh, h, .5); el[1] += (1 - go) * -2 * q.fs + 2.5 * q.fs * go; el[0] += a * 3 * q.fs * (1 - go * .6);
        const dir = [0, 1, 2].map(j => h[j] - el[j]), l = Math.hypot(...dir) || 1, tip = h.map((v, j) => v + dir[j] / l * q.fs), W = q.fs * 1.15; sleeve(p.k); draw(SLV[p.k], seg(sh, el, W)); draw(SLV[p.k], seg(el, h, W * .85)); draw(PALM[p.k], seg(h, tip, q.fs));
      }
    }
    gl.uniform3fv(U('A'), amb); gl.uniform1f(U('Z'), 1);
  }

  // ---------- أدوات المجسمات ----------
  const seg = (a, b, w) => { const d = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...d) || 1, y = d.map(v => v / l), r = Math.abs(y[2]) > .95 ? [1, 0, 0] : [0, 0, 1], x = [y[1] * r[2] - y[2] * r[1], y[2] * r[0] - y[0] * r[2], y[0] * r[1] - y[1] * r[0]], g = Math.hypot(...x), X = x.map(v => v / g), Z = [X[1] * y[2] - X[2] * y[1], X[2] * y[0] - X[0] * y[2], X[0] * y[1] - X[1] * y[0]]; return new Float32Array([...X.map(v => v * w), 0, ...d, 0, ...Z.map(v => v * w), 0, ...a, 1]); };
  const spike = (m, a, b, r, c) => { for (let i = 0; i < 4; i++) { const u = i * Math.PI / 2, v = u + Math.PI / 2, P = k => [a[0] + r * Math.cos(k), a[1] + r * .3 * Math.sin(k), a[2] + r * Math.sin(k)]; m.quad([P(u), P(v), b, b], c, { out: a, tile: 4 }); } };
  const lit = f => { gl.uniform3f(U('A'), .55, .6, .75); f(); };
  let shG, ctG;
  function shieldG() { // درع نحاسي مدور بحافة تنوّر
    if (shG) return shG; const m = mesh(), n = 12, P = (r, z, i) => [r * Math.sin(i / n * 6.2832), r * Math.cos(i / n * 6.2832), z], R = [[0, 3, '#f0c060'], [2, 2.6, '#f0c060'], [2.6, 1.8, '#5a3216'], [6.4, 1, '#a8642a'], [8, .4, '#e0a040'], [8.7, 0, '#5ac8ff']];
    for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) m.quad([P(R[j][0], R[j][1], i), P(R[j][0], R[j][1], i + 1), P(R[j + 1][0], R[j + 1][1], i + 1), P(R[j + 1][0], R[j + 1][1], i)], j === 3 && i % 2 ? '#7a2420' : R[j + 1][2], { out: [0, 0, -9], tile: j === 4 ? 0 : 7, lit: j === 4 ? 0 : 1 });
    for (let i = 0; i < 6; i++) { const [x, y] = P(5, 0, i * 2 + .5); m.box(x, y - .5, 1.7, 1, 1, .8, '#ffd27a'); } return (shG = m.done());
  }
  function catG() { // القطة السوداء جالسة
    if (ctG) return ctG; const m = mesh(), c = '#2a2030'; m.turn(0, 0, 0, [[0, 3.6, 4.4], [2, 3.8, 4.4], [6, 2.4, 2.6], [8, 1.6, 1.8]], c, { n: 8, tile: 4 }); m.turn(0, 9.6, .6, [[-2.2, 1.4, 1.6], [-.6, 2.6, 2.4], [1.2, 2.5, 2.2], [2.2, 1, 1]], c, { n: 8, tile: 4 }); m.box(0, 8.4, 2.9, 1.6, 1, 1, '#3c3044');
    for (const s of [-1, 1]) { spike(m, [s * 1.5, 11, .4], [s * 2, 14, .2], .9, c); m.box(s * 1.05, 9.7, 2.9, 1, .9, .3, '#ffd24a', { lit: 0 }); m.box(s * 1.05, 9.7, 3.1, .25, .9, .2, '#100', { lit: 0 }); m.box(s * 1.4, 0, 3.6, 1.3, 4.4, 1.5, c); } spike(m, [3, .6, -1], [7.5, 5, 1], .9, c); spike(m, [6.8, 4, .6], [6, 9, 1.4], .8, c); return (ctG = m.done());
  }

  // ---------- وقت فتح العيون: الكل نايم حول الطاولة وتختار واحد ----------
  let pkId, pkT = 0, pkIn = 0;
  function pickAt(t, L0, base, W, H, bh, S) {
    // صفوف ورا طرف الطاولة البعيد: كل واحد له خانة بالشاشة، فما يغطيه العنوان ولا يتداخلون
    const k = st.pick, P = base.P, R = innerWidth, live = L0.filter(q => q.p.alive), n = Math.max(1, live.length), top = Math.min(k.top, H * .45) + 4, bot = Math.max(k.bot, top + 200) - 6, small = W < 600;
    const far = -(bh + 62 * S), wide = Math.min(R - 12, 1180), G = 1;
    let rows = 1, fs = 0; for (let q = 1; q <= 5; q++) { const f = Math.min(wide / Math.ceil(n / q) / (small ? 25 : 28), (bot - top) / (q * 29 + 7), 9.5); if (f > fs + .15) { fs = f; rows = q; } }
    if (k.id !== pkId) { pkId = k.id; pkT = t; }
    const cols = Math.ceil(n / rows), cell = Math.min(wide / cols, fs * 40), rh = fs * 29, all = rows * rh + 7 * fs, y0 = top + Math.max(0, (bot - top - all) / 2) + 7 * fs, zf = far - 14 * fs, cyF = y0 + (rows - 1) * rh + 10 * fs, oy = top + (bot - top) * .4, h0 = 18 * fs - (oy - cyF);
    const sway = calm ? 0 : Math.sin(t / 2600), cam = { th: 1.5, P, ox: W / 2 + sway * 5, oy, yb: 0, cx: sway * 8, dz: 0 }, sn = Math.sin(cam.th), cs = Math.cos(cam.th); cam.dz = zf * sn + 18 * fs * cs; cam.yb = oy + h0 * sn - zf * cs + 0;
    const cnt = Array.from({ length: rows }, (_, r) => Math.floor(n / rows) + (r >= rows - n % rows ? 1 : 0)), slot = cnt.flatMap((m, r) => Array.from({ length: m }, (_, c) => [r, c, m]));
    const L = live.map((q, i) => { const [row, c, m] = slot[i], back = rows - 1 - row, z = zf - back * 15 * fs, f = P / (P - (z - zf) * sn), sx = (c - (m - 1) / 2) * cell; return { p: q.p, fs: fs / f, x: sx / f, y: 18 * fs + (cyF - (cyF - back * rh) - 0) / f + (1 / f - 1) * (oy - cyF), z }; });
    const v = L.find(q => q.p.id === k.id), up = calm ? 1 : ez((t - pkT) / 420), blue = k.kind === 'shield', purple = k.kind === 'mask', F = (v ? v.fs : 4 * S) * G, at = v ? [v.x, v.y, v.z] : [0, h0, zf], pit = 0;
    return {
      cam, L,
      light(o) { const main = blue ? [.38, .62, 1.05] : k.kind === 'cat' ? [1.15, .5, .28] : [1.15, .3, .2], spot = blue ? [.7, 1.3, 2.1] : purple ? [1.3, .6, 2] : k.kind === 'cat' ? [2.2, 1.4, .5] : [2.6, .7, .4], spotR = v ? 34 * F : 1; o.l = [[-wide * .3, h0 + 160, zf + 260, 620], [at[0] * .9, at[1] + 6 * F, at[2] + 24 * F, spotR], [wide * .35, h0 - 60, zf + 220, 560]]; o.c = [main, v ? spot.map(x => x * up) : [0, 0, 0], main.map(x => x * .8)]; o.a = blue ? [.07, .1, .17] : [.13, .06, .07]; o.b = blue ? [.008, .014, .03] : [.02, .004, .006]; o.f = [P + rows * 16 * fs + 30, P + rows * 16 * fs + 1100]; },
      person(q, i, amb) {
        const p = q.p, awake = k.mates.includes(p.id), on = v === q, fs = q.fs, el = k.els.get(p.id), y = q.y - (awake ? 0 : 1.5 * fs) + (calm ? 0 : Math.sin(t / 1300 + i) * .3 * fs);
        if (el) { const [x, y1] = proj(cam, q.x, q.y + 8 * fs, q.z), [, y2, f] = proj(cam, q.x, q.y - 17 * fs, q.z), nw = el._w || (el._w = el.querySelector('.nm').offsetWidth + 6), w = Math.max(44, 20 * fs * f), hw = Math.max(nw, w) / 2 + 2, key = [x | 0, y1 | 0, y2 | 0].join(); if (el._k !== key) { el._k = key; el.style.cssText = `left:${Math.round(Math.max(hw, Math.min(R - hw, x)))}px;top:${Math.round(y1)}px;width:${w | 0}px;height:${Math.max(44, y2 - y1) | 0}px`; } }
        const M = mat(q.x, y, q.z, fs, -q.x / 1500 + (calm ? 0 : Math.sin(t / 2100 + i) * .05), pit + (awake ? 0 : .42), awake ? 0 : Math.sin(i * 2.3) * .16);
        gl.uniform3fv(U('A'), on ? amb.map(x => x + .12 * up) : awake ? [amb[0] + .12, amb[1] + .02, amb[2] + .05] : amb); draw(model(p.k, awake ? 0 : 1), M); if (awake) { eyeCol([1, .14, .06]); draw(eyeG, M); } gl.uniform3fv(U('A'), amb);
      },
      draw() {
        if (!v) { if (k.me && k.kind === 'cat') draw(catG(), mat(0, 0, zf + 40 * fs, fs * 1.1 * up)); return; }
        if (k.kind === 'cat') draw(catG(), mat(v.x + 9 * F, v.y - 12 * F, v.z + 1.5 * F, F * .8 * up, -.25 + Math.sin(t / 900) * .2)); // على كتفه
        else if (blue) lit(() => draw(shieldG(), mat(v.x, v.y - 13 * F + Math.sin(t / 500) * F * .5, v.z + 12 * F, F * .95 * up, Math.sin(t / 800) * .35)));
        else if (k.kind === 'kill') myRifle(cam, [v.x, v.y - 6 * F, v.z + 6 * F], k.mine, up, [.4, .2, .18], t);
      },
    };
  }

  // ---------- مشهد الخطف ----------
  // ---------- الكاميرا على المتهم، وضربة الورقة ----------
  let fcv = 0, fid = null, hitAt = null;
  Scene.hit = id => { hitAt = { id, t0: performance.now() }; cur.jolt = 1; };
  const hu = () => hitAt ? (performance.now() - hitAt.t0) / 2100 : 9;
  function focusAt(L, cam, W, H, bw, far, S) {
    if (st.focus) fid = st.focus; fcv = calm ? (st.focus ? 1 : 0) : fcv + ((st.focus ? 1 : 0) - fcv) * .17; if (!fid || !st.focus && fcv < .015) { fcv = 0; return null; }
    const me = fid.me, v = !me && L.find(q => q.p.id === fid.id); if (!me && !v) { fcv = 0; return null; }
    const th = me ? 1.1 : 1.28, s = Math.sin(th), c = Math.cos(th), P = cam.P, f = me ? [0, 60 * S, far * .9] : [v.x, v.y - v.fs * 5, v.z], D = me ? Math.max(bw * 1.1, 640 * S) * P / W * .95 : 34 * v.fs * P / (H * (W < 600 ? .36 : .44)), oy = H * (me ? .34 : W < 600 ? .37 : .36);
    const g = { th, P, ox: W / 2, oy, yb: oy - f[2] * c + f[1] * s, cx: f[0], dz: D - P + f[2] * s + f[1] * c }, C = {}, e = fcv; for (const q in g) C[q] = (cam[q] || 0) + (g[q] - (cam[q] || 0)) * e;
    const SL = fid.cards && slots[fid.id]; if (SL && SL.length) { // الكاميرا تنزل على أوراقه اللي على الطاولة
      const xs = SL.map(q => q[0]), wd = SL[0][2], lo0 = Math.min(...xs) - wd / 2, hi0 = Math.max(...xs) + wd / 2, T = .74, z = -SL[0][1], o2 = H * (me ? .56 : .74), lo = v && v.p.side < 0 ? Math.min(lo0, v.x - 9 * v.fs) : lo0, hi = v && v.p.side > 0 ? Math.max(hi0, v.x + 9 * v.fs) : hi0; let D2 = Math.max((hi0 - lo0) * P / (W * .5), (hi - lo) * P / (W * .7) + (v && v.p.side ? 4 * v.fs : 0), wd * P / Math.min(158, H * .2)); if (v) { const b = z - v.z, y = v.y + 9 * v.fs; D2 = Math.max(D2, (b * Math.cos(T) + y * Math.sin(T)) * P / (o2 - 128) - b * Math.sin(T) + y * Math.cos(T)); } // وجهه وأوراقه مع بعض
      const q2 = { th: T, P, ox: W / 2, oy: o2, yb: o2 - z * Math.cos(T), cx: (lo + hi) / 2, dz: D2 - P + z * Math.sin(T) }; for (const q in q2) C[q] = (cam[q] || 0) + (q2[q] - (cam[q] || 0)) * e;
    }
    const u = hu(), k = !calm && u < .3 ? (1 - u / .3) * (me ? 26 : 16) : 0; C.ox += Math.sin(u * 190) * k; C.yb += Math.cos(u * 160) * k; if (G3 && G3.fall === 'me' && G3.shot) { const f = ez((performance.now() - G3.shot - 120) / 900); C.yb += f * H * 1.1; C.ox += f * 60; }
    const sa = shotAge(), sf = sa < 400 ? Math.exp(-sa / 70) : 0;
    return { cam: C, v, me, light(o) { // نور استجواب من فوق، والضربة ومضة حمراء
      const F = me ? 7 * S : v.fs, m = (a, b) => a.map((x, i) => x + (b[i] - x) * e), fl = u < 1 ? Math.exp(-u * 7) : 0; o.a = o.a.map((x, i) => x + [2.2, 1.7, 1][i] * sf + (fid.cards ? .09 * e : 0)); if (me && fid.cards && slots[fid.id]) { const q = slots[fid.id], z = -q[0][1]; o.l = [o.l[0], o.l[1], m(o.l[2], [q[0][0], 260, z + 60, 420])]; o.c[2] = m(o.c[2], [2.6, 1.7, 1]); } if (me) { o.c = o.c.map(x => x.map((y, i) => y + [2, .1, .05][i] * fl)); return; }
      o.l = [[v.x + 10 * F, v.y + 34 * F, v.z + 18 * F, 46 * F], [v.x - 22 * F, v.y - 2 * F, v.z + 16 * F, 26 * F], [v.x + 6 * F, v.y + 4 * F, v.z - 20 * F, 40 * F]].map((x, i) => m(o.l[i], x)); o.c = [[4.2 + 3 * fl, 3.2 * (1 - fl * .8), 2.1 * (1 - fl * .8)], [1.9 + 3 * fl, .4, .2], [.7, .95, 1.6]].map((x, i) => m(o.c[i], x)); const z = P + C.dz - f[2] * Math.sin(C.th) - f[1] * Math.cos(C.th); o.f = [o.f[0] + (z + 20 * F - o.f[0]) * e, o.f[1] + (z + 120 * F - o.f[1]) * e]; } };
  }

  // ---------- أوراق المحاكمة مجسمة: تطفو قدام اللاعب، ويدك تمتد لها ----------
  const cardTx = gl.createTexture(), CM = {}; let C3 = null, lift3 = [], P3 = [], hand3 = null, tosses = []; const FACE = { inn: 1, tra: 2, eld: 3, play: 1, online: 2, rules: 3, folk: 5, resume: 6 };
  gl.bindTexture(gl.TEXTURE_2D, cardTx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([120, 60, 40, 255]));
  const menuTx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, menuTx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([190, 160, 110, 255]));
  const useTx = x => gl.bindTexture(gl.TEXTURE_2D, x);
  Scene.cardTex = (c, menu) => { useTx(menu ? menuTx : cardTx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); useTx(tx); };
  function halfCard(role, k) { // نص ورقة مقصوصة بالورب: ظهرها عليك (+z) ووجهها ورا. النصين مع بعض ورقة كاملة
    const id = (role || 'x') + k; if (CM[id]) return CM[id]; const v = [], C = [[-5, 7], [5, 7], [5, -7], [-5, -7]], T = k ? [0, 2, 3] : [0, 1, 2], put = (x, y, z, n, u, w, t) => v.push(x, y, z, ...n, 1, 1, 1, u, w, t), uv = (x, y) => [.005 + (x + 5) / 10 * .99, .005 + (7 - y) / 14 * .99];
    const tri = (L, z, n, t, flip) => { const S = (a, b, c, d) => { if (!d) return [a, b, c].forEach(q => { const [u, w] = uv(flip ? -q[0] : q[0], q[1]); put(q[0], q[1], z, n, u, w, t); }); const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), bc = m(b, c), ca = m(c, a); S(a, ab, ca, d - 1); S(ab, b, bc, d - 1); S(ca, bc, c, d - 1); S(ab, bc, ca, d - 1); }; S(...L, 2); };
    const L = T.map(i => C[i]); tri(L, .22, [0, 0, 1], 0); tri(L, -.22, [0, 0, -1], FACE[role] || 0, true);
    for (let i = 0; i < 3; i++) { const a = L[i], b = L[(i + 1) % 3], n = [b[1] - a[1], a[0] - b[0], 0], g = Math.hypot(...n), N = n.map(x => x / g); for (const [q, z] of [[a, .22], [b, .22], [b, -.22], [a, .22], [b, -.22], [a, -.22]]) put(q[0], q[1], z, N, .5, .5, 4); }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return (CM[id] = { b, n: v.length / 12 });
  }
  const now3 = () => performance.now(), age = () => C3 ? now3() - C3.t0 : 0;
  // mode: row صف قدام اللاعب، take يدك تسحب وحدة، held ماسكها بيدك، flip تنكشف، keep تشوفها ثم تنزل مكانها
  Scene.cards = o => { if (!o || !C3) lift3 = []; if (!o) { C3 = null; P3 = []; hand3 = null; return; } if (C3 && C3.key === o.key) return void Object.assign(C3, o); if (!(o.mode === 'held' || o.mode === 'keep') || !C3) P3 = []; C3 = { t0: now3(), drag: null, ...o }; };
  Scene.cardGo = (mode, i, role) => { if (C3) Object.assign(C3, { mode, i, role, t0: now3(), drag: null }); };
  Scene.cardDrag = d => { if (C3) C3.drag = d; };
  Scene.toss = (a, b, delay = 0) => tosses.push({ a, b, t0: now3() + delay });
  function cards3(t, cam, W, H, L, amb) {
    const s = Math.sin(cam.th), c = Math.cos(cam.th), z0 = cam.P * .62, tilt = -(Math.PI / 2 - cam.th), k = z0 / cam.P, wave = calm ? 0 : 1;
    const un = (x, y, z) => { const a = (cam.oy - y) * z / cam.P - (cam.oy - cam.yb), b = z - cam.P - (cam.dz || 0), d = a * c + b * s; return [(cam.cx || 0) + (x - cam.ox) * z / cam.P, a * s - b * c, -d]; };
    // ورق يتنقل بين الجالسين
    gl.uniform3f(U('F'), 1e5, 2e5, 0);
    tosses = tosses.filter(q => now3() < q.t0 + 950); useTx(cardTx);
    for (const q of tosses) { const u = ez((now3() - q.t0 - 250) / 700); if (now3() < q.t0) continue; const at = id => { const p = L.find(x => x.p.id === id); return p && p.p.M ? [pt(p.p.M, [0, -9, 13]), p.fs * .48] : [un(W / 2, H * .8, cam.P * .85), 4.2 * k]; }, [A, sa] = at(q.a), [B, sb] = at(q.b), p = mix3(A, B, u); p[1] += Math.sin(u * Math.PI) * 34; gl.uniform3f(U('A'), .9, .75, .6); const M = mat(p[0], p[1], p[2], sa + (sb - sa) * u, u * 6.283, tilt * .6, Math.sin(u * 3) * .4); draw(halfCard(0, 0), M); draw(halfCard(0, 1), M); }
    if (!C3) { useTx(tx); gl.uniform3fv(U('A'), amb); return; }
    gl.clear(gl.DEPTH_BUFFER_BIT); const o = C3, a = age(), n = o.cards ? o.cards.length : 1, small = W < 600;
    const cw = o.menu ? Math.min(H * .185, W * .8 / n / 1.3, 170) : Math.min(W * .93 / n * .9, H * .155, 128), gap = o.menu ? cw * 1.3 : Math.min(cw * 1.13, W * .95 / n), by = H * (o.menu ? .73 : small ? .72 : .725), big = Math.min(W * .44, H * .25, 200), T = [];
    let pull = 0, tear = 0, glow = 0, hx = null;
    for (let i = 0; i < n; i++) {
      const q = o.cards ? o.cards[i] : {}, d = i - (n - 1) / 2, el = o.els && o.els[i], hov = el && el.matches(':hover'), on = o.sel === i;
      // أول ورقة على اليمين
      const sl = o.who && slots[o.who] && slots[o.who][i], g = { x: W / 2 - d * gap, y: by + d * d * cw * .035, w: cw, yaw: (q.up ? Math.PI : 0) + wave * Math.sin(t / 900 + i * 1.3) * .16, roll: d * .05, pitch: 0, z: 1, a: q.up ? .42 : 1 };
      let bw = cw; if (sl) { const [px, py, f] = proj(cam, sl[0], 1.5, -sl[1]); g.x = px; g.y = py; bw = g.w = sl[2] * f; g.yaw = q.up ? Math.PI : 0; g.roll = 0; g.pitch = -cam.th; g.a = q.up ? .5 : 1; g.now = 1; }
      if (o.menu) { g.a = 1.1; g.pitch = hov || el === document.activeElement ? 0 : -.5; g.yaw = Math.PI + wave * Math.sin(t / 1100 + i * 1.7) * .13; g.roll = d * .035; g.y += d * d * cw * .03; }
      const lf = lift3[i] = (lift3[i] || 0) + ((o.mode === 'row' && (hov || on) ? on ? 1 : .55 : 0) - (lift3[i] || 0)) * .35;
      if (el) { const key = [g.x | 0, g.y | 0, g.w | 0].join(); if (el._k !== key) { el._k = key; el.style.cssText = sl ? `left:${g.x - bw * .54}px;top:${g.y - bw * .72}px;width:${bw * 1.08}px;height:${bw * 1.4}px` : `left:${g.x - gap / 2}px;top:${g.y - cw * .75}px;width:${gap}px;height:${cw * 1.5}px`; } }
      if (sl && lf > .01) { g.y -= bw * .5 * lf; g.w *= 1 + .14 * lf; g.pitch *= 1 - .8 * lf; g.a = 1 + .3 * lf; if (hov || on) hx = i; }
      if (!sl) g.y += wave * Math.sin(t / 700 + i * .9) * cw * .035;
      if (o.mode === 'row') { if (!sl && (hov || on)) { g.y -= cw * (on ? .38 : .2); g.w *= on ? 1.16 : 1.08; g.a = 1.25; hx = i; } if (o.drag && o.drag.i === i) { g.x = o.drag.x; g.y = o.drag.y; g.w = bw * 1.2; g.roll = 0; g.pitch = 0; g.a = 1.3; hx = i; } }
      else if (o.mode === 'take') { if (i === o.i) { const u = ez((a - 380) / 620); hx = i; pull = u; g.x += (W / 2 - g.x) * u; g.y += (H * .8 - g.y) * u - cw * .15; g.w += (big * .8 - g.w) * u; g.pitch *= 1 - ez((a - 260) / 300); g.yaw *= 1 - u; g.roll = Math.sin(u * 3.14) * .3; } else { if (!sl) g.y += ez((a - 700) / 500) * H * .2; g.z = 1 - ez((a - 700) / 450); } }
      else if (o.mode === 'held') { hx = i; g.x = W / 2; g.y = H * .78; g.w = big * .8; g.yaw = wave * Math.sin(t / 800) * .22; g.roll = wave * Math.sin(t / 1100) * .05; }
      else if (o.mode === 'keep') { hx = i; g.x = W / 2; g.y = H * .56; g.w = big * 1.05; g.yaw = Math.PI * ez((a - 350) / 520) + wave * Math.sin(t / 800) * .12; g.roll = 0; g.a = 1.25; if (o.role === 'tra') glow = ez((a - 700) / 300) * (.6 + .4 * Math.sin(t / 110)); }
      else if (o.mode === 'land') { const u = calm ? 1 : ez(a / 720), r = o.rect; g.x = W / 2 + (r.x - W / 2) * u; g.y = H * .56 + (r.y - H * .56) * u - Math.sin(u * 3.14) * 40; g.w = big * 1.05 + (r.w - big * 1.05) * u; g.yaw = Math.PI * (1 - ez(a / 380)); g.pitch = -(cam.th) * u; g.now = 1; }
      else if (o.mode === 'flip') {
        hx = o.i; if (i === o.i) { const u = calm ? 1 : ez(a / 560), f = calm ? 1 : ez((a - 1180) / 380), beat = a > 560 && a < 1200 ? Math.max(0, Math.sin((a - 560) / 100)) * .07 : 0, hit = a > 1540 ? Math.exp(-(a - 1540) / 260) : 0; g.x += (W / 2 - g.x) * u; g.y += (H * .57 - g.y) * u; g.pitch *= 1 - u; g.w = (bw + (big - bw) * u) * (1 + beat + Math.sin(f * 3.14) * .16 + hit * .22); g.yaw = Math.PI * f + (1 - f) * wave * Math.sin(t / 300) * .1; g.roll = hit * Math.sin(a / 28) * .16; g.a = 1.25; g.now = 1; if (o.role === 'tra') glow = a > 1540 ? .65 + .35 * Math.sin(t / 90) : 0; else tear = calm ? 0 : ez((a - 1720) / 1500); } else { if (!sl) g.y += ez(a / 600) * H * .06; g.a = sl ? .5 : .3; }
      }
      const p = P3[i] || (P3[i] = { ...g, y: H * 1.15, yaw: g.yaw + 1.2 }), e = g.now || calm ? 1 : .3; for (const f of ['x', 'y', 'w', 'yaw', 'roll', 'pitch', 'z', 'a']) p[f] += (g[f] - p[f]) * e; T.push([p, q, i]);
    }
    T.sort((x, y) => x[0].w - y[0].w);
    const one = ([p, q, i]) => {
      if (p.z < .05) return; const S = p.w * k / 10, role = q.role || (i === (o.i === undefined ? 0 : o.i) || n === 1 ? o.role : null), sp = i === o.i || n === 1, M0 = un(p.x, p.y, z0); useTx(o.menu ? menuTx : cardTx); gl.uniform1f(U('Z'), p.z); const g = sp ? glow : 0; gl.uniform3f(U('A'), .72 * p.a + g * 1.6, .66 * p.a - g * .3, .56 * p.a - g * .3);
      for (const h of [0, 1]) { const y = sp ? tear : 0, m = h ? -1 : 1, f = Math.cos(p.yaw) < 0 ? -1 : 1; draw(halfCard(role, h), mat(M0[0] + m * f * y * 4.4 * S, M0[1] - y * y * (h ? 9 : 4) * S, M0[2] + y * 2 * S, S, p.yaw + m * y * .5, tilt + p.pitch, p.roll - m * f * y * .42)); }
      gl.uniform1f(U('Z'), 1); useTx(tx);
    };
    // يدك أنت: كم ثوبك وكفك
    const arm = (x, y, w, grip) => { const S = w * k / 10, B = un(x, y, z0 * .985), E = un(x + W * .1 + w * .5, Math.max(H * 1.3, y + w * 2.4), z0 * .72), d = [0, 1, 2].map(j => B[j] - E[j]), l = Math.hypot(...d), q = S * 2.1, tip = B.map((v, j) => v + d[j] / l * q); sleeve(o.me); gl.uniform3f(U('A'), .62, .5, .42); draw(SLV[o.me], seg(E, B, S * 1.75)); draw(PALM[o.me], seg(B, tip, q * (1 - grip * .12))); };
    const front = T.filter(x => x[2] !== hx), sel = T.find(x => x[2] === hx); front.forEach(one); if (sel) { gl.clear(gl.DEPTH_BUFFER_BIT); one(sel); }
    if (o.me && o.my !== 0 && ['row', 'take', 'held', 'keep', 'land'].includes(o.mode)) {
      const tgt = sel ? { x: sel[0].x + sel[0].w * (o.mode === 'keep' ? .5 : .3), y: sel[0].y + sel[0].w * (o.mode === 'row' && !o.drag ? .98 : o.mode === 'keep' ? .8 : .62) + (o.mode === 'take' ? cw * .3 * (1 - ez(a / 330)) : 0) } : { x: W * .62, y: H * 1.03 }; if (o.mode === 'land') { tgt.y += ez((a - 420) / 300) * H * .5; }
      hand3 = hand3 || { x: W * .62, y: H * 1.3 }; const e = calm ? 1 : o.mode === 'row' && !o.drag ? .3 : .6; hand3.x += (tgt.x - hand3.x) * e; hand3.y += (tgt.y - hand3.y) * e; arm(hand3.x, hand3.y, sel ? sel[0].w : cw, sel ? 1 : 0);
    }
    gl.uniform3fv(U('A'), amb);
  }
  const ez = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x)), rng = (u, a, b) => ez((u - a) / (b - a));
  // ---------- البندقية ----------
  const aimM = (p, dir, s) => { const l = Math.hypot(...dir) || 1, Z = dir.map(v => v / l), g = Math.hypot(Z[2], Z[0]) || 1, X = [Z[2] / g, 0, -Z[0] / g], Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]]; return new Float32Array([...X.map(v => v * s), 0, ...Y.map(v => v * s), 0, ...Z.map(v => v * s), 0, ...p, 1]); };
  let gunG = null, G3 = null, vil = null, vilG = null; const PUFF = [];
  function rifle() { // مقمع: خشب وحديد وحلقات نحاس، طوله على محور z ومقبضه عند الصفر
    if (gunG) return gunG; const m = mesh(), W1 = '#6e3d20', W2 = '#4e2a16', FE = '#6d6a66', BR = '#d09a3c';
    const taper = (z0, z1, a, b, c, d, y0, y1, col) => { const P = (z, w, h, y) => [[-w, y - h, z], [w, y - h, z], [w, y + h, z], [-w, y + h, z]], A = P(z0, a, b, y0), B = P(z1, c, d, y1), out = [0, (y0 + y1) / 2, (z0 + z1) / 2]; for (let i = 0; i < 4; i++) m.quad([A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]], col, { tile: 1, uv: [.4, .4], out }); m.quad(A, col, { out }); m.quad(B, col, { out }); };
    taper(-10, -3, .75, 2.1, .7, 1, -2, -.7, W1); taper(-3, 1.5, .7, 1, .75, .95, -.7, 0, W2); taper(1.5, 14, .75, .85, .55, .6, 0, .1, W1); taper(1, 20, .5, .5, .42, .42, 1, 1, FE); taper(19.4, 20.4, .62, .62, .62, .62, 1, 1, BR);
    for (const z of [5, 9, 13]) taper(z, z + .8, .85, 1.1, .85, 1.1, .4, .4, BR); taper(-.6, 2.2, .95, .6, .95, .6, .9, .9, FE); m.box(.9, 1.4, 0, .5, 1.7, .6, FE); m.box(0, -2.4, .4, .3, 1.6, .3, FE); m.box(0, -2.5, .8, .3, .3, 2.2, BR); m.box(0, 1.5, 18.6, .25, .8, .4, BR); m.box(0, 1.6, 2.6, .7, .5, .4, FE);
    return (gunG = m.done());
  }
  const unp = (cam, x, y, z) => { const s = Math.sin(cam.th), c = Math.cos(cam.th), a = (cam.oy - y) * z / cam.P - (cam.oy - cam.yb), b = z - cam.P - (cam.dz || 0), d = a * c + b * s; return [(cam.cx || 0) + (x - cam.ox) * z / cam.P, a * s - b * c, -d]; };
  const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, shotAge = () => G3 && G3.shot ? performance.now() - G3.shot : 1e9;
  Scene.gun = o => { G3 = o ? { t0: performance.now(), ...o } : null; }; Scene.fire = () => { if (G3) G3.shot = performance.now(); };
  Scene.look = (id, me) => { st.focus = fid = { id, me }; fcv = 1; }; Scene.gone = id => { const p = seats.find(x => x.id === id); if (p) p.alive = false; };
  function sparks() { if (!SPK[0]) for (const c of ['#ff5a22', '#a3140c', '#ffc05a']) { const m = mesh(); m.box(0, -.5, 0, 1, 1, 1, c, { lit: 0 }); SPK.push(m.done()); } if (!PUFF[0]) for (const c of ['#8d8478', '#5f574e']) { const m = mesh(); m.box(0, -.5, 0, 1, 1, 1, c, { lit: 0 }); PUFF.push(m.done()); } }
  function muzzle(p, dir, fs, a, t) { // لهب ودخان
    sparks(); if (a < 150) for (let k = 0; k < 7; k++) { const s = (k ? 2.2 : 5) * fs * (1 - a / 200), o = k * .9; draw(SPK[k % 2 ? 0 : 2], mat(p[0] + dir[0] * k * fs * .9 + Math.cos(o) * k * .35 * fs, p[1] + dir[1] * k * fs * .9 + Math.sin(o) * k * .35 * fs, p[2] + dir[2] * k * fs * .9, s, o + a, o)); }
    if (a < 1900) for (let k = 0; k < 9; k++) { const u = a / 1900, g = (k + 1) / 9; gl.uniform1f(U('Z'), .55 * (1 - u) * (1 - u)); draw(PUFF[k % 2], mat(p[0] + (dir[0] * g * 9 * Math.sqrt(u) + Math.sin(k * 2.3) * 3 * u) * fs, p[1] + (dir[1] * g * 9 * Math.sqrt(u) + (5 + k) * u) * fs, p[2] + dir[2] * g * 9 * Math.sqrt(u) * fs, fs * (1.2 + 4.2 * u), k + u, k * .7)); } gl.uniform1f(U('Z'), 1);
  }
  function hold3(k, fs, grip, dir, shR, shL, amb, t) { // البندقية ويدين ماسكينها
    const a = shotAge(), kick = a < 500 ? Math.exp(-a / 110) : 0, pos = grip.map((v, i) => v - dir[i] * kick * 3 * fs + (i === 1 ? kick * 1.2 * fs : 0)), D = nrm([dir[0], dir[1] + kick * .22, dir[2]]), front = pos.map((v, i) => v + D[i] * 9.5 * fs); sleeve(k);
    const A = [amb[0] * .6 + .42, amb[1] * .6 + .34, amb[2] * .6 + .28]; gl.uniform3fv(U('A'), A); draw(rifle(), aimM(pos, D, fs));
    for (const [s, h] of [[shR, pos.map((v, i) => v - (i === 1 ? 1.6 * fs : 0))], [shL, front.map((v, i) => v - (i === 1 ? 1.4 * fs : 0))]]) { const e = mix3(s, h, .5); e[1] -= 3 * fs; const d = nrm([0, 1, 2].map(j => h[j] - e[j])); draw(SLV[k], seg(s, e, fs * 1.15)); draw(SLV[k], seg(e, h, fs)); draw(PALM[k], seg(h, h.map((v, j) => v + d[j] * fs * .95), fs * .95)); }
    const tip = pos.map((v, i) => v + D[i] * 21 * fs + (i === 1 ? fs : 0)); if (a < 1900) muzzle(tip, D, fs, a, t); gl.uniform3fv(U('A'), amb);
  }
  function rifleman(q, M, cam, L, amb, t) { // لاعب يرفع بندقيته: عليك أو على غيرك
    const u = calm ? 1 : ez((performance.now() - G3.t0 - 350) / 750), fs = q.fs, rest = nrm([-.55, 1, .35]), v = L.find(x => x.p.id === G3.victim), grip = pt(M, [3.4 + u * (G3.victim === 'me' ? 2.6 : -1.2), -13 + u * 7, 8 + u * .5]);
    const goal = G3.victim === 'me' ? unp(cam, innerWidth * .4, innerHeight * .66, cam.P * .3) : [q.x + (v && v.x < q.x ? -1 : 1) * 34 * fs, q.y - 6 * fs, q.z + 46 * fs], to = nrm([0, 1, 2].map(i => goal[i] - grip[i])); hold3(q.p.k, fs, grip, nrm(mix3(rest, to, u)), pt(M, [8.5, -12, 2]), pt(M, [-8.5, -12, 2]), amb, t);
  }
  function myRifle(cam, at, k, up, amb, t) { // بندقيتك أنت من تحت الشاشة
    const W = innerWidth, H = innerHeight, z = cam.P * .42, fs = H * .021 * z / cam.P, sway = calm ? 0 : Math.sin(t / 700) * 5, grip = unp(cam, W * .66 + sway, H * (1.45 - .5 * up) + sway * .6, z), dir = nrm([0, 1, 2].map(i => at[i] - grip[i]));
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform3f(U('F'), 1e5, 2e5, 0); const b = unp(cam, W * .92, H * 1.5, z * .7), c = unp(cam, W * .5, H * 1.6, z * .7); hold3(k, fs, grip, dir, b, c, amb, t);
  }

  // ---------- شعار «الليل الطويل»: خط مرسوم بالأشكال ومجسم، والنقط عيون ----------
  let LG = null, lgT = 0, lgR = null, lgEl = null;
  function logo() { // r المسافة من يمين الشعار، y فوق السطر. نفس فكرة الخط الكوفي: ألفات مثل الخناجر ولامات تنتهي بهلال
    if (LG) return LG; const D = 6.6, L = [], top = [1.25, 1.17, .95], low = [1.2, .5, .12], mixc = y => { const u = Math.max(0, Math.min(1, (y + 4.5) / 13)); return top.map((v, i) => (low[i] + (v - low[i]) * Math.sqrt(u)) ** 1.25); };
    let m; const ext = q => { // شكل رباعي يصير له سماكة
      const ys = q.map(p => p[1]), n = Math.max(1, Math.round((Math.max(...ys) - Math.min(...ys)) / 2.6)), C = [q.reduce((t, p) => t + p[0], 0) / 4, ys.reduce((a, b) => a + b) / 4, -D / 2], P = (a, b, u, z) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, z];
      const [A, B, E, F] = q; for (let i = 0; i < n; i++) { const u = i / n, w = (i + 1) / n, f = [P(A, F, u, 0), P(B, E, u, 0), P(B, E, w, 0), P(A, F, w, 0)]; m.quad(f, mixc((f[0][1] + f[2][1]) / 2), { lit: 0, uv: [.2, .2], uv0: [.2 * i % .8, .1], out: C }); }
      for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; let nx = b[1] - a[1], ny = a[0] - b[0]; const g = Math.hypot(nx, ny); if (g < .02) continue; if (nx * ((a[0] + b[0]) / 2 - C[0]) + ny * ((a[1] + b[1]) / 2 - C[1]) < 0) { nx = -nx; ny = -ny; } const sh = .42 + .5 * Math.max(0, (ny * .8 - nx * .5) / g) + .16 * Math.max(0, -ny / g);
        for (const [z0, z1, k] of [[0, -D * .4, 1], [-D * .4, -D, .55]]) m.quad([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], [.98, .15, .06].map(v => v * sh * k * 1.25), { lit: 0, uv: [.2, .2], out: C }); }
    };
    const X = 37.4, pt2 = (r, y) => [X - r, y], bar = (r0, r1, y0 = 0, y1 = 2.4) => ext([pt2(r1, y0), pt2(r0, y0), pt2(r0, y1), pt2(r1, y1)]), stem = (r, h, w = 2.5, y0 = 0) => ext([pt2(r + w, y0), pt2(r, y0), pt2(r, h + .9), pt2(r + w, h - .7)]);
    const arc = (r, y, rx, ry, a0, a1, th, n = 9) => { const p = u => { const a = a0 + (a1 - a0) * u, t = th(u) / 2, C = Math.cos(a), S = Math.sin(a); return [pt2(r - (rx + t) * C, y + (ry + t) * S), pt2(r - (rx - t) * C, y + (ry - t) * S)]; }; for (let i = 0; i < n; i++) { const a = p(i / n), b = p((i + 1) / n); ext([a[0], b[0], b[1], a[1]]); } };
    const part = f => { m = mesh(); f(); L.push(m.done()); }, PI = Math.PI, alef = r => ext([pt2(r + 1.7, -1.6), pt2(r + .8, -1.6), pt2(r - .3, 13), pt2(r + 2.7, 11.2)]), moon = r => arc(r + 3.6, .2, 3.6, 3.6, 0, -PI * 1.12, u => .12 + 3.2 * Math.sin(Math.min(1, .28 + u * .72) * PI) ** .8, 11);
    part(() => alef(0)); part(() => { stem(4.2, 11.6); bar(4.2, 9); }); part(() => { stem(9, 11); bar(9, 14); }); part(() => { stem(14, 5.4); bar(14, 19); }); part(() => { stem(19, 12); moon(20); });
    part(() => alef(32)); part(() => { stem(36.4, 11.6); bar(36.4, 41); }); part(() => { arc(45, 3.3, 3.7, 2.5, 0, PI * 2, () => 2.2, 14); bar(40.5, 51); stem(47, 11.8, 2.4, 3); }); part(() => { arc(54, 3.3, 2.5, 2.4, 0, PI * 2, () => 2.1, 12); bar(50, 53, 0, 1.8); arc(56, 2.6, 4.5, 5.2, 0, -PI * .68, u => 2.3 * (1 - u) ** .6 + .1, 8); }); part(() => { stem(60.8, 5.4); bar(60.8, 67); }); part(() => { stem(66.8, 12); moon(68); });
    const eyes = [[13.4, 3], [16.8, 3], [61.4, 9], [64.8, 9]].map(([r, i]) => { const g = mesh(), y = -2.5, q = 1.35, p = pt2(r, y), O = [p[0], y, -1.6], F = [[p[0], y + q, 0], [p[0] + q, y, 0], [p[0], y - q, 0], [p[0] - q, y, 0]]; g.quad(F, [1, .62, .12], { lit: 0, out: O }); F.forEach((a, j) => { const b = F[(j + 1) % 4]; g.quad([a, b, [b[0], b[1], -3], [a[0], a[1], -3]], [.5, .1, .03], { lit: 0, out: O }); }); return [g.done(), i, y]; });
    return (LG = { L, eyes });
  }
  function logo3(t, cam, W, H) {
    lgEl = lgEl || document.querySelector('#home h1'); const b = lgEl && lgEl.getBoundingClientRect(); if (!b || !b.height) { lgT = 0; return; } const now = performance.now(); if (!lgT) { lgT = now; lgR = null; }
    const to = [b.left + b.width / 2, b.top + b.height / 2, Math.min(b.height / 18.6, b.width * .92 / 78, W * .6 / 78 + (W < 900 ? 9 : 0))]; lgR = lgR && !calm ? lgR.map((v, i) => v + (to[i] - v) * .22) : to;
    const g = logo(), z = cam.P * .7, k = z / cam.P, S = lgR[2] * k, tilt = -(Math.PI / 2 - cam.th), yaw = calm ? -.2 : Math.sin(t / 2600) * .22 + (PX / W - .5) * .55, pit = tilt - .26 + (calm ? 0 : Math.sin(t / 3300) * .05 + (PY / H - .5) * .16), a = now - lgT, c = unp(cam, lgR[0], lgR[1] + (calm ? 0 : Math.sin(t / 1500) * 2), z);
    gl.clear(gl.DEPTH_BUFFER_BIT); const base = mat(0, 0, 0, S, yaw, pit, 0), o = pt(base, [0, 4.1, 0]), at = i => { // كل حرف يطيح مكانه لحاله
      const u = calm ? 1 : Math.max(0, Math.min(1, (a - 150 - i * 95) / 460)), f = 1 - u, d = f * f * 26 - Math.sin(u * Math.PI) * (u > .6 ? 1.2 : 0), M = mat(0, 0, 0, S, yaw + f * .5, pit - f * .7, f * (i % 2 ? .12 : -.12)), q = pt(base, [0, d, f * 30]); M[12] = c[0] - o[0] + q[0]; M[13] = c[1] - o[1] + q[1]; M[14] = c[2] - o[2] + q[2]; return u > 0 ? M : null; };
    g.L.forEach((l, i) => { const M = at(i); M && draw(l, M); }); const shut = !calm && a > 2200 && t % 4300 < 150; for (const [e, i, y] of g.eyes) { const M = at(i); if (!M || a < 1500 && !calm) continue; if (shut) { const p = pt(M, [0, y, 0]); for (const j of [4, 5, 6]) M[j] *= .12; const q = pt(M, [0, y, 0]); for (const j of [0, 1, 2]) M[12 + j] += p[j] - q[j]; } draw(e, M); }
  }

  // ---------- القرية من بعيد بالليل ----------
  const TGT = [230, 0, -1750]; let barG = null, dogG = null, wellG = null, bladeG = null;
  function village() {
    if (vilG) return vilG; const m = mesh(), H0 = (x, z) => Math.sin(x / 420) * 26 + Math.sin(z / 300 + x / 700) * 22, sky = ['#070a1c', '#0b1028', '#121736', '#1e1d44', '#33254c', '#4c2f4a'];
    sky.forEach((c, i) => m.quad([[-7000, 3400 - i * 560, -4900], [7000, 3400 - i * 560, -4900], [7000, 2840 - i * 560, -4900], [-7000, 2840 - i * 560, -4900]], c, { lit: 0 })); m.quad([[-7000, 60, -4890], [7000, 60, -4890], [7000, -900, -4890], [-7000, -900, -4890]], '#4c2f4a', { lit: 0 });
    for (let i = 0; i < 130; i++) { const s = 7 + i % 4 * 4, x = (rnd() - .5) * 6400, y = 500 + rnd() * 1900; m.box(x, y, -4870, s, s, 2, i % 5 ? '#c9d2ee' : '#ffe2a8', { lit: 0 }); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, b = (i + 1) / 14 * 6.283, r = 250, c = [-1050, 1500, -4860]; m.quad([c, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]], [c[0] + r * Math.cos(b), c[1] + r * Math.sin(b), c[2]], c], '#f3e3b8', { lit: 0 }); } for (const [x, y, r] of [[-1120, 1560, 44], [-980, 1430, 62], [-1010, 1610, 30]]) m.box(x, y - r / 2, -4850, r, r, 2, '#d8c190', { lit: 0 });
    for (let i = 0; i < 26; i++) for (let j = 0; j < 22; j++) { const x = -3900 + i * 300, z = 900 - j * 260, P = (a, b) => [a, H0(a, b), b]; m.quad([P(x, z), P(x + 300, z), P(x + 300, z - 260), P(x, z - 260)], '#7a5a48', { tile: 3, out: [x, -9e4, z] }); }
    const block = (x, z, w, d, h, c = '#a06c48') => { const y = H0(x, z) - 20, r2 = Math.SQRT2 / 2, A = k => [[x - w * k, x + w * k], [z - d * k, z + d * k]], lo = A(.5), hi = A(.455), q = (X, Z, Y) => [[X[0], Y, Z[1]], [X[1], Y, Z[1]], [X[1], Y, Z[0]], [X[0], Y, Z[0]]], a = q(lo[0], lo[1], y), b = q(hi[0], hi[1], y + h), out = [x, y + h / 2, z]; for (let i = 0; i < 4; i++) m.quad([b[i], b[(i + 1) % 4], a[(i + 1) % 4], a[i]], c, { tile: 3, uv: [w / 120, h / 120], out }); m.quad(b, c, { tile: 3, out });
      const n = Math.max(3, Math.round(w / 34)), s = w * .91 / n; for (let i = 0; i < n; i++) { const X = x - w * .455 + s * (i + .5); m.quad([[X, y + h + s * .8, z + d * .45], [X, y + h + s * .8, z + d * .45], [X + s * .4, y + h - 1, z + d * .455], [X - s * .4, y + h - 1, z + d * .455]], c, { out }); m.quad([[X - s * .3, y + h - s * .5, z + d * .47 + 2], [X + s * .3, y + h - s * .5, z + d * .47 + 2], [X, y + h - s, z + d * .475 + 2], [X, y + h - s, z + d * .475 + 2]], '#2a150e', { out }); } return y; };
    const win = (x, y, z, w = 16, h = 26, c = '#ffb648') => m.box(x, y, z, w, h, 4, c, { lit: 0 }), door = (x, y, z) => m.box(x, y, z, 44, 78, 5, '#2b150c');
    let y; for (const [x, z, w, d, h] of [[-900, -2100, 330, 240, 150], [-640, -2350, 150, 150, 380], [-420, -1950, 270, 220, 130], [-160, -2300, 250, 220, 190], [TGT[0], TGT[2], 260, 200, 170], [400, -2050, 130, 130, 340], [620, -2250, 300, 240, 160], [930, -1980, 260, 220, 140], [1230, -2400, 170, 170, 400], [-1300, -2450, 300, 260, 170], [1560, -2150, 300, 240, 150], [60, -2750, 420, 260, 210], [-1750, -2100, 280, 240, 140], [-880, -2800, 170, 170, 420]]) { y = block(x, z, w, d, h); if (x !== TGT[0]) { if (h < 250) door(x - w * .2, y + 14, z + d / 2 + 1); if ((x * 7 | 0) % 3) win(x + w * .2, y + h * .5, z + d / 2 + 2); if (h > 300) win(x, y + h * .72, z + d / 2 - 4, 14, 24); } else door(x - 60, y + 14, z + d / 2 + 1); }
    for (const [x, z, s] of [[-260, -1500, 1.5], [-1120, -1700, 1.7], [760, -1580, 1.6], [1330, -1750, 1.8], [-60, -2500, 1.6], [-1500, -1500, 1.6], [480, -2600, 1.7]]) { const y = H0(x, z) - 10, h = 170 * s; m.turn(x, y, z, [[0, 9 * s, 9 * s], [h * .5, 6 * s, 6 * s], [h, 7 * s, 7 * s]], '#4a3122', { n: 5, tile: 1 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = Math.cos(a), e = Math.sin(a), T = [x, y + h, z], K = [x + c * 46 * s, y + h + 22 * s, z + e * 46 * s], E = [x + c * 88 * s, y + h - 26 * s, z + e * 88 * s], w = 9 * s; m.quad([T, [K[0] - e * w, K[1], K[2] + c * w], K, [K[0] + e * w, K[1], K[2] - c * w]], '#33502c', { out: [x, -9e3, z] }); m.quad([[K[0] - e * w, K[1], K[2] + c * w], [K[0] + e * w, K[1], K[2] - c * w], E, E], '#2a4426', { out: [x, -9e3, z] }); } }
    vilG = { m: m.done(), y: H0(TGT[0], TGT[2]) - 20 }; return vilG;
  }
  Scene.vbar = i => { if (vil) (vil.bars = vil.bars || [])[i] = performance.now(); }; Scene.vleave = ms => { if (vil) { vil.left = performance.now(); vil.run = ms || 0; } }; Scene.vact = k => { if (vil) (vil.acts = vil.acts || {})[k] = performance.now(); };
  Scene.village = o => { vil = o ? { t0: performance.now(), shots: [], ...o } : null; }; Scene.vshot = who => { if (vil) { vil.shots.push({ t: performance.now(), who }); if (vil.k === 'one') vil.out = 1; } };
  function village3(t, w, h, W, H) {
    const a = performance.now() - vil.t0, g = village(), oy = H * .56, last = vil.shots[vil.shots.length - 1], age = last ? performance.now() - last.t : 1e9, fl = Math.exp(-age / 90), jit = calm ? 0 : Math.exp(-age / 160) * 3, cam = { th: 1.49, P: 900, ox: W / 2 - 40 + Math.sin(age) * jit, oy, yb: oy + 175, cx: 90 + a * .008, dz: -430 - a * .03 }; if (vil.k === 'none') { const z = calm ? 1 : ez((a - 600) / 1700); cam.dz -= 1290 * z; cam.cx += 40 * z; cam.oy = oy + H * .02 * z; }
    const X = TGT[0], Y = g.y, Z = TGT[2] + 104, spot = { in: [X + 52, Y + 98, Z + 6], out: [X - 210, Y + 62, Z + 150], roof: [X + 40, Y + 200, Z - 60] }, p = last ? spot[last.who] : spot.in;
    shot(w, h, W, H, cam, { l: [[-1500, 1700, -300, 2600], [p[0], p[1] + 20, p[2] + 70, 520], [X - 120, Y + 190, Z + 260, 420]], c: [[.95, 1.1, 1.8], [7 * fl, 4.4 * fl, 1.8 * fl], [.5, .28, .12]], a: [.15, .17, .3], b: [.1, .07, .13], f: [1900, 5200] }); draw(g.m, mat()); sparks();
    const on = k => vil.acts && vil.acts[k] ? performance.now() - vil.acts[k] : -1;
    if (!vil.out && on('dark') < 0) { const q = .92 + .08 * Math.sin(t / 90); draw(SPK[2], mat(spot.in[0], spot.in[1] + 12, spot.in[2] - 3, 24 * q)); } // شباك الضحية
    const gy = (x, z) => { const f = (a, b) => Math.sin(a / 420) * 26 + Math.sin(b / 300 + a / 700) * 22, i = Math.floor((x + 3900) / 300) * 300 - 3900, j = 900 - Math.floor((900 - z) / 260) * 260, p = (x - i) / 300, q = (j - z) / 260; return (f(i, j) * (1 - p) + f(i + 300, j) * p) * (1 - q) + (f(i, j - 260) * (1 - p) + f(i + 300, j - 260) * p) * q; }; // ارتفاع الأرض
    const back = vil.left ? Math.min(1, (performance.now() - vil.left) / (vil.run || 2300)) : 0, go = Math.min(1, a / 1900) - back * (vil.run ? 1.5 : 1.2), lx = X - 640 + go * (vil.k === 'none' ? 470 : 430), lz = Z + 230 - go * 80; if (!vil.quiet) { gl.uniform3f(U('A'), .2, .2, .3); for (const i of [0, 1]) draw(model(i ? 'loner' : 'ghost', 0, 34), mat(lx - i * 46, Math.max(Y + 40, gy(lx - i * 46, lz + i * 26) + 50) + Math.abs(Math.sin(a / 130 + i)) * (go < 1 ? vil.run && back ? 9 : 4 : 0), lz + i * 26, 1.55, back ? -1.5 : 1.4)); draw(SPK[2], mat(lx + 24, Y + 26, lz + 14, 6)); }
    if (vil.bars) { if (!barG) { const m = mesh(); m.box(0, -4, 0, 74, 9, 6, '#c98a4a', { tile: 1 }); for (const x of [-30, 30]) m.box(x, -3, 4, 6, 7, 3, '#e8d9b8'); barG = m.done(); } vil.bars.forEach((b, i) => { const u = calm ? 1 : Math.min(1, (performance.now() - b) / 190), hit = Math.max(0, 1 - (performance.now() - b - 190) / 160) * (u === 1); draw(barG, mat(X - 60 + (1 - u) * (i ? -90 : 90), Y + 36 + i * 32 + (1 - u) * 60, TGT[2] + 106 + hit * 5, 1, 0, 0, (i ? -.16 : .16) + (1 - u) * .8)); }); }
    const man = (x, y, z, yaw, k = vil.who) => { gl.uniform3f(U('A'), 1.25, 1, .76); draw(model(k || 'heir', 0, 34), mat(x, y, z, 1.55, yaw)); }, hop = (v, h = 7) => calm ? 0 : Math.abs(Math.sin(v / 95)) * h; let u;
    if ((u = on('roof')) >= 0) { const r = Math.min(1, u / 1900), j = Math.max(0, Math.min(1, (u - 1900) / 800)); if (j < 1) man(X - 80 + r * 205 + j * 170, Y + 222 + (j ? Math.sin(j * 2.2) * 70 - j * j * 215 : hop(u)), TGT[2] + 40 - j * 60, 1.35); }
    if ((u = on('blade')) >= 0) { // واقف قدام بابه والخنجر بيده
      if (!bladeG) { const m = mesh(); m.box(0, 0, 0, 5, 16, 5, '#5a321c', { lit: 0 }); m.box(0, 15, 0, 20, 4, 6, '#d99a35', { lit: 0 }); m.quad([[-5, 19, 0], [5, 19, 0], [9, 42, 0], [1, 40, 0]], '#e4edf4', { lit: 0 }); m.quad([[1, 40, 0], [9, 42, 0], [20, 60, 0], [20, 60, 0]], '#ffffff', { lit: 0 }); bladeG = m.done(); }
      const q = calm ? 1 : ez(u / 420), st = ez((u - 650) / 500), x = X - 60 - st * 46, z = Z + 4 + q * 26 + st * 40, y = Math.max(Y + 44, gy(x, z) + 52) + hop(u, st > 0 && st < 1 ? 6 : 0), sw = calm ? .5 : Math.sin(Math.max(0, u - 500) / 150) * (u < 2300 ? .75 : .1); man(x, y, z, -.75); draw(bladeG, mat(x - 24, y - 4, z + 22, 1.15, 0, 0, .55 + sw)); }
    if ((u = on('dog')) >= 0) {
      if (!dogG) { const m = mesh(), c = '#b98a52'; m.box(0, 15, 0, 44, 16, 14, c); m.box(27, 25, 0, 17, 15, 13, c); m.box(38, 26, 0, 10, 7, 8, '#7a5430'); for (const z of [-4, 4]) m.box(23, 39, z, 5, 8, 3, '#7a5430'); for (const x of [-17, 17]) for (const z of [-4, 4]) m.box(x, 0, z, 5, 16, 4, c); m.quad([[-22, 29, 0], [-22, 25, 0], [-40, 40, 0], [-38, 43, 0]], c); m.box(34, 33, 6, 2, 3, 2, '#fff', { lit: 0 }); dogG = m.done(); }
      const f = Math.min(1, u / 1900); gl.uniform3f(U('A'), .6, .5, .4); draw(dogG, mat(X + 150 - f * 640, gy(X + 150 - f * 640, Z + 150 - f * 20) + 2 + hop(u, 13), Z + 150 - f * 20, 1.15, Math.PI, 0, calm ? 0 : Math.sin(u / 95) * .14)); }
    if ((u = on('wake')) >= 0) { // شبابيك الجيران تولع وحدة وحدة، وواحد يطلع بفانوسه
      [[X - 218, Y + 82, Z - 220, 17], [X - 300, Y + 70, Z - 210, 15], [X + 300, Y + 92, Z - 330, 18], [X + 372, Y + 82, Z - 330, 16], [X + 176, Y + 150, Z - 230, 16]].forEach(([x, y, z, k], i) => { if (u > i * 260) draw(SPK[2], mat(x, y, z, k)); });
      const f = Math.min(1, Math.max(0, u - 500) / 1700); for (const [i, k] of ['guard', 'baker', 'camel', 'rich'].filter(k => k !== vil.who).slice(0, 3).entries()) { const x = X + 330 + i * 52 - f * 190, z = Z + 120 + i * 26, y = gy(x, z) + 52 + (f < 1 ? hop(u + i * 60) : 0); man(x, y, z, -1.1, k); if (i < 2) { draw(SPK[0], mat(x - 26, y + 16, z + 16, 9 + Math.sin(t / 70 + i) * 1.5)); draw(SPK[2], mat(x - 26, y + 19, z + 19, 5.5)); } } }
    if (on('well') >= 0) {
      if (!wellG) { const m = mesh(); m.turn(0, 0, 0, [[0, 44, 44], [40, 42, 42], [42, 34, 34]], '#a8825e', { n: 10, tile: 7, uv: [3, 1] }); m.turn(0, 41, 0, [[0, 34, 34], [.5, 0, 0]], '#0a0605', { n: 10, lit: 0 }); for (const x of [-44, 44]) m.box(x, 0, -6, 7, 104, 7, '#6a4426', { tile: 1 }); m.box(0, 100, -6, 104, 7, 7, '#6a4426', { tile: 1 }); wellG = m.done(); }
      const x = X + 118, z = Z + 130, G = gy(x, z); if ((u = on('peek')) >= 0) man(x, G - 14 + (calm ? 1 : ez(u / 380)) * 56, z - 8, Math.sin(u / 330) * .5); gl.uniform3f(U('A'), .6, .55, .55); draw(wellG, mat(x, G - 4, z, .95)); }
    if ((u = on('home')) >= 0) { const f = Math.min(1, u / 1700), x = X + 420 - f * 300, z = Z + 150; const y = gy(x, z) + 52; man(x, y + hop(u, 4), z, -1.2); draw(SPK[2], mat(x - 26, y + 2, z + 16, 9)); }
    for (const s of vil.shots) { const u = performance.now() - s.t, q = spot[s.who]; if (u < 1900) muzzle(q, s.who === 'out' ? [.9, .2, -.4] : [-.8, -.1, .55], 5.2, u, t); }
  }

  // ---------- ساحة القصاص: كل زاوية لها توزيعها ----------
  let EX = null, yardG = null, PX = innerWidth / 2, PY = innerHeight / 2; addEventListener('pointermove', e => { PX = e.clientX; PY = e.clientY; });
  Scene.exec = o => { EX = o ? { t0: performance.now(), v0: performance.now(), aim: 0, dead: [], raise: 700, ...o } : null; G3 = o ? { ex: 1 } : null; };
  Scene.execTie = () => { if (EX) EX.tie = performance.now(); }; Scene.execFall = () => { if (EX) EX.byDead = performance.now(); };
  Scene.execView = v => { if (EX) { EX.view = v; EX.v0 = performance.now(); } }; Scene.execAim = i => { if (EX) EX.aim = i; };
  Scene.execFire = i => { if (EX) { EX.aim = i; EX.dead[i] = G3.shot = performance.now(); } };
  function yard() { // جدار طين بمثلثات وشرفات، ومشعلين، وأرض رمل
    if (yardG) return yardG; const m = mesh(), sky = ['#070a1c', '#0b1028', '#141838', '#221f46', '#38284e']; sky.forEach((c, i) => m.quad([[-6000, 2900 - i * 560, -4900], [6000, 2900 - i * 560, -4900], [6000, 2340 - i * 560, -4900], [-6000, 2340 - i * 560, -4900]], c, { lit: 0 }));
    for (let i = 0; i < 90; i++) { const s = 7 + i % 4 * 4; m.box((rnd() - .5) * 5600, 500 + rnd() * 1700, -4870, s, s, 2, '#c9d2ee', { lit: 0 }); }
    m.grid([-1500, 0, -780], [3000, 0, 0], [0, 0, 1100], 26, 14, '#8a6248', { tile: 3, uv: [16, 7], out: [0, -9e4, 0] }); m.grid([-1500, 300, -770], [3000, 0, 0], [0, -300, 0], 30, 5, '#a8704a', { tile: 3, uv: [18, 2], out: [0, 0, -2000] }); m.grid([-1500, 268, -767], [3000, 0, 0], [0, -46, 0], 30, 1, '#dcb486', { tile: 6, uv: [16, 1], out: [0, 0, -2000] });
    for (let x = -1480; x < 1500; x += 56) m.quad([[x + 22, 344, -770], [x + 22, 344, -770], [x + 46, 298, -768], [x - 2, 298, -768]], '#a8704a', { out: [0, 0, -2000] }); for (const x of [-620, 0, 620]) { m.box(x, 0, -768, 96, 170, 8, '#24120b'); m.quad([[x, 222, -763], [x, 222, -763], [x + 48, 170, -763], [x - 48, 170, -763]], '#24120b', { out: [0, 0, -2000] }); }
    for (const x of [-330, 330]) { m.box(x, 0, -720, 11, 150, 11, '#4b2a1a', { tile: 1 }); m.turn(x, 146, -720, [[0, 7, 7], [16, 15, 15], [18, 12, 12]], '#5a5048', { n: 6 }); }
    for (const [x, z, r] of [[-480, -640, 15], [410, -560, 11], [120, -690, 9], [-150, -520, 7]]) m.turn(x, 0, z, [[0, r, r], [r * .7, r * .8, r * .8], [r, 0, 0]], '#7a5a44', { n: 6, tile: 7 }); return (yardG = m.done());
  }
  function exec3(t, w, h, W, H) {
    const now = performance.now(), e = EX, a = now - e.v0, k = 760 / H, wk = k * Math.max(1, (H * 1.5) / W), fs = 4, HH = 46, sa = shotAge(), sf = sa < 400 ? Math.exp(-sa / 75) : 0, jit = calm || sa > 420 ? 0 : (1 - sa / 420) * 9, br = calm ? 0 : Math.sin(t / 900), n = e.vs.length;
    const V = { wide: [820 * wk, -610, 172, -8 + Math.min(a, 6000) * .006], close: [330 * k, -560, 196, 26], over: [600 * wk, -640, 172, 34], mine: [540 * k, -640, 176, 0], me: [470 * wk, -560, 186, 0] }[e.view], down = e.view === 'me' && e.dead[e.me] ? ez((now - e.dead[e.me] - 140) / 850) : e.view === 'mine' && e.byDead ? ez((now - e.byDead) / 950) : 0;
    const eye = V[2] - down * 150 + br * 1.2, cam = { th: Math.PI / 2, P: 900, ox: W / 2 + Math.sin(now * .19) * jit + down * 70, oy: H * .5 + Math.sin(t / 1700) * 3 - down * H * .22, yb: 0, cx: V[3] + (calm ? 0 : Math.sin(t / 2100) * 3), dz: V[0] - 900 + V[1] }; cam.yb = cam.oy + eye + Math.cos(now * .16) * jit;
    const fk = .9 + .08 * Math.sin(t / 80) + .07 * Math.sin(t / 33), inn = e.view === 'me' ? 1.35 : 1, tc = [1.75 * fk * inn, .95 * fk * inn, .4 * fk * inn], amb = [.1 + 1.5 * sf, .1 + 1.1 * sf, .17 + .65 * sf];
    shot(w, h, W, H, cam, { l: [[-330, 190, -640, 330], [330, 190, -640, 330], [0, 330, V[1] + V[0] * .6, 620]], c: [tc, tc, [.62 + 3 * sf, .52 + 2.2 * sf, .6 + sf]], a: amb, b: [.05, .035, .07], f: [2600, 6200] }); draw(yard(), mat()); sparks();
    for (const x of [-330, 330]) for (const [y, s] of [[164, 3.1], [162, 2.1]]) draw(flame, mat(x, y, -720, s, t / 260 + s, Math.sin(t / 120 + x) * .13, Math.sin(t / 160 + x) * .17, fk + .15));
    const body = (key, x, z, yaw, o = {}) => { // واقف على رجوله، وإذا انضرب يطيح على جنبه
      const u = o.dead ? Math.max(0, Math.min(1, (now - o.dead - 110) / 640)) : 0, f = u * u, hit = o.dead ? Math.exp(-(now - o.dead) / 130) : 0, scared = o.scared && !o.dead && !calm ? Math.sin(t / 34 + x) * .7 : 0, R = mat(x + scared + (o.dir || 1) * (hit * 10 + f * 24), f * 8 * fs + (o.y || 0), z, fs, yaw, 0, -(o.dir || 1) * (f * 1.5 + hit * .12)), c = pt(R, [0, HH + (o.dead ? 0 : br * .12), 0]); R[12] = c[0]; R[13] = c[1]; R[14] = c[2];
      gl.uniform3fv(U('A'), o.A || amb); draw(model(key, o.dead || o.shut ? 1 : 0, HH), R); gl.uniform3fv(U('A'), amb);
      if (o.dead && now - o.dead < 900) { const q = (now - o.dead) / 900; for (let i = 0; i < 24; i++) { const g = i * 2.4, v = 10 + i * 7 % 19; draw(SPK[i % 3 === 2 ? 1 : i % 3], mat(x + Math.cos(g) * v * q * fs, 145 + (Math.abs(Math.sin(g * 1.7)) * v * q - 40 * q * q) * fs, z + (6 + i % 5 * 3 * q) * fs, fs * (1.2 - q) * (.5 + i % 4 * .2), q * 9 + i, q * 7)); } }
      if (o.dead && now - o.dead > 700 && now - o.dead < 1900) { const q = (now - o.dead - 700) / 1200; gl.uniform1f(U('Z'), .5 * (1 - q)); for (let i = 0; i < 8; i++) draw(PUFF[1], mat(x + (o.dir || 1) * (i * 22 - 10), 4 + q * 26 + i % 3 * 5, z + 18, 9 + q * 16, i, q)); gl.uniform1f(U('Z'), 1); }
      return R;
    };
    const armed = (key, x, z, yaw, to, A) => { const M = body(key, x, z, yaw, { A }), u = calm ? 1 : ez((now - e.t0 - e.raise) / 750), grip = pt(M, e.view === 'me' ? [3.4 + u * 1.8, -13 + u * 4.6, 8] : [3.4 - u * 1.4, -13 + u * 7.2, 8]), D = nrm(to.map((v, i) => v - grip[i])), rest = nrm([D[0] * .35 - .2, 1, D[2] * .35 + .15]); hold3(key, fs, grip, nrm(mix3(rest, D, u)), pt(M, [8.5, -12, 2]), pt(M, [-8.5, -12, 2]), A || amb, t); };
    const thread = (A, B) => { if (!e.tie) return; const u = calm ? 1 : ez((now - e.tie) / 700), n = 34; for (let i = 0; i <= n * u; i++) { const f = i / n, p = mix3(A, B, f); draw(SPK[(i + Math.floor(t / 90)) % 4 ? 0 : 2], mat(p[0], p[1] - Math.sin(f * Math.PI) * 26 + (calm ? 0 : Math.sin(t / 130 + i) * 2), p[2], 3.4, i + t / 300, i)); } }; // خيط الرباط
    const crowd = e.crowd.slice(0, 5), chest = (x, z) => [x, 142, z];
    if (e.view === 'wide') {
      const P = e.vs.map((_, i) => [205 + i * 74, -618 + i * 16]); e.vs.forEach((v, i) => body(v, P[i][0], P[i][1], -.85, { dead: e.dead[i], dir: 1, scared: 1 }));
      if (e.byDead) body(e.by, -235, -604, 1.2, { dead: e.byDead, dir: -1 }); else armed(e.by, -235, -604, 1.2, chest(...P[Math.min(e.aim, n - 1)])); thread([P[0][0] + 70, 44, P[0][1] + 30], e.byDead && now - e.byDead > 300 ? [-300, 44, -580] : [-225, 140, -580]); const dz = V[1] + V[0] - 330 * wk; gl.uniform1f(U('Z'), 1); crowd.forEach((c, i) => body(c, (i - (crowd.length - 1) / 2) * 150 * wk + 12, dz + (i % 2) * 22, Math.PI + (i - 2) * .08, { A: [.02, .02, .04], y: -112 * wk + 8 * Math.sin(i * 2.1) })); // ظهور المتفرجين قدامك
    } else if (e.view === 'close') { armed(e.by, 0, -560, .62, [420, 150, -160]); crowd.forEach((c, i) => body(c, -330 + i * 95 - (i > 1 ? -210 : 0), -700, .2, { A: [.05, .045, .08] })); }
    else if (e.view === 'over') { const P = e.vs.map((_, i) => [(n > 1 ? -92 : -42) + i * 84, -640]); e.vs.forEach((v, i) => body(v, P[i][0], P[i][1], .12, { dead: e.dead[i], dir: i ? 1 : -1, scared: 1 })); armed(e.by, 118, V[1] + V[0] - 235 * wk, Math.PI - .42, chest(...P[Math.min(e.aim, n - 1)]), [amb[0] + .06, amb[1] + .05, amb[2] + .08]); }
    else if (e.view === 'mine') { const P = e.vs.map((_, i) => [(i - (n - 1) / 2) * 104, -640]), i = Math.min(e.aim, n - 1); e.vs.forEach((v, j) => body(v, P[j][0], P[j][1], 0, { dead: e.dead[j], dir: j ? 1 : -1, scared: 1 })); const z = V[0], c = chest(...P[i]), m = unp(cam, PX, PY, z), at = sa < 500 || calm ? c : [c[0] + Math.max(-150, Math.min(150, m[0] - c[0])) * .8, c[1] + Math.max(-70, Math.min(90, m[1] - c[1])) * .8, c[2]]; thread([P[0][0] - 50, 46, P[0][1] + 34], unp(cam, W * .5, H * .98, V[0] * .3)); myRifle(cam, at, e.by, (calm ? 1 : ez((now - e.t0 - 250) / 700)) * (e.byDead ? 1 - ez((now - e.byDead) / 450) : 1), amb, t); }
    else { crowd.forEach((c, i) => body(c, (i - (crowd.length - 1) / 2) * 118 + (i >= crowd.length / 2 ? 40 : -40), -705, 0, { A: [.09, .07, .1] })); e.vs.forEach((v, i) => { if (i !== e.me) body(v, -128, V[1] + V[0] - 330 * wk, .5, { dead: e.dead[i], dir: -1, scared: 1 }); }); armed(e.by, 26, -560, 0, e.aim === e.me ? unp(cam, W * .44, H * .62, 130) : [-128, 142, V[1] + V[0] - 330 * wk]); }
  }
  const cand = (x0, S) => [[-x0 * .8, 62 * S, 9 * S], [-x0 * .8 + 34 * S, 36 * S, 8 * S], [x0 * .84, 50 * S, 9 * S]];
  narr = folk({ head: 'hood', cloth: '#7a5644', robe: '#432c24', beard: '#8f8672', skin: '#6b4a36', bisht: 1, hollow: 1 });
  { const m = mesh(); for (const s of [-1, 1]) m.box(s * 1.85, .25, 4.2, .95, .85, .2, '#ffffff', { lit: 0 }); eyeG = m.done(); }
  { const m = mesh(); m.box(0, 0, 0, 9, 4, 9, '#7a543c'); for (let i = 0; i < 4; i++) { m.box(-3.6 + i * 2.4, .4, 7.5 + (i % 3 ? 1 : 0), 1.8, 2.4, 7, '#7a543c'); m.box(-3.6 + i * 2.4, 1.4, 11 + (i % 3 ? 1 : 0), 1.2, 1.5, 1.4, '#c9b48c'); } m.box(5.4, .4, 3, 2.2, 2.4, 6, '#7a543c'); m.turn(0, 2, -8, [[-3, 7, 8], [6, 6, 8], [9, 2, 3]], '#1c1210', { n: 7, tile: 4 }); hand = m.done(); }
  { const m = mesh(); m.turn(0, 0, 0, [[0, 2, 2], [4, 4, 4], [10, 2.4, 2.4], [17, 0, 0]], '#ffb347', { n: 5, lit: 0 }); m.turn(0, 1, 1.5, [[0, 1, 1], [3, 2.2, 2.2], [8, 0, 0]], '#fff2b8', { n: 4, lit: 0 }); flame = m.done(); }

  Scene.mood = o => Object.assign(st, o); Scene.jolt = () => { cur.jolt = 1; };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, bd = document.getElementById('board'), tb = document.getElementById('table');
  function frame(t) {
    const W = innerWidth, H = innerHeight, home = st.mode !== 'game', px = Math.max(2, Math.round(Math.sqrt(W * H) / 330)), w = Math.ceil(W / px), h = Math.ceil(H / px);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    if (vil) return village3(t, w, h, W, H); if (EX) return exec3(t, w, h, W, H);
    for (const k of ['dark', 'red', 'look']) cur[k] += (st[k] - cur[k]) * .09; cur.jolt *= .9;
    let cam, bw, bh, S;
    const hm = calm ? 0 : 1; cur.panel = (cur.panel || 0) + ((st.panel || 0) - (cur.panel || 0)) * .12;
    if (home) { const u = Math.min(1.25, Math.max(.62, H / 800)) * (W < 600 ? .8 : 1); S = 1.5 * u; bw = Math.min(W * .95, 1000) * u; bh = 240 * u; cam = { th: 1.12, P: 900, ox: W / 2 + (calm ? 0 : Math.sin(t / 3100) * 8 + (PX / W - .5) * -14) - (W > 900 ? cur.panel * W * .2 : 0), dz: cur.panel * -170, oy: H * .4 + 84 + cur.panel * 40, yb: H * .4 + 84 + cur.panel * 40 + 215 * u + (calm ? 0 : Math.sin(t / 2300) * 4) }; }
    else { const r = tb.getBoundingClientRect(), cs = getComputedStyle(bd); bw = bd.offsetWidth; bh = bd.offsetHeight; S = Math.max(.62, Math.min(1.15, bw / 900)); const yb = r.top + tb.clientTop + bd.offsetTop + bh; cam = { th: parseFloat(cs.getPropertyValue('--tilt')) * Math.PI / 180, P: parseFloat(cs.getPropertyValue('--per')), ox: r.left + tb.clientLeft + bd.offsetLeft + bw / 2, oy: yb, yb }; }
    const x0 = home ? bw / 2 + 26 * S : bw / 2 - st.side + 12, far = -(bh + (home ? 118 : 62) * S), cz = far + (home ? 44 : 27) * S;
    const key = [bw | 0, bh | 0, S.toFixed(2), home, x0 | 0].join(); if (key !== rkey) { rkey = key; build(bw, bh, S, home, x0, far); }
    const ppl = home ? [] : seatsAt(x0, far, S), FC = home || st.pick ? null : focusAt(ppl, cam, W, H, bw, far, S); if (FC) cam = FC.cam;
    const K = null, Q = !home && !K && st.pick ? pickAt(t, ppl, cam, W, H, bh, S) : null; if (K || Q) cam = (K || Q).cam;
    const D = cur.dark, R = cur.red, j = calm ? 0 : cur.jolt, fk = calm ? 1 : .9 + .07 * Math.sin(t / 90) + .06 * Math.sin(t / 37 + 1) - j * .7, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const c1 = mix(mix(home ? [2.3, 1.35, .62] : [1.45, .92, .5], [.25, .38, .62], D), [1.5, .16, .08], R).map(v => v * fk), big = Math.max(bw, bh);
    const look0 = {
      l: [[-x0 * .8, 110 * S, cz + 14, 420 * S], [x0 * .84, 100 * S, cz + 14, 420 * S], [0, home ? 330 * S : big * .55, home ? far * .3 : -bh * .45, home ? 460 * S : big * .85]],
      c: [c1, c1, mix(mix([1.6, 1.02, .58], [.22, .32, .55], D), [.9, .1, .07], R).map(v => v * (1 - j * .6))], a: mix([.1, .07, .07], [.05, .07, .12], D), b: mix([.025, .014, .014], [.012, .016, .035], D), f: [cam.P + bh * Math.sin(cam.th) + 60 * S, cam.P + (bh + 620 * S) * Math.sin(cam.th) + 100 * S],
    };
    if (FC) FC.light(look0); if (K || Q) (K || Q).light(look0); shot(w, h, W, H, cam, look0);
    const I = mat(); draw(room, I);
    // الراوي: يتنفس، ويلتفت على اللي عليه الدور
    const br = calm ? 0 : Math.sin(t / 1100), fs = (home ? 9.5 : 10) * S, pit = home ? -.18 : -(Math.PI / 2 - cam.th) * .72, fz = far - (home ? 60 : 210) * S, sn = Math.sin(cam.th), cs = Math.cos(cam.th), up = cam.yb - 84, /* وجهه ما يطلع تحت الشريط العلوي */
      fy = (home ? 172 * S : Math.min(400 * S, (up * (cam.P - fz * sn) + fz * cs * cam.P) / (sn * cam.P + up * cs))) + br * 2.5 * S, look = (home ? Math.max(-.6, Math.min(.6, (PX - cam.ox) / W * 1.5)) * hm + cur.panel * -.0 : cur.look) + (calm ? 0 : Math.sin(t / 2700) * .07), N = mat(0, fy, fz, fs, look, pit, look * .12);
    const show = home; // الراوي في شاشة البداية بس
    if (show) draw(narr, N);
    if (show && (calm || t % 5200 > 170)) { gl.uniform3f(U('A'), 0, 0, 0); eyeCol(mix([1, .72, .25], [1, .16, .08], Math.max(R, D * .8)).map(v => v * (1 - j * .2))); draw(eyeG, N); eyeCol(null); }
    if (home) for (const s of [-1, 1]) draw(hand, mat(s * 118 * S, 2 * S, far + (18 + (calm ? 0 : 3 * Math.max(0, Math.sin(t / 700 + s)))) * S, 2.7 * S, s * -.35, 0, 0));
    people(ppl, t, look0.a, cam, K, Q, FC); if (K || Q) (K || Q).draw();
    if (D < .85 && !K && !Q && (!FC || FC.me || fcv < .5)) for (const [x, ch] of cand(x0, S)) draw(flame, mat(x, ch + 3 * S, cz, S * 1.5 * (1 - D), t / 300, calm ? 0 : Math.sin(t / 130 + x) * .12, calm ? 0 : Math.sin(t / 170 + x) * .16, fk + .15));
    if (G3 && G3.shooter === 'me' && FC && FC.v) myRifle(cam, [FC.v.x, FC.v.y - 6 * FC.v.fs, FC.v.z + 6 * FC.v.fs], G3.me, calm ? 1 : ez((performance.now() - G3.t0 - 200) / 700), look0.a, t);
    if (home) { sparks(); for (let i = 0; i < 34; i++) { const g = i * 137.5, u = (t / 14000 + i * .037) % 1; gl.uniform1f(U('Z'), .75 * Math.sin(u * 3.14)); draw(SPK[2], mat(Math.sin(g) * 420 * S + Math.sin(t / 2300 + i) * 16, (20 + u * 330) * S, far + (Math.cos(g) * 190 + 60) * S, (1.1 + i % 3 * .5) * S, t / 700 + i)); } gl.uniform1f(U('Z'), 1); } // غبار وشرر بالهوا
    if (home) logo3(t, cam, W, H); else lgT = 0;
    if ((!home || C3 && C3.menu) && !K && !Q && (C3 || tosses.length)) cards3(t, cam, W, H, ppl, look0.a);
  }
  // لون العيون: نبني نسخة ملونة عند تغيره بس
  let ek = '', eyeRaw = eyeG; function eyeCol(c) { if (!c) return; const k = c.map(v => v.toFixed(1)).join(); if (k === ek) return; ek = k; gl.deleteBuffer(eyeRaw.b); const m = mesh(); for (const s of [-1, 1]) m.box(s * 1.85, .2, 4.2, 1.1, 1, .2, c, { lit: 0 }); eyeRaw = eyeG = m.done(); }
  let last = 0; Scene.frame = frame;
  Scene.start = () => { (function loop(t) { if (!Scene.hold) requestAnimationFrame(loop); if (document.hidden || t - last < 48) return; last = t; frame(t); })(0); };
})(self);

/* رسومات الورق: نفس رسومات art.js بس تنرسم بدقة قديمة وألوان حبر، والوجوه ثري دي */
(function (root) {
  'use strict';
  const A = root.Art, { WHO, PROPS } = A.raw, css = document.head.appendChild(document.createElement('style')).sheet, rule = (c, u) => css.insertRule(`.px-${c}{background-image:url(${u})}`, css.cssRules.length);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], tag = (c, x = '') => `<i class="px ${x} px-${c}"></i>`;
  const img = svg => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(svg); });
  const size = (s, w, h) => s.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `);
  function crush(x, w, h, sat, warm) { // ألوان قليلة منقطة
    const d = x.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const n = i / 4, q = (BAY[(n % w % 4) + ((n / w | 0) % 4) * 4] / 16 - .47) * 38, l = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; p[i + 3] = p[i + 3] > 110 ? 255 : 0;
      for (let k = 0; k < 3; k++) p[i + k] = Math.round(Math.max(0, (l + (p[i + k] - l) * sat) * warm[k] + q) / 42) * 42;
    }
    x.putImageData(d, 0, 0);
  }
  async function ras(name, svg, w, h, sat, warm) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(await img(size(svg, w, h)), 0, 0, w, h); crush(x, w, h, sat, warm); rule(name, c.toDataURL()); }
  const old = { icon: A.icon, portrait: A.portrait }, jobs = [];
  for (const k of A.raw.icons) jobs.push(ras('i-' + k, old.icon(k), 42, 42, .72, [.92, .84, .72]));
  jobs.push(ras('back', A.back, 40, 56, .75, [.85, .76, .66]), ras('deck', A.deck, 40, 56, .7, [.8, .72, .62]));
  if (root.Scene.ok) {
    for (const k in WHO) {
      const o = WHO[k], c = root.Scene.portrait(o, o.bg); rule('p-' + k, c.toDataURL());
      jobs.push((async () => { const s = document.createElement('canvas'); s.width = 64; s.height = 80; const x = s.getContext('2d'); x.drawImage(await img(size(`<svg viewBox="0 0 120 150">${PROPS[o.prop]}</svg>`, 64, 80)), 0, 0); crush(x, 64, 80, .75, [.9, .8, .66]); const y = c.getContext('2d'); for (let i = 0; i < 4; i++) y.drawImage(s, i * 64, 0); rule('p-' + k, c.toDataURL()); })());
    }
    A.portrait = k => tag('p-' + k, 'po');
  }
  // خامة أوراق المحاكمة المجسمة: الظهر، ثلاث وجوه، وحافة
  A.ready3 = root.Scene.ok && (async () => {
    try { await Promise.race([document.fonts.load('700 20px Handjet', 'مسالم'), new Promise(r => setTimeout(r, 2500))]); } catch {}
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'), pic = async (s, X, Y, W, H, w, h) => { const q = document.createElement('canvas'); q.width = W; q.height = H; const y = q.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(await img(size(s, w, h)), 0, 0, W, H); crush(y, W, H, .78, [.95, .86, .74]); x.drawImage(q, X, Y); };
    const back = A.raw.back; x.fillStyle = '#24120b'; x.fillRect(0, 0, 64, 128); await pic(back, 2, 3, 60, 122, 120, 168);
    let k = 1; for (const [r, name, bg, ln] of [['inn', 'مسالم', [205, 178, 128], '#6b4a2c'], ['tra', 'خائن', [176, 84, 60], '#7a140c'], ['eld', 'الشايب', [222, 172, 88], '#8a5a14']]) {
      const X = k++ % 4 * 64; for (let i = 0; i < 64; i += 2) for (let j = 0; j < 128; j += 2) { const e = Math.min(i, j / 2, 62 - i, (126 - j) / 2), v = 1 + (Math.random() - .5) * .1 - (e < 8 ? (8 - e) * .035 : 0); x.fillStyle = `rgb(${bg.map(b => b * v | 0)})`; x.fillRect(X + i, j, 2, 2); }
      x.fillStyle = '#24120b'; x.fillRect(X, 0, 64, 2); x.fillRect(X, 126, 64, 2); x.fillRect(X, 0, 2, 128); x.fillRect(X + 62, 0, 2, 128); x.strokeStyle = ln; x.lineWidth = 2; x.strokeRect(X + 5, 7, 54, 114);
      await pic(old.icon(r), X + 9, 14, 46, 64, 92, 92); x.save(); x.translate(X + 32, 101); x.scale(1, 1.4); x.fillStyle = '#1a0a06'; x.font = '700 19px Handjet, Tajawal, Tahoma, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(name, 0, 0); x.restore();
    }
    x.fillStyle = '#b89a68'; x.fillRect(0, 128, 64, 128); root.Scene.cardTex(c);
    // ورق القائمة الرئيسية
    x.clearRect(0, 0, 256, 256); x.fillStyle = '#24120b'; x.fillRect(0, 0, 64, 128); await pic(back, 2, 3, 60, 122, 120, 168);
    for (const [i, ic, bg, ln] of [[1, 'tra', [186, 78, 52], '#6a100a'], [2, 'consp', [176, 150, 112], '#4a2f5a'], [3, 'pardon', [206, 180, 130], '#6b4a2c'], [5, 'mask', [190, 166, 122], '#28505c'], [6, 'link', [214, 164, 78], '#8a5a14']]) {
      const X = i % 4 * 64, Y = (i / 4 | 0) * 128; for (let a = 0; a < 64; a += 2) for (let b = 0; b < 128; b += 2) { const e = Math.min(a, b / 2, 62 - a, (126 - b) / 2), v = 1 + (Math.random() - .5) * .12 - (e < 9 ? (9 - e) * .04 : 0); x.fillStyle = `rgb(${bg.map(q => q * v | 0)})`; x.fillRect(X + a, Y + b, 2, 2); }
      x.fillStyle = '#24120b'; for (const q of [[0, 0, 64, 2], [0, 126, 64, 2], [0, 0, 2, 128], [62, 0, 2, 128]]) x.fillRect(X + q[0], Y + q[1], q[2], q[3]); x.strokeStyle = ln; x.lineWidth = 3; x.strokeRect(X + 6, Y + 8, 52, 112); x.fillStyle = ln; for (const [a, b] of [[11, 14], [49, 14], [11, 108], [49, 108]]) x.fillRect(X + a, Y + b, 4, 6);
      await pic(old.icon(ic), X + 9, Y + 32, 46, 64, 92, 92);
    }
    x.fillStyle = '#b89a68'; x.fillRect(0, 128, 64, 128); root.Scene.cardTex(c, true);
  })();
  A.icon = k => tag('i-' + k); A.back = tag('back'); A.deck = tag('deck'); A.ready = Promise.allSettled(jobs);
  // ورق قديم مبقع
  const c = document.createElement('canvas'); c.width = 40; c.height = 56; const x = c.getContext('2d');
  for (const [name, base] of [['pap', [205, 178, 128]], ['drk', [38, 27, 22]]]) {
    for (let i = 0; i < 40; i++) for (let j = 0; j < 56; j++) { const e = Math.min(i, j, 39 - i, 55 - j), v = (Math.random() - .5) * .1 + (e < 5 ? -(5 - e) * .045 : 0) + .05 * Math.sin(i * .35 + j * .2); x.fillStyle = `rgb(${base.map(b => b * (1 + v) | 0)})`; x.fillRect(i, j, 1, 1); }
    document.documentElement.style.setProperty('--' + name, `url(${c.toDataURL()})`);
  }
  // صوت الغرفة: همهمة واطية وريح وطقطقة شموع
  let ac, vol; root.Drone = {
    set(on) {
      if (!ac) { if (!on) return; try {
        ac = new AudioContext(); vol = ac.createGain(); vol.gain.value = 0; vol.connect(ac.destination);
        for (const [f, g] of [[55, .05], [55.6, .05], [82.2, .022], [110.7, .012]]) { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; v.gain.value = g; o.connect(v).connect(vol); o.start(); }
        const n = ac.sampleRate * 6, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0, k = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * .02; if (Math.random() < 4 / ac.sampleRate) k = .5; k *= .985; d[i] = l * (.7 + .3 * Math.sin(i / n * 6.283)) + (Math.random() - .5) * k * .5; }
        const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.loop = true; v.gain.value = .16; s.connect(v).connect(vol); s.start();
      } catch { ac = null; return; } }
      if (on && ac.state === 'suspended') ac.resume(); vol.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, on ? 1.5 : .15);
    },
  };
  root.Scene.ok && root.Scene.start();
})(self);
