// Drawings made only for the SIM-binding Short. All inside K.safe (x 60-900, y 220-1500).
(() => {
  const T = Studio.types, { g } = Studio.K, CX = 480;
  const grow = (K, q, x, y, fn) => K.alpha(q * 2.5, () => K.at(x, y, .7 + .3 * K.back(q), 0, fn));
  const check = (K, x, y, r, q, c) => { if (q <= 0) return; const a = [x - r * .45, y], b = [x - r * .1, y + r * .35], e = [x + r * .5, y - r * .4];
    K.line(q < .4 ? [a, [K.lerp(a[0], b[0], q / .4), K.lerp(a[1], b[1], q / .4)]] : [a, b, [K.lerp(b[0], e[0], (q - .4) / .6), K.lerp(b[1], e[1], (q - .4) / .6)]], c, r * .18); };
  const cross = (K, x, y, r, q, c) => { if (q <= 0) return; K.line([[x - r, y - r], [K.lerp(x - r, x + r, q), K.lerp(y - r, y + r, q)]], c, r * .25); if (q > .5) K.line([[x + r, y - r], [K.lerp(x + r, x - r, (q - .5) * 2), K.lerp(y - r, y + r, (q - .5) * 2)]], c, r * .25); };
  const sim = (K, x, y, w, rot) => K.at(x, y, 1, rot, () => { const h = w * 1.3; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2 - w * .28, -h / 2); g.lineTo(w / 2, -h / 2 + w * .28); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.closePath();
    g.fillStyle = '#E9E4D8'; g.fill(); K.box(-w * .28, -h * .1, w * .56, h * .42, w * .06, '#D9A93A'); K.line([[-w * .28, h * .11], [w * .28, h * .11]], '#9C7420', 3); K.line([[0, -h * .1], [0, h * .32]], '#9C7420', 3); });
  const tile = (K, x, y, s, color, letter, grey) => { K.box(x - s / 2, y - s / 2, s, s, s * .24, grey ? '#3A3F52' : color); K.text(letter, x, y + s * .17, { size: s * .48, align: 'center', color: grey ? '#6B7186' : '#FFFFFF', max: s, maxLines: 1 }); };
  const lockIcon = (K, x, y, s, c) => { g.beginPath(); g.arc(x, y - s * .25, s * .3, Math.PI, 0); g.strokeStyle = c; g.lineWidth = s * .12; g.stroke(); K.box(x - s * .45, y - s * .25, s * .9, s * .7, s * .12, c); };

  T.calendar = (K, s) => {
    const L = K.L, flip = K.ease((s.t - .5) / .6), cx = CX, cy = 660;
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; K.box(cx - 280, cy - 300, 560, 600, 36, L.ink); g.restore();
    K.box(cx - 280, cy - 300, 560, 150, 36, L.danger); K.box(cx - 280, cy - 190, 560, 40, 0, L.danger);
    for (const dx of [-160, 160]) K.box(cx + dx - 14, cy - 330, 28, 70, 14, L.muted);
    const sh = Math.abs(Math.cos(flip * Math.PI)), first = flip < .5;
    K.at(cx, cy + 90, 1, 0, () => { g.scale(1, Math.max(.02, sh));
      K.text(first ? '31' : '1', 0, 110, { size: 300, align: 'center', color: first ? '#5A5F70' : L.bg, max: 500, maxLines: 1 }); });
    K.text(flip < .5 ? 'DECEMBER' : 'JANUARY 2027', cx, cy - 205, { size: 58, align: 'center', color: '#FFFFFF', max: 500, maxLines: 1 });
    K.text('No SIM, no WhatsApp?', cx, 1230, { size: 84, align: 'center', color: L.accent, max: 820, maxLines: 1 }); // on screen from frame 0: it is the cover
    K.alpha(K.ease((s.t - 1.1) / .4), () => { tile(K, cx - 90, 1070, 120, '#25B26A', 'W', s.t > 1.6); tile(K, cx + 90, 1070, 120, '#2E8FD8', 'T', s.t > 1.9);
      if (s.t > 1.6) lockIcon(K, cx - 40, 1030, 56, L.danger); if (s.t > 1.9) lockIcon(K, cx + 140, 1030, 56, L.danger); });
  };
  T.simslot = (K, s) => {
    const L = K.L, f = s.t / s.dur, out = K.ease((f - .15) / .3), grey = f > .42, px = 400;
    K.phone(px, 760, 860, (w, h) => {
      const apps = [['W', '#25B26A', 'WhatsApp'], ['T', '#2E8FD8', 'Telegram'], ['S', '#3A76F0', 'Signal']];
      apps.forEach(([l, c, n], i) => { const y = 520 + i * 200, gq = grey && f > .42 + i * .12; tile(K, px - 80, y, 130, c, l, gq); K.text(n, px + 10, y + 14, { size: 40, color: gq ? '#6B7186' : L.ink, max: 220, maxLines: 1 }); if (gq) lockIcon(K, px - 30, y - 40, 46, L.danger); });
    });
    sim(K, K.lerp(px + 150, 760, out), K.lerp(560, 470, out), 130, out * .4);
    K.alpha(out, () => K.text('SIM out', 760, 650, { size: 46, align: 'center', color: L.muted, max: 260, maxLines: 1 }));
  };
  T.who = (K, s) => {
    const L = K.L, b = K.safe, rows = [
      ['Tablet on Wi-Fi', 'no SIM inside', (x, y) => { K.box(x - 55, y - 75, 110, 150, 14, null, L.second, 7); for (let r = 1; r <= 3; r++) { g.beginPath(); g.arc(x, y + 20, r * 14, -2.4, -.75); g.strokeStyle = L.second; g.lineWidth = 6; g.stroke(); } }],
      ['Parent on your number', 'the SIM is in your phone', (x, y) => { K.box(x - 70, y - 60, 60, 110, 10, null, L.second, 6); K.box(x + 10, y - 60, 60, 110, 10, null, L.accent, 6); g.setLineDash([8, 8]); K.line([[x - 10, y], [x + 10, y]], L.muted, 4); g.setLineDash([]); }],
      ['Abroad on a local SIM', 'Indian SIM left at home', (x, y) => { K.line([[x - 60, y + 20], [x + 60, y - 20]], L.second, 12); K.line([[x - 10, y + 5], [x - 30, y - 45]], L.second, 10); K.line([[x + 5, y], [x + 25, y + 50]], L.second, 10); }]];
    rows.forEach(([t, n, icon], i) => { const q = s.p(i, .45), y = 330 + i * 330;
      K.alpha(q, () => { K.box(b.x + 50 * (1 - q), y, b.w, 280, 28, L.panel); icon(b.x + 110, y + 140); K.text(t, b.x + 210, y + 125, { size: 52, max: b.w - 240, maxLines: 2 }); K.text(n, b.x + 210, y + 200, { size: 36, color: L.muted, weight: 400, max: b.w - 240, maxLines: 1 }); cross(K, b.x + b.w - 60, y + 60, 22, K.ease((q - .6) / .4), L.danger); }); });
  };
  T.checklist = (K, s) => {
    const L = K.L, b = K.safe, from = s.d.from, items = ['SIM in this phone', 'SIM active and recharged', 'Chats backed up'];
    const shown = i => from === 0 ? (i === 0 ? s.p(1, .5) : 0) : (i === 0 ? 1 : i === 1 ? s.p(0, .5) : s.p(1, .5));
    K.alpha(from ? 1 : s.p(0, .5), () => { K.text('Before 31 Dec', CX, 330, { size: 92, align: 'center', color: L.accent, max: 820, maxLines: 1 }); K.text('check 3 things', CX, 410, { size: 52, align: 'center', weight: 400, max: 820, maxLines: 1 }); });
    items.forEach((t, i) => { const q = shown(i), y = 500 + i * 250;
      K.box(b.x, y, b.w, 210, 28, q > 0 ? L.panel : 'rgba(27,32,51,.45)');
      g.beginPath(); g.arc(b.x + 105, y + 105, 60, 0, 7); g.fillStyle = q > 0 ? L.second : '#2A3048'; g.fill();
      if (q > 0) check(K, b.x + 105, y + 105, 70, q, L.bg); else K.text(String(i + 1), b.x + 105, y + 128, { size: 60, align: 'center', color: L.muted, max: 100, maxLines: 1 });
      K.alpha(q > 0 ? q : .35, () => K.text(t, b.x + 200, y + 125, { size: 54, max: b.w - 230, maxLines: 2 })); });
  };
  T.laptop = (K, s) => {
    const L = K.L, f = s.t / s.dur, left = Math.max(0, 6 * 3600 * (1 - K.ease(f / .75))), hh = Math.floor(left / 3600), mm = Math.floor(left / 60) % 60, ss = Math.floor(left) % 60;
    K.box(150, 420, 660, 440, 22, '#0A0C12', L.muted, 6); K.box(90, 860, 780, 36, 14, L.muted);
    if (f < .78) { const n = 21, c = 300 / n; K.box(330, 470, 300, 300, 10, '#FFFFFF');
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const corner = (i < 7 && j < 7) || (i >= n - 7 && j < 7) || (i < 7 && j >= n - 7);
        const on = corner ? (Math.max(Math.abs((i % 14 < 7 ? i : i - (n - 7)) - 3), Math.abs((j < 7 ? j : j - (n - 7)) - 3)) !== 2) : (Math.sin(i * 12.9898 + j * 78.233) * 43758.5453 % 1 + 1) % 1 > .5;
        if (on) K.box(330 + i * c, 470 + j * c, c + .5, c + .5, 0, '#10131F'); }
      K.text('Scan to link again', CX, 820, { size: 34, align: 'center', color: L.muted, weight: 400, max: 600, maxLines: 1 }); }
    else grow(K, K.ease((f - .78) / .1), CX, 640, () => { K.text('Logged out', 0, 20, { size: 90, align: 'center', color: L.danger, max: 600, maxLines: 1 }); });
    K.text(`${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, CX, 1080, { size: 130, align: 'center', color: left < 1800 ? L.danger : L.ink, max: 820, maxLines: 1 });
    K.text('WhatsApp Web, every 6 hours?', CX, 1170, { size: 46, align: 'center', color: L.muted, weight: 400, max: 820, maxLines: 1 });
  };
  T.abroad = (K, s) => {
    const L = K.L, f = s.t / s.dur, fly = K.ease((f - .1) / .35);
    K.text('India', 250, 340, { size: 50, align: 'center', color: L.muted, max: 300, maxLines: 1 }); K.text('Abroad', 680, 340, { size: 50, align: 'center', color: L.muted, max: 300, maxLines: 1 });
    g.setLineDash([14, 14]); K.line([[CX, 300], [CX, 1250]], 'rgba(151,160,184,.4)', 4); g.setLineDash([]);
    K.phone(250, 700, 520, () => { K.text(fly > .5 ? 'no SIM' : '+91 SIM', 250, 720, { size: 40, align: 'center', color: fly > .5 ? L.muted : L.ink, max: 220, maxLines: 1 }); });
    sim(K, K.lerp(250, 380, fly), K.lerp(560, 1150, fly), 90, fly * 2.5); K.alpha(fly, () => K.text('SIM gone', 380, 1260, { size: 40, align: 'center', color: L.muted, max: 300, maxLines: 1 }));
    K.phone(680, 700, 520, () => { K.text('+91 account', 680, 640, { size: 38, align: 'center', max: 210, maxLines: 1 }); K.text('still active', 680, 690, { size: 38, align: 'center', color: L.danger, max: 210, maxLines: 1 }); });
    for (let i = 0; i < 4; i++) { const u = ((s.t * .5 + i / 4) % 1); K.alpha(K.ease((f - .45) / .1) * (1 - u), () => { const bx = 640 + (i % 2) * 80, by = 900 - u * 160; K.box(bx - 55, by, 110, 52, 18, L.danger); K.text('scam', bx, by + 36, { size: 30, align: 'center', color: '#FFFFFF', max: 110, maxLines: 1 }); }); }
  };
  T.tests = (K, s) => {
    const L = K.L, f = s.t / s.dur;
    K.box(170, 330, 620, 760, 30, L.ink); K.box(380, 300, 200, 70, 18, L.muted);
    K.text("WhatsApp's offer:", 220, 450, { size: 44, color: L.bg, max: 520, maxLines: 1 }); K.text('only 3-4% of users', 220, 520, { size: 52, color: L.bg, max: 520, maxLines: 1 });
    const st = K.ease((f - .1) / .2); if (st > 0) K.line([[215, 505], [K.lerp(215, 690, st), 505]], L.danger, 8); K.alpha(K.ease((f - .25) / .1), () => K.text('rejected', 220, 590, { size: 44, color: L.danger, max: 520, maxLines: 1 }));
    ['SIM check', 'Web logout', 'All users'].forEach((t, i) => { const y = 700 + i * 120; K.box(220, y - 50, 70, 70, 14, null, '#5A5F70', 5); K.text(t, 320, y + 2, { size: 50, color: L.bg, max: 420, maxLines: 1 }); K.alpha(K.ease((f - .4 - i * .1) / .1), () => K.text('?', 255, y + 6, { size: 60, align: 'center', color: L.accent, max: 70, maxLines: 1 })); });
    grow(K, K.ease((f - .55) / .15), 680, 1120, () => K.at(0, 0, 1, -.08, () => { K.box(-170, -55, 340, 110, 22, L.accent); K.text('Next week', 0, 18, { size: 56, align: 'center', color: L.bg, max: 320, maxLines: 1 }); }));
  };
  T.share = (K, s) => {
    const L = K.L, b = K.safe, q = K.ease(s.t / .5), send = K.ease((s.t - 1) / .6);
    K.text('Send to', b.x, 330, { size: 52, color: L.muted, weight: 400, max: 400, maxLines: 1 });
    [['Mom', '#E07A9B'], ['Dad', '#6C8CE0'], ['Didi', '#E0B04F'], ['Office PC', '#5FC9A8']].forEach(([n, c], i) => { const x = b.x + 90 + i * 215, sel = i < 2 && send > 0;
      K.alpha(q, () => { g.beginPath(); g.arc(x, 450, 70, 0, 7); g.fillStyle = c; g.fill(); K.text(n[0], x, 475, { size: 64, align: 'center', color: L.bg, max: 120, maxLines: 1 }); K.text(n, x, 570, { size: 36, align: 'center', max: 200, maxLines: 1 });
        if (sel) { g.beginPath(); g.arc(x + 50, 400, 28, 0, 7); g.fillStyle = L.second; g.fill(); check(K, x + 50, 400, 34, send, L.bg); } }); });
    K.alpha(q, () => { K.box(b.x + 60, 660, b.w - 120, 330, 26, L.panel); sim(K, b.x + 180, 825, 100, -.2); K.text('No SIM, no WhatsApp: check 3 things', b.x + 280, 790, { size: 46, max: b.w - 380, maxLines: 3 }); });
    K.alpha(K.ease((s.t - 1.6) / .5), () => { K.text('Who uses WhatsApp on', CX, 1130, { size: 54, align: 'center', color: L.accent, max: 820, maxLines: 1 }); K.text('your number? Comment.', CX, 1200, { size: 54, align: 'center', color: L.accent, max: 820, maxLines: 1 }); });
  };
})();

// Covers (9:16, 1080x1920): lit backgrounds, depth, glass and metal. Short text, kept in the middle band.
(() => {
  const T = Studio.types, { g } = Studio.K;
  const room = (top, bottom, glow, gx = 540, gy = 1000) => {
    const lg = g.createLinearGradient(0, 0, 0, 1920); lg.addColorStop(0, top); lg.addColorStop(1, bottom); g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920);
    const rg = g.createRadialGradient(gx, gy, 40, gx, gy, 950); rg.addColorStop(0, glow); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 16; i++) { const x = (i * 431 + 90) % 1080, y = 180 + (i * 577) % 1650, r = 25 + (i * 53) % 85, b = g.createRadialGradient(x, y, 0, x, y, r);
      b.addColorStop(0, `rgba(255,255,255,${.04 + (i % 4) * .02})`); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    const v = g.createRadialGradient(540, 980, 560, 540, 980, 1280); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
  };
  const handset = (K, x, y, h, rot, screen, tray) => K.at(x, y, 1, rot, () => {
    const w = h * .49, r = h * .075;
    g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 90; g.shadowOffsetY = 45; K.box(-w / 2, -h / 2, w, h, r, '#090A0F'); g.restore();
    const rim = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); rim.addColorStop(0, '#A3AAB8'); rim.addColorStop(.3, '#2B2F39'); rim.addColorStop(.65, '#C9CED8'); rim.addColorStop(1, '#3B404C');
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r); g.lineWidth = 11; g.strokeStyle = rim; g.stroke();
    if (tray) { const t = g.createLinearGradient(w / 2, 0, w / 2 + 170, 0); t.addColorStop(0, '#8E95A3'); t.addColorStop(1, '#D3D8E0'); K.box(w / 2 - 10, -40, 180, 80, 14, t); K.box(w / 2 + 25, -28, 120, 56, 10, '#5E6472'); }
    const sx = -w / 2 + 22, sy = -h / 2 + 22, sw = w - 44, sh = h - 44; g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, r * .8); g.clip();
    const sg = g.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, '#171C2B'); sg.addColorStop(1, '#0B0E17'); g.fillStyle = sg; g.fillRect(sx, sy, sw, sh); screen(sx, sy, sw, sh);
    const gl = g.createLinearGradient(sx, sy, sx + sw, sy + sh * .55); gl.addColorStop(0, 'rgba(255,255,255,.14)'); gl.addColorStop(.48, 'rgba(255,255,255,.02)'); gl.addColorStop(.49, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(sx, sy, sw, sh);
    g.restore(); K.box(-w * .14, -h / 2 + 40, w * .28, 34, 17, '#05060A');
  });
  const simCard = (K, x, y, w, rot) => K.at(x, y, 1, rot, () => { const h = w * 1.3; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.shadowOffsetY = 14;
    g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2 - w * .28, -h / 2); g.lineTo(w / 2, -h / 2 + w * .28); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.closePath();
    const c = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); c.addColorStop(0, '#FFFFFF'); c.addColorStop(1, '#CFC8BA'); g.fillStyle = c; g.fill(); g.restore();
    const gold = g.createLinearGradient(-w * .3, -h * .1, w * .3, h * .3); gold.addColorStop(0, '#F7D774'); gold.addColorStop(.5, '#C8952C'); gold.addColorStop(1, '#F0C75A');
    K.box(-w * .3, -h * .12, w * .6, h * .46, w * .07, gold); g.strokeStyle = '#8F6A1E'; g.lineWidth = 3; g.beginPath(); g.moveTo(-w * .3, h * .11); g.lineTo(w * .3, h * .11); g.moveTo(0, -h * .12); g.lineTo(0, h * .34); g.stroke(); });
  const appTile = (K, x, y, s, c, txt) => { g.save(); g.shadowColor = c; g.shadowBlur = 30; const t = g.createLinearGradient(x, y - s / 2, x, y + s / 2); t.addColorStop(0, c); t.addColorStop(1, '#0F5F38');
    K.box(x - s / 2, y - s / 2, s, s, s * .24, t); g.restore(); g.beginPath(); g.arc(x, y - s * .03, s * .3, 0, 7); g.lineWidth = s * .07; g.strokeStyle = '#FFFFFF'; g.stroke(); g.beginPath(); g.moveTo(x - s * .2, y + s * .2); g.lineTo(x - s * .28, y + s * .32); g.lineTo(x - s * .08, y + s * .26); g.fillStyle = '#FFFFFF'; g.fill(); };
  const padlock = (K, x, y, s, c) => K.at(x, y, s, 0, () => { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 25; g.beginPath(); g.arc(0, -40, 42, Math.PI, 0); g.lineWidth = 18; g.strokeStyle = '#D5D9E1'; g.stroke();
    const b = g.createLinearGradient(0, -45, 0, 75); b.addColorStop(0, c); b.addColorStop(1, '#8F1E2A'); K.box(-62, -45, 124, 110, 18, b); g.restore(); g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fillStyle = '#3A0A10'; g.fill(); K.box(-6, 4, 12, 30, 5, '#3A0A10'); });
  const head = (K, str, y, color, size) => { g.save(); let s = size; g.font = `700 ${s}px ${K.L.font}`; while (g.measureText(str).width > 920) { s *= .95; g.font = `700 ${s}px ${K.L.font}`; }
    g.textAlign = 'center'; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 30; g.lineWidth = s * .12; g.strokeStyle = '#000'; g.strokeText(str, 540, y); g.shadowBlur = 0; g.fillStyle = color; g.fillText(str, 540, y); g.restore(); };

  // A: the SIM tray is out, the chat app is locked
  T.thumb = K => {
    const L = K.L; room('#0D1420', '#06070C', 'rgba(37,178,106,.25)', 460, 1050);
    handset(K, 450, 1060, 1080, -.06, (x, y, w, h) => { const cx = x + w / 2; appTile(K, cx, y + h * .4, 230, '#25B26A'); g.fillStyle = 'rgba(10,12,18,.45)'; g.fillRect(x, y, w, h);
      padlock(K, cx + 90, y + h * .4 + 80, 1.3, L.danger); K.text('No SIM detected', cx, y + h * .66, { size: 40, align: 'center', color: '#FF8A95', max: w - 40, maxLines: 1 }); }, true);
    simCard(K, 850, 760, 170, .35);
    head(K, 'NO SIM, NO WHATSAPP?', 340, '#FFFFFF', 120); head(K, 'FROM 1 JAN', 470, '#FF7A33', 100);
  };
  // B: a real-looking desk calendar on 1 January with a locked app
  T.thumbB = K => {
    const L = K.L; room('#1A0F0F', '#07080D', 'rgba(255,77,94,.28)');
    K.at(540, 980, 1, -.04, () => { g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 80; g.shadowOffsetY = 40; K.box(-330, -360, 660, 720, 40, '#F4EFE4'); g.restore();
      const top = g.createLinearGradient(0, -360, 0, -180); top.addColorStop(0, '#FF6B76'); top.addColorStop(1, '#D93445'); K.box(-330, -360, 660, 180, 40, top); K.box(-330, -230, 660, 50, 0, '#D93445');
      for (const dx of [-190, 190]) { const m = g.createLinearGradient(dx - 18, 0, dx + 18, 0); m.addColorStop(0, '#6E7584'); m.addColorStop(.5, '#E3E7EE'); m.addColorStop(1, '#6E7584'); K.box(dx - 18, -400, 36, 90, 18, m); }
      K.text('JANUARY 2027', 0, -245, { size: 64, align: 'center', color: '#FFFFFF', max: 600, maxLines: 1 }); K.text('1', 0, 230, { size: 420, align: 'center', color: '#1A1D27', max: 500, maxLines: 1 });
      const sh = g.createLinearGradient(0, -180, 0, 360); sh.addColorStop(0, 'rgba(0,0,0,.08)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); K.box(-330, -180, 660, 540, 0, sh); });
    appTile(K, 820, 1360, 200, '#25B26A'); padlock(K, 890, 1420, 1.2, L.danger);
    head(K, 'WHATSAPP LOCKED?', 400, '#FFFFFF', 130);
  };
  // C: the checklist
  T.thumbC = K => {
    const L = K.L; room('#071719', '#05070C', 'rgba(53,194,180,.28)');
    K.at(540, 1030, 1, .03, () => { g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 80; g.shadowOffsetY = 40;
      const board = g.createLinearGradient(-360, -440, 360, 440); board.addColorStop(0, '#B07A47'); board.addColorStop(1, '#7A4F2A'); K.box(-370, -450, 740, 900, 34, board); g.restore();
      K.box(-320, -380, 640, 790, 14, '#FBF8F1'); const clip = g.createLinearGradient(-120, -480, 120, -400); clip.addColorStop(0, '#E1E5EC'); clip.addColorStop(.5, '#8D94A2'); clip.addColorStop(1, '#D3D8E0'); K.box(-130, -490, 260, 110, 24, clip);
      K.text('Before 31 Dec', 0, -270, { size: 70, align: 'center', color: '#1A1D27', max: 580, maxLines: 1 });
      ['SIM in phone', 'SIM recharged', 'Chats backed up'].forEach((t, i) => { const y = -120 + i * 190; K.box(-260, y - 60, 100, 100, 18, null, '#3A3F4B', 7);
        K.line([[-240, y - 10], [-212, y + 22], [-150, y - 60]], '#1FA595', 20); K.text(t, -120, y + 15, { size: 58, color: '#1A1D27', max: 420, maxLines: 1 }); }); });
    head(K, 'CHECK BEFORE 31 DEC', 380, '#5FE0D2', 120);
  };
})();
