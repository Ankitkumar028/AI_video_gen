// Drawings made only for this Short. Everything stays inside K.safe (x 60-900, y 220-1500).
(() => {
  const T = Studio.types, { g } = Studio.K, CX = 480;
  const pop = (K, q, x, y, fn) => K.alpha(q * 3, () => K.at(x, y, .6 + .4 * K.back(q), 0, fn));
  const tick = (K, x, y, r, q, color) => { if (q > 0) K.line([[x - r * .5, y], [x - r * .12, y + r * .4], [K.lerp(x - r * .12, x + r * .55, Math.max(0, q * 2 - 1)), K.lerp(y + r * .4, y - r * .45, Math.max(0, q * 2 - 1))]].slice(0, q < .5 ? 2 : 3), color, r * .16); };
  const bubble = (K, x, y, w, h, fill, tailLeft) => { K.box(x, y, w, h, 28, fill); g.beginPath(); if (tailLeft) { g.moveTo(x, y + 10); g.lineTo(x - 26, y); g.lineTo(x + 30, y + 40); } else { g.moveTo(x + w, y + 10); g.lineTo(x + w + 26, y); g.lineTo(x + w - 30, y + 40); } g.fillStyle = fill; g.fill(); };
  const lock = (K, x, y, sc, color, shake) => K.at(x + shake, y, sc, 0, () => { g.beginPath(); g.arc(0, -90, 75, Math.PI, 0); g.strokeStyle = K.L.muted; g.lineWidth = 26; g.stroke(); K.box(-110, -95, 220, 190, 26, color); K.box(-16, -30, 32, 70, 14, K.L.bg); });

  // a chat group with the scary forward; at the end, our reply goes into the same chat
  T.forward = (K, s) => {
    const L = K.L, b = K.safe, end = s.d.ending, q = 1; // visible from frame 0: a Short's first frame is often its cover
    K.box(b.x, 300, b.w, 120, 24, L.panel); g.beginPath(); g.arc(b.x + 70, 360, 36, 0, 7); g.fillStyle = L.second; g.fill();
    K.text('Family Group', b.x + 130, 352, { size: 46, max: 600, maxLines: 1 }); K.text('23 members', b.x + 130, 395, { size: 30, color: L.muted, weight: 400, max: 600, maxLines: 1 });
    K.alpha(end ? .45 : 1, () => pop(K, end ? 1 : q, b.x + 30, 500, () => {
      bubble(K, 0, 0, 760, end ? 420 : 520, L.panel, true);
      K.text('↪ Forwarded many times', 36, 58, { size: 32, color: L.muted, weight: 400, max: 640, maxLines: 1 });
      K.text('URGENT: AI has broken encryption! UPI and WhatsApp are NOT safe anymore. Share with everyone!!', 36, 130, { size: end ? 52 : 62, max: 690, maxLines: 5 });
    }));
    if (!end) K.alpha(1, () => K.text('Is it true?', CX, 1200, { size: 110, align: 'center', color: L.accent, max: 820, maxLines: 1 }));
    if (end) { const r = s.p(0, .5); pop(K, r, b.x + 200, 980, () => { bubble(K, 0, 0, 620, 230, '#1F5C55', false); K.text('Not hacked. The real risk is the scam. Watch this:', 34, 75, { size: 46, max: 560, maxLines: 3 }); });
      K.alpha(s.p(0, 1) * (.6 + .4 * Math.sin(s.t * 6)), () => K.text('Send it here ↑', CX, 1290, { size: 56, align: 'center', color: L.accent, max: 800, maxLines: 1 })); }
  };
  T.shield = (K, s) => {
    const L = K.L, q = K.ease(s.t / .5), cy = 720;
    K.alpha(q, () => { g.beginPath(); g.arc(CX, cy, 230 * (.7 + .3 * K.back(s.t / .5)), 0, 7); g.fillStyle = 'rgba(53,194,180,.16)'; g.fill(); g.lineWidth = 14; g.strokeStyle = L.second; g.stroke(); });
    tick(K, CX, cy - 10, 200, K.ease((s.t - .3) / .7), L.second);
    K.alpha(s.p(0, .6), () => { K.text('NOT HACKED', CX, 1110, { size: 120, align: 'center', color: L.second, max: 820, maxLines: 1 }); K.text('UPI  ·  WhatsApp', CX, 1200, { size: 54, align: 'center', color: L.muted, weight: 400, max: 820, maxLines: 1 }); });
  };
  T.fishhook = (K, s) => {
    const L = K.L, q = K.ease(s.t / 1.4), y0 = 560, y1 = K.lerp(y0, 920, q);
    K.text('Real risk', CX, 300, { size: 54, align: 'center', color: L.muted, weight: 400, max: 800, maxLines: 1 });
    pop(K, K.ease(s.t / .4), CX, 470, () => { bubble(K, -260, -90, 520, 150, L.panel, true); K.text('↪ "AI broke UPI!"', 0, 5, { size: 50, align: 'center', max: 480, maxLines: 1 }); });
    K.line([[CX, y0], [CX, y1]], L.muted, 8);
    if (q >= 1) { const r = K.ease((s.t - 1.4) / .5); K.alpha(r, () => { g.beginPath(); g.arc(CX - 70, 920, 70, 0, Math.PI); g.strokeStyle = L.danger; g.lineWidth = 16; g.lineCap = 'round'; g.stroke(); K.line([[CX - 140, 920], [CX - 110, 870]], L.danger, 16);
      K.text('The scam', CX, 1150, { size: 110, align: 'center', color: L.danger, max: 820, maxLines: 1 }); K.text('that follows the forward', CX, 1230, { size: 50, align: 'center', weight: 400, max: 820, maxLines: 1 }); }); }
  };
  T.papers = (K, s) => {
    const L = K.L;
    for (let i = 2; i >= 0; i--) { const q = K.ease((s.t - i * .25) / .5); K.alpha(q, () => K.at(CX + i * 34 - 34, 760 - i * 30 + 60 * (1 - q), 1, (i - 1) * .05, () => {
      K.box(-260, -340, 520, 680, 18, i ? '#C9C2B4' : L.ink); if (i) return;
      K.text('Research paper', -210, -250, { size: 46, color: L.bg, max: 420, maxLines: 1 }); K.text('Anthropic', -210, -195, { size: 34, color: '#5A5F70', weight: 400, max: 420, maxLines: 1 });
      for (let r = 0; r < 9; r++) K.box(-210, -130 + r * 50, r % 4 === 3 ? 260 : 420, 16, 8, '#B9B3A6'); })); }
    pop(K, K.ease((s.t - 1) / .4), 720, 470, () => K.at(0, 0, 1, .12, () => { K.box(-120, -50, 240, 100, 20, L.accent); K.text('30 Nov', 0, 18, { size: 50, align: 'center', color: L.bg, max: 220, maxLines: 1 }); }));
    K.alpha(s.p(0, 1), () => K.text('New AI research', CX, 1240, { size: 70, align: 'center', max: 820, maxLines: 1 }));
  };
  T.locks = (K, s) => {
    const L = K.L, a = s.p(0, .5), r = s.p(1, .5), shake = a * Math.sin(s.t * 30) * 6 * (r < 1 ? 1 : 0);
    K.alpha(a, () => { lock(K, 270, 640, 1, L.accent, shake); K.text('Future', 270, 860, { size: 64, align: 'center', color: L.accent, max: 360, maxLines: 1 }); K.text('post-quantum, being studied', 270, 925, { size: 36, align: 'center', weight: 400, color: L.muted, max: 360, maxLines: 2 });
      for (let i = 0; i < 6; i++) { const u = (s.t * 1.4 + i / 6) % 1; K.alpha(1 - u, () => K.box(270 + Math.cos(i * 1.7) * (130 + 90 * u) - 6, 600 + Math.sin(i * 1.7) * (120 + 90 * u) - 6, 12, 12, 6, L.accent)); } });
    K.alpha(r, () => { lock(K, 690, 640, 1, L.second, 0); g.beginPath(); g.arc(800, 500, 58, 0, 7); g.fillStyle = L.ink; g.fill(); tick(K, 800, 500, 80, s.p(1, .9), L.bg); K.text('Today', 690, 860, { size: 64, align: 'center', color: L.second, max: 360, maxLines: 1 }); K.text('no practical threat found', 690, 925, { size: 36, align: 'center', weight: 400, color: L.muted, max: 360, maxLines: 2 }); });
  };
  T.galaxy = (K, s) => {
    const L = K.L, q = s.p(0, 1.2), cx = 520, cy = 730;
    K.alpha(q, () => { for (let i = 0; i < 420; i++) { const arm = i % 3, d = (i / 420) ** .7 * 300, a = arm * 2.09 + d / 70 + s.t * .25, j = Math.sin(i * 12.9) * 18;
      K.box(cx + Math.cos(a) * d + j - 3, cy + Math.sin(a) * d * .62 + Math.cos(i * 7.3) * 14 - 3, 6, 6, 3, i % 7 ? 'rgba(246,241,231,.75)' : L.accent); }
      g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fillStyle = L.ink; g.fill(); K.text('computing the attack needs', cx, 1000, { size: 40, align: 'center', color: L.muted, weight: 400, max: 760, maxLines: 1 }); });
    K.alpha(K.ease(s.t / .5), () => { K.box(130, 1140, 130, 82, 8, L.panel, L.muted, 3); K.box(110, 1222, 170, 14, 6, L.muted); K.text('a laptop', 195, 1285, { size: 34, align: 'center', color: L.muted, weight: 400, max: 300, maxLines: 1 }); });
    K.alpha(K.ease((s.t / s.dur - .62) / .12), () => K.text('"Galactic"', CX, 330, { size: 110, align: 'center', color: L.accent, max: 820, maxLines: 1 }));
  };
  T.stamps = (K, s) => {
    const L = K.L, f = s.t / s.dur;
    const card = (y, at, stampAt, title, note, icon) => { const q = K.ease((f - at) / .1), st = (f - stampAt) / .07;
      K.alpha(q, () => { K.box(K.safe.x + 40 * (1 - q), y, K.safe.w, 330, 26, L.panel); icon(K.safe.x + 90, y + 110); K.text(title, K.safe.x + 170, y + 125, { size: 54, max: 640, maxLines: 2 }); K.text(note, K.safe.x + 50, y + 280, { size: 36, color: L.muted, weight: 400, max: 400, maxLines: 1 }); });
      if (st > 0) K.alpha(st * 3, () => K.at(700, y + 262, (2 - K.back(st)) * .8, -.14, () => { K.box(-200, -62, 400, 124, 18, 'rgba(255,77,94,.12)', L.danger, 10); K.text('IGNORE', 0, 30, { size: 88, align: 'center', color: L.danger, max: 380, maxLines: 1 }); })); };
    card(380, 0, .3, '"Install this security update"', 'an app link in a message', (x, y) => { K.box(x - 34, y - 50, 68, 100, 12, null, L.accent, 6); K.box(x - 8, y + 30, 16, 6, 3, L.accent); });
    card(800, .4, .72, '"Re-verify your bank account"', 'a phone call', (x, y) => { K.line([[x - 30, y - 40], [x - 30, y + 20], [x + 30, y + 46]], L.accent, 12); });
  };
  T.call = (K, s) => {
    const L = K.L, f = s.t / s.dur, x = K.ease((f - .55) / .15);
    K.phone(CX, 770, 920, (w, h) => {
      K.text('Incoming call', CX, 470, { size: 38, align: 'center', color: L.muted, weight: 400, max: 400, maxLines: 1 });
      K.text('"Bank Support"', CX, 545, { size: 54, align: 'center', max: 400, maxLines: 1 });
      K.alpha(K.ease(s.t / .5), () => { bubble(K, CX - 190, 630, 380, 230, '#2A3048', true); K.text('Please share your OTP and UPI PIN', CX - 160, 700, { size: 40, max: 320, maxLines: 3 }); });
      if (x > 0) { K.line([[CX - 200, 630], [K.lerp(CX - 200, CX + 200, x), K.lerp(630, 860, x)]], L.danger, 10); K.line([[CX + 200, 630], [K.lerp(CX + 200, CX - 200, x), K.lerp(630, 860, x)]], L.danger, 10); }
      K.alpha(x, () => K.text('Banks never ask', CX, 950, { size: 48, align: 'center', color: L.danger, max: 400, maxLines: 1 }));
      const pulse = 1 + .08 * Math.sin(s.t * 8); for (const [dx, c] of [[-100, L.danger], [100, L.second]]) { g.beginPath(); g.arc(CX + dx, 1100, 52 * (c === L.danger ? pulse : 1), 0, 7); g.fillStyle = c; g.fill(); }
    });
  };
  T.helpline = (K, s) => {
    const L = K.L, q = K.ease(s.t / .5), ring = Math.sin(s.t * 18) * .12 * (s.t % 1.2 < .5 ? 1 : 0);
    K.at(CX, 520, .8 + .2 * K.back(s.t / .5), ring, () => { K.alpha(q, () => { g.beginPath(); g.arc(0, 0, 130, 0, 7); g.fillStyle = L.accent; g.fill(); K.line([[-50, -55], [-55, 15], [10, 70], [60, 55]], L.bg, 34); }); });
    K.alpha(s.p(0, .5), () => K.text('1930', CX, 960, { size: 300, align: 'center', color: L.accent, max: 820, maxLines: 1 }));
    K.alpha(s.p(0, 1.5), () => { K.text('Cyber fraud helpline', CX, 1080, { size: 56, align: 'center', max: 820, maxLines: 1 }); K.text('or cybercrime.gov.in', CX, 1160, { size: 44, align: 'center', color: L.muted, weight: 400, max: 820, maxLines: 1 }); });
  };
})();

// Covers (9:16). Semi-realistic: lit backgrounds, depth, glass and metal. At most 3 words each, kept in the middle band.
(() => {
  const T = Studio.types, { g } = Studio.K;
  const bg = (K, c1, c2, glow) => {
    const L = K.L, lg = g.createLinearGradient(0, 0, 0, 1920); lg.addColorStop(0, c1); lg.addColorStop(1, c2); g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920);
    const rg = g.createRadialGradient(540, 1000, 50, 540, 1000, 900); rg.addColorStop(0, glow); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 18; i++) { const x = (i * 397) % 1080, y = 200 + (i * 613) % 1600, r = 30 + (i * 37) % 90, b = g.createRadialGradient(x, y, 0, x, y, r);
      b.addColorStop(0, `rgba(255,255,255,${.05 + (i % 3) * .025})`); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    const v = g.createRadialGradient(540, 960, 600, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
  };
  const phone = (K, x, y, h, rot, screen) => K.at(x, y, 1, rot, () => {
    const w = h * .49, r = h * .07;
    g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 90; g.shadowOffsetY = 40; K.box(-w / 2, -h / 2, w, h, r, '#0A0B10'); g.restore();
    const rim = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); rim.addColorStop(0, '#8C93A3'); rim.addColorStop(.35, '#2A2E38'); rim.addColorStop(.7, '#B8BECB'); rim.addColorStop(1, '#3A3F4B');
    K.box(-w / 2, -h / 2, w, h, r, null, null); g.lineWidth = 10; g.strokeStyle = rim; g.stroke();
    const sx = -w / 2 + 22, sy = -h / 2 + 22, sw = w - 44, sh = h - 44; g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, r * .8); g.clip();
    const sg = g.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, '#151A28'); sg.addColorStop(1, '#0C0F18'); g.fillStyle = sg; g.fillRect(sx, sy, sw, sh);
    screen(sx, sy, sw, sh);
    const gl = g.createLinearGradient(sx, sy, sx + sw, sy + sh * .6); gl.addColorStop(0, 'rgba(255,255,255,.13)'); gl.addColorStop(.45, 'rgba(255,255,255,.02)'); gl.addColorStop(.46, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(sx, sy, sw, sh);
    g.restore(); K.box(-w * .14, -h / 2 + 40, w * .28, 34, 17, '#05060A');
  });
  const big = (K, str, y, color, size = 150) => { g.save(); g.font = `700 ${size}px ${K.L.font}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 30;
    let s = size; while (g.measureText(str).width > 900) { s *= .95; g.font = `700 ${s}px ${K.L.font}`; } g.lineWidth = s * .12; g.strokeStyle = '#000'; g.strokeText(str, 540, y); g.shadowBlur = 0; g.fillStyle = color; g.fillText(str, 540, y); g.restore(); };
  const stamp = (K, x, y, rot, word, color) => K.at(x, y, 1, rot, () => { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 25; K.box(-300, -105, 600, 210, 26, 'rgba(20,0,4,.55)', color, 16); g.restore();
    g.font = `700 160px ${K.L.font}`; g.textAlign = 'center'; g.fillStyle = color; g.fillText(word, 0, 58); });

  // A: the forward itself, stamped
  T.thumb = K => {
    const L = K.L; bg(K, '#1A0D14', '#07080D', 'rgba(255,77,94,.28)');
    phone(K, 560, 1020, 1120, -.07, (x, y, w, h) => {
      K.box(x, y, w, 150, 0, '#1E2436'); g.beginPath(); g.arc(x + 70, y + 95, 36, 0, 7); g.fillStyle = L.second; g.fill();
      K.text('Family Group', x + 125, y + 92, { size: 40, max: w - 150, maxLines: 1 }); K.text('online', x + 125, y + 130, { size: 28, color: L.muted, weight: 400, max: 300, maxLines: 1 });
      K.box(x + 30, y + 220, w - 60, 470, 28, '#232A3F'); K.text('↪ Forwarded many times', x + 60, y + 275, { size: 28, color: L.muted, weight: 400, max: w - 120, maxLines: 1 });
      K.text('URGENT!! AI has broken encryption. UPI and WhatsApp NOT safe. Share now!!', x + 60, y + 345, { size: 48, max: w - 120, maxLines: 6 });
      K.text('9:41 AM ✓✓', x + w - 60, y + 665, { size: 26, color: L.muted, weight: 400, align: 'right', max: 300, maxLines: 1 });
      K.box(x + 30, y + h - 120, w - 60, 80, 40, '#1E2436');
    });
    stamp(K, 560, 1200, -.18, 'FAKE?', L.danger); big(K, 'AI BROKE UPI?', 360, '#FFFFFF', 140);
  };
  // B: a real-looking padlock that holds
  T.thumbB = K => {
    const L = K.L; bg(K, '#06171A', '#05070C', 'rgba(53,194,180,.3)');
    K.at(540, 1060, 1, 0, () => {
      g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 80; g.shadowOffsetY = 50; K.box(-260, -150, 520, 440, 60, '#222'); g.restore();
      const sh = g.createLinearGradient(-200, -500, 200, -150); sh.addColorStop(0, '#F2F4F7'); sh.addColorStop(.4, '#8A919E'); sh.addColorStop(.7, '#DDE1E8'); sh.addColorStop(1, '#5D6370');
      g.beginPath(); g.moveTo(-160, -140); g.lineTo(-160, -300); g.arc(0, -300, 160, Math.PI, 0); g.lineTo(160, -140); g.lineWidth = 70; g.strokeStyle = sh; g.lineCap = 'butt'; g.stroke();
      const body = g.createLinearGradient(-260, -150, 260, 290); body.addColorStop(0, '#5FE0D2'); body.addColorStop(.45, '#239C90'); body.addColorStop(1, '#0E4E48');
      K.box(-260, -150, 520, 440, 60, body); const hi = g.createLinearGradient(0, -150, 0, 40); hi.addColorStop(0, 'rgba(255,255,255,.35)'); hi.addColorStop(1, 'rgba(255,255,255,0)'); K.box(-240, -135, 480, 170, 50, hi);
      g.beginPath(); g.arc(0, 30, 50, 0, 7); g.fillStyle = '#062421'; g.fill(); K.box(-20, 50, 40, 110, 14, '#062421');
      for (let i = 0; i < 14; i++) { const a = -2.6 + i * .37, d = 380 + (i % 3) * 40; K.line([[Math.cos(a) * d, Math.sin(a) * d * .9 + 20], [Math.cos(a) * (d + 50), Math.sin(a) * (d + 50) * .9 + 20]], i % 2 ? 'rgba(255,122,51,.8)' : 'rgba(255,255,255,.5)', 7); }
    });
    K.at(800, 650, 1, .25, () => { g.save(); g.shadowColor = 'rgba(255,122,51,.8)'; g.shadowBlur = 40; Studio.K.chip(0, 0, 150, L.accent, 'AI'); g.restore(); });
    big(K, 'NOT HACKED', 380, '#5FE0D2', 160);
  };
  // C: the scam call that is the real danger
  T.thumbC = K => {
    const L = K.L; bg(K, '#1C0A0A', '#07080D', 'rgba(255,77,94,.35)');
    phone(K, 540, 1040, 1120, .06, (x, y, w, h) => {
      const cx = x + w / 2; K.text('Incoming call…', cx, y + 170, { size: 36, align: 'center', color: L.muted, weight: 400, max: w, maxLines: 1 });
      g.beginPath(); g.arc(cx, y + 330, 95, 0, 7); g.fillStyle = '#2A3048'; g.fill(); K.text('🏦', cx, y + 365, { size: 90, align: 'center', max: 200, maxLines: 1 });
      K.text('"Bank Support"', cx, y + 520, { size: 58, align: 'center', max: w - 40, maxLines: 1 });
      K.box(x + 40, y + 590, w - 80, 170, 26, 'rgba(255,77,94,.18)', L.danger, 4); K.text('Share your OTP to keep your UPI safe', cx, y + 655, { size: 38, align: 'center', max: w - 120, maxLines: 2 });
      for (const [dx, c] of [[-120, L.danger], [120, '#2BD47D']]) { g.save(); g.shadowColor = c; g.shadowBlur = 45; g.beginPath(); g.arc(cx + dx, y + h - 170, 72, 0, 7); g.fillStyle = c; g.fill(); g.restore(); }
    });
    big(K, 'THE REAL DANGER', 360, '#FF4D5E', 130);
  };
})();
