/* The moving background of the opening page: Ad Studio's own 3D feed (engine.js), carrying enquiries
   instead of ads. Decoration only. It stops when the page is hidden, when the list itself is open,
   and on devices too slow to draw it smoothly. */
(function () {
  'use strict';
  var TN = window.Tunnel, cv = document.getElementById('gl'), T = null, tried = false, on = false, raf = 0, last = 0, time = 0, travel = 0, vel = 0, sy = 0, dpr, W, H, ready = false;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = Math.min(innerWidth, innerHeight) < 700, fine = matchMedia('(pointer: fine)').matches;
  var N = phone ? 34 : 64, COLS = 4, ROWS = 4, TILES = 16, TW = phone ? 256 : 384, TH = TW * 1.25, slow = 0, frames = 0, still = false;
  var data = new Float32Array(N * 10), sorted = new Float32Array(N * 10), order = Array.from({ length: N }, function (_, i) { return i; });
  var mx = 0, my = 0, tx = 0, ty = 0, seen = false;
  var BG = { hero: [[.008, .009, .018], [.05, .36, .4], [.3, .12, .55]], demo: [[.045, .03, .1], [.62, .2, .28], [.28, .16, .66]], how: [[.02, .055, .065], [.05, .5, .44], [.32, .5, .1]], doubts: [[.03, .035, .1], [.16, .28, .72], [.6, .14, .44]] };
  var bg = BG.hero.map(function (c) { return c.slice(); }), hole = 1, blob = 1;
  var lerp = function (a, b, k) { return a + (b - a) * k; }, mod = function (a, n) { return ((a % n) + n) % n; }, ss = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  var hash = function (i, k) { var s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- the 16 cards ---------- */
  function atlas() {
    var c = document.createElement('canvas'); c.width = TW * COLS; c.height = TH * ROWS; var x = c.getContext('2d');
    var J = '"Plus Jakarta Sans",system-ui,sans-serif', I = 'Inter,system-ui,sans-serif', M = '"JetBrains Mono",monospace';
    var rr = function (a, b, w, h, r, f) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill(); };
    var tx_ = function (s, a, b, font, f, al) { x.font = font; x.fillStyle = f; x.textAlign = al || 'left'; x.fillText(s, a, b); };
    var lines = function (s, a, b, lh, font, f, al) { s.split('\n').forEach(function (l, i) { tx_(l, a, b + i * lh, font, f, al); }); };
    var grad = function (a, b, d) { var g = x.createLinearGradient(0, 0, 400, 500); g.addColorStop(0, a); g.addColorStop(.55, b); g.addColorStop(1, d || b); return g; };
    var full = function (f) { x.fillStyle = f; x.fillRect(0, 0, 400, 500); };
    var pill = function (s, a, b, f, k) { x.font = '700 19px ' + J; var w = x.measureText(s).width + 40; rr(a, b, w, 46, 23, f); tx_(s, a + 20, b + 30, '700 19px ' + J, k); };
    var chat = function (from, q, a, dark) { full(dark ? '#0B141A' : '#EFEAE2'); x.fillStyle = dark ? '#1F2C34' : '#075E54'; x.fillRect(0, 0, 400, 82); x.beginPath(); x.arc(48, 41, 22, 0, 7); x.fillStyle = '#A58BFF'; x.fill(); tx_(from[0], 48, 49, '700 22px ' + J, '#fff', 'center'); tx_(from, 86, 49, '700 23px ' + J, '#fff');
      var n = q.split('\n').length; rr(22, 112, 290, 34 + n * 32, 16, dark ? '#1F2C34' : '#fff'); lines(q, 42, 152, 32, '500 23px ' + J, dark ? '#E9EDEF' : '#111B21'); var y = 170 + n * 32, m = a.split('\n').length; rr(70, y, 308, 34 + m * 32, 16, dark ? '#005C4B' : '#D9FDD3'); lines(a, 90, y + 40, 32, '500 23px ' + J, dark ? '#E9EDEF' : '#111B21'); };
    var D = [
      function () { chat('Neha', 'Hi, monthly\nfees kitni hai?', 'Hi Neha! Monthly\nfees ₹1,500 hai.\nKal aa sakti hain?'); },
      function () { full(grad('#FF5F8F', '#C13CFF', '#5B4BFF')); lines('Kya\nrate\nhai?', 34, 150, 104, '800 112px ' + I, '#fff'); pill('Reply now', 34, 412, '#fff', '#5B2BD0'); },
      function () { full('#F7F5FF'); tx_('FRI', 200, 92, '700 30px ' + M, '#E0457B', 'center'); tx_('18', 200, 290, '800 210px ' + I, '#120F2A', 'center'); tx_('Visit, 6:30 pm', 200, 352, '700 30px ' + J, '#120F2A', 'center'); pill('Pooja, yoga', 122, 400, '#120F2A', '#fff'); },
      function () { chat('Amit', 'Personal training\nka rate?', 'Hi Amit, monthly\n₹4,000 se shuru.', true); },
      function () { full(grad('#04050A', '#1B1147', '#3A1B74')); lines('3 days.\nNo reply\nyet.', 34, 130, 78, '200 76px ' + I, '#EEEDF7'); pill('Ask once more', 34, 412, '#7EF0FF', '#04050A'); },
      function () { full('#FFC37A'); lines('She\njoined.', 34, 190, 96, '800 96px ' + I, '#20102E'); tx_('Dev Patel, ₹2,500', 34, 340, '700 27px ' + J, '#20102E'); pill('From Instagram', 34, 412, '#20102E', '#FFC37A'); },
      function () { full('#FFFFFF'); tx_('TODAY', 34, 70, '700 22px ' + M, '#7B5CFF'); ['Neha', 'Amit', 'Karan', 'Sana'].forEach(function (n, i) { var y = 104 + i * 88; rr(34, y, 332, 72, 16, i ? '#F1EFFB' : '#EDE6FF'); tx_(n, 58, y + 45, '700 26px ' + J, '#120F2A'); rr(262, y + 16, 84, 40, 20, i > 2 ? '#CFCBE2' : '#25D366'); tx_(i > 2 ? 'Mon' : 'Reply', 304, y + 43, '700 18px ' + J, '#06210F', 'center'); }); },
      function () { full(grad('#0A3D3A', '#0E6B5C', '#25D366')); lines('New\nenquiry', 34, 150, 78, '800 78px ' + I, '#fff'); tx_('from your ad, 9:42 pm', 34, 290, '600 26px ' + J, '#D9FFE9'); pill('Open WhatsApp', 34, 412, '#fff', '#0A3D3A'); },
      function () { chat('Ritu', 'Bridal makeup ka\nkya charge hai?', 'Namaste Ritu!\n₹8,000 se shuru hai.'); },
      function () { full('#7EF0FF'); lines('Asked\nonce.\nForgotten\nnever.', 34, 118, 82, '800 72px ' + I, '#062A3A'); tx_('Follow-up on day 3 and day 10', 34, 446, '700 21px ' + J, '#062A3A'); },
      function () { full('#120F2A'); tx_('DECEMBER', 34, 74, '600 22px ' + M, '#B9A8FF'); [['Asked', 1, '#7EF0FF'], ['Replied', .84, '#A58BFF'], ['Visited', .5, '#FF6FB1'], ['Joined', .32, '#FFC37A']].forEach(function (r, i) { var y = 128 + i * 88; tx_(r[0], 34, y, '700 24px ' + J, '#EEEDF7'); rr(34, y + 14, 332 * r[1], 28, 14, r[2]); }); },
      function () { full(grad('#FFE3EE', '#FFC2DA', '#FF9CC2')); lines('Class 10\nmaths\nbatch?', 34, 140, 80, '800 74px ' + I, '#4A0F2C'); pill('Vidya Classes', 34, 412, '#4A0F2C', '#FFE3EE'); },
      function () { chat('Sana', 'Zumba ka time\nkya hai?', 'Shaam 6 baje, Sana.\nEk din try karein?', true); },
      function () { full('#EEEDF7'); lines('Missed\ncall', 34, 150, 88, '200 92px ' + I, '#04050A'); tx_('Unknown number, 1:15 pm', 34, 292, '600 25px ' + J, '#4A4860'); pill('Save and reply', 34, 412, '#FF6FB1', '#2A0716'); },
      function () { full(grad('#7C5CFF', '#EC4B7E', '#FF9F43')); lines('Every\nenquiry\ngets a\nreply.', 34, 118, 84, '800 82px ' + I, '#fff'); tx_('Ad Studio', 34, 446, '600 22px ' + M, '#fff'); },
      function () { full('#0B1020'); tx_('WALK-IN', 34, 74, '600 22px ' + M, '#8FF5D2'); lines('Karan\nwants a\nmembership', 34, 170, 66, '300 58px ' + I, '#EEEDF7'); pill('Visit fixed', 34, 412, '#8FF5D2', '#062A20'); }
    ];
    D.forEach(function (f, i) { x.save(); x.beginPath(); x.rect(i % COLS * TW, Math.floor(i / COLS) * TH, TW, TH); x.clip(); x.translate(i % COLS * TW, Math.floor(i / COLS) * TH); x.scale(TW / 400, TW / 400); f(); x.restore(); });
    T.setAtlas(c, COLS, ROWS);
  }

  function size() { W = innerWidth; H = innerHeight; if (T) T.resize(Math.round(W * dpr), Math.round(H * dpr)); }
  function section() { var s = 'hero'; document.querySelectorAll('[data-s]').forEach(function (e) { if (e.getBoundingClientRect().top < H * .55) s = e.getAttribute('data-s'); }); return s; }
  function paint(dt) {
    var a = W / H, tan = Math.tan((a < .8 ? 72 : 50) * Math.PI / 360), g = phone ? 0.85 : 0.56, L = N * g, ex = a > 1 ? 1 + (a - 1) * .55 : .72, ey = a > 1 ? .88 : 1.15, i;
    var ns = scrollY, dv = dt ? (ns - sy) / dt : 0; sy = ns; vel = lerp(vel, reduce ? 0 : Math.max(-1.4, Math.min(1.4, dv / 2600)), Math.min(1, dt * 7));
    if (!reduce) travel += dt * .3; var tr = travel + sy * .0042, k = Math.min(1, dt * 5); mx = lerp(mx, tx, k); my = lerp(my, ty, k);
    var s = section(), c = BG[s] || BG.hero, q = still || !dt ? 1 : 1 - Math.pow(.08, dt); if (document.body.dataset.sec !== s) document.body.dataset.sec = s;
    bg = bg.map(function (v, m) { return v.map(function (n, j) { return lerp(n, c[m][j], q); }); }); hole = lerp(hole, s === 'hero' ? 1 : .72, q); blob = lerp(blob, s === 'hero' ? (phone ? .55 : .85) : 0, q);
    for (i = 0; i < N; i++) {
      var z = -mod(i * g - tr, L) - .3, an = i * 2.39996 + tr * .045, R = (phone ? 1.55 : 2) + hash(i, 1) * .75, hx = Math.cos(an) * R * ex, hy = Math.sin(an) * R * ey, o = i * 10;
      data[o] = hx; data[o + 1] = hy; data[o + 2] = z; data[o + 3] = hy * .08; data[o + 4] = -hx * .1; data[o + 5] = 1; data[o + 6] = i * 7 % TILES + .0005; /* the nudge stops rounding from mixing two pictures */ data[o + 7] = ss(.4, 2, -z) * (1 - ss(L * .78, L, -z)); data[o + 8] = 1; data[o + 9] = hash(i, 1);
    }
    order.sort(function (p, r) { return data[p * 10 + 2] - data[r * 10 + 2]; }); for (i = 0; i < N; i++) sorted.set(data.subarray(order[i] * 10, order[i] * 10 + 10), i * 10);
    T.render({ proj: TN.M.perspective(Math.atan(tan) * 2, a, .1, 90), view: TN.M.lookAt([mx * .35, my * .22, 0], [mx * .08, my * .05, -10], [0, 1, 0]), time: time, vel: vel, bend: .1, postVel: vel, mouse: fine && seen ? [tx, ty] : [9, 9], fog: bg[0], fogRange: [3.5, L * .62], data: sorted, count: N, bg0: bg[0], bg1: bg[1], bg2: bg[2], rip: [0, 0, -1], hole: hole, blob: blob, cam: [mx, my], travel: tr, dpr: dpr, grain: reduce ? .03 : .055 });
  }
  function frame(now) {
    raf = 0; if (!on || !ready || document.hidden) return; var real = (now - last) / 1000, dt = Math.min(.05, real); last = now; time += reduce ? 0 : dt; paint(dt); frames++;
    if (frames > 2) { slow = real > .03 ? slow + (real > .12 ? 6 : 1) : Math.max(0, slow - 1); }
    if (slow > 24) { slow = 0; if (dpr > .8) { dpr = Math.max(.75, dpr - .3); size(); } else still = true; }
    if (!reduce && !still) raf = requestAnimationFrame(frame);
  }
  function kick() { if (raf || !on || !ready) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  function begin() {
    tried = true; dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 1.5);
    try { T = TN && TN.create(cv, N); } catch (e) { T = null; } if (!T) return; size();
    cv.addEventListener('webglcontextlost', function () { ready = false; cv.classList.remove('live'); });
    var F = document.fonts, go = function () { atlas(); ready = true; cv.classList.add('live'); kick(); };
    var wait = F ? Promise.all(['200 40px Inter', '800 40px Inter', '700 20px "Plus Jakarta Sans"', '600 20px "JetBrains Mono"'].map(function (f) { return F.load(f).catch(function () {}); })) : Promise.resolve();
    Promise.race([wait, new Promise(function (r) { setTimeout(r, 2500); })]).then(go);
  }
  addEventListener('resize', function () { if (T) { size(); kick(); } }); addEventListener('scroll', function () { if (on && !raf) kick(); }, { passive: true });
  addEventListener('pointermove', function (e) { if (fine) { seen = true; tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
  document.addEventListener('visibilitychange', kick);
  window.SCENE = { show: function (v) { on = v; cv.hidden = !v; if (!v) { delete document.body.dataset.sec; return; } if (!tried) begin(); else kick(); } };
})();
