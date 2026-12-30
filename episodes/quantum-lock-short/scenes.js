// Drawings made only for the "second lock" Short (Hindi, noir style). Inside K.safe (x 60-900, y 220-1320).
(() => {
  const T = Studio.types, { g, ease, clamp, lerp } = Studio.K, CX = 480, DARK = 'rgba(6,7,11,.84)';
  const mid = (K, str, y, size, color, o = {}) => K.text(str, CX, y, { size, color, align: 'center', max: 820, maxLines: 1, ...o });
  const glow = (color, blur, fn) => { g.save(); g.shadowColor = color; g.shadowBlur = blur; fn(); g.restore(); };
  const start = (s, n) => s.starts?.[n] ?? 0;
  const pill = (K, y, h, str, size, color, stroke) => { K.box(90, y, 780, h, 26, DARK, stroke, 5); mid(K, str, y + h / 2 + size * .34, size, color, { max: 730 }); };
  const tick = (K, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); K.line([[x - r * .42, y + r * .02], [x - r * .1, y + r * .36], [x + r * .46, y - r * .32]], K.L.bg, r * .22); };
  const cross = (K, x, y, r, c) => { K.line([[x - r, y - r], [x + r, y + r]], c, r * .42); K.line([[x + r, y - r], [x - r, y + r]], c, r * .42); };
  // padlock centred on its body; open lifts and turns the shackle; crack 0..1 splits the body
  const lock = (K, x, y, sc, c, open = 0, crack = 0) => K.at(x, y, sc, 0, () => {
    g.save(); g.translate(0, -34 * open); if (crack) g.rotate(-.12 * crack);
    g.beginPath(); g.moveTo(-58, -50); g.lineTo(-58, -110); g.arc(0, -110, 58, Math.PI, 0); g.lineTo(58, -50); g.strokeStyle = '#8E97AB'; g.lineWidth = 26; g.lineCap = 'butt'; g.stroke(); g.restore();
    K.box(-100, -62, 200, 160, 26, c); g.save(); g.beginPath(); g.roundRect(-100, -62, 200, 160, 26); g.clip(); K.box(-100, -62, 200, 34, 0, 'rgba(255,255,255,.22)'); g.restore();
    g.beginPath(); g.arc(0, 8, 18, 0, 7); g.fillStyle = K.L.bg; g.fill(); K.box(-8, 12, 16, 46, 6, K.L.bg);
    if (crack) K.alpha(crack, () => K.line([[-20, -62], [14, -20], [-24, 26], [18, 60], [-4, 98]], K.L.bg, 12)); });
  const atom = (K, x, y, r, c, t) => { for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x, y, r, r * .38, i * Math.PI / 3 + t, 0, 7); g.strokeStyle = c; g.lineWidth = r * .1; g.stroke(); } g.beginPath(); g.arc(x, y, r * .17, 0, 7); g.fillStyle = c; g.fill(); };

  // 1 · over the clip: today it is copied, later it may be read
  T.copiedChat = (K, s) => { const L = K.L, a = ease((s.t + .2) / .3), b = s.p(1, .3), c = s.p(2, .35);
    K.alpha(a, () => glow(L.danger, 45, () => K.at(CX, 390, 1.2 - .2 * a, 0, () => K.text('आपकी चैट', 0, 0, { size: 165, align: 'center', color: L.ink, max: 820, maxLines: 1 }))));
    K.alpha(b, () => pill(K, 460, 130, 'आज: कॉपी', 82, L.danger, L.danger));
    K.alpha(c, () => pill(K, 615, 130, 'सालों बाद: पढ़ी?', 82, L.ink, L.second)); };

  // 2 · the hammer bounces off
  T.lockHolds = (K, s) => { const L = K.L, hit = .55, k = s.t - hit, sw = k < 0 ? lerp(.55, -.06, clamp(s.t / hit) ** 3) : lerp(-.06, .3, ease(k / .45));
    glow(L.second, 50, () => lock(K, 420, 900, 2.3, L.second));
    K.at(790, 1060, 1, sw, () => { K.box(-22, -330, 44, 400, 16, '#6B4A36'); K.box(-150, -400, 230, 130, 18, '#AEB6C8'); K.box(-172, -388, 30, 106, 8, '#DDE2EC'); });
    if (k > 0 && k < .4) for (let i = 0; i < 11; i++) { const an = 1.9 + i * .26, r0 = 40 + 330 * ease(k / .4); K.alpha(1 - k / .4, () => K.line([[655 + Math.cos(an) * r0 * .6, 740 + Math.sin(an) * r0 * .6], [655 + Math.cos(an) * r0, 740 + Math.sin(an) * r0]], '#FFD166', 9)); }
    K.alpha(ease((k + .25) / .25), () => { mid(K, 'ताला टूटा नहीं है', 360, 108, L.ink); });
    K.alpha(ease(k / .25), () => { K.box(230, 1170, 500, 120, 60, L.panel, L.second, 5); tick(K, 305, 1230, 34, L.second); K.text('अभी सुरक्षित', 365, 1250, { size: 62, max: 340, maxLines: 1 }); }); };

  // 3 · over the clip: the two-step trick
  T.stolenBox = (K, s) => { const L = K.L, b = s.p(1, .3), c = s.p(2, .3);
    K.alpha(ease(s.t / .3), () => mid(K, 'चोर की तरकीब', 365, 96, L.ink));
    K.alpha(b, () => pill(K, 410, 130, '1. डिब्बा: आज', 80, L.danger, L.danger));
    K.alpha(c, () => pill(K, 565, 130, '2. चाबी: बाद में', 80, L.second, L.second)); };

  // 4 · a key that draws itself, but is not finished
  T.futureKey = (K, s) => { const L = K.L, q = ease((s.t - .1) / 2.6), pts = [], P = (x, y) => pts.push([x, y]);
    for (let i = 0; i <= 40; i++) { const a = .32 + i / 40 * (Math.PI * 2 - .64); P(250 + 130 * Math.cos(a), 760 + 130 * Math.sin(a)); }
    [[840, 719], [840, 801], [840, 890], [770, 890], [770, 830], [710, 830], [710, 890], [640, 890], [640, 801], [373, 801]].forEach(p => P(...p));
    const path = [[373, 719], ...pts.slice(41, 42), ...pts.slice(42), ...pts.slice(0, 41)];
    g.setLineDash([4, 22]); K.line([...path, path[0]], '#4A5164', 7); g.setLineDash([]);
    const seg = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), tot = seg.reduce((a, b) => a + b, 0); let left = tot * .68 * q; const done = [path[0]];
    for (let i = 0; i < seg.length && left > 0; i++) { const f = Math.min(1, left / seg[i]); done.push([lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)]); left -= seg[i]; }
    glow(L.second, 40, () => K.line(done, L.second, 14)); const e = done.at(-1); glow('#FFFFFF', 50, () => { g.beginPath(); g.arc(e[0], e[1], 15 + 4 * Math.sin(s.t * 20), 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); });
    atom(K, 250, 760, 66, L.second, s.t * .6);
    K.alpha(ease((s.t - .5) / .4), () => { mid(K, 'क्वांटम कंप्यूटर', 390, 120, L.ink); mid(K, 'भविष्य की चाबी', 490, 66, L.second); });
    K.alpha(ease((s.t - 1.5) / .4), () => { K.box(110, 1050, 740, 120, 26, L.panel, L.muted, 4); mid(K, 'अभी इतना ताकतवर नहीं', 1130, 62, L.ink, { max: 680 }); }); };

  // 5 · the second lock arrives; if one breaks, the other still holds; then the name
  T.secondLock = (K, s) => { const L = K.L, land = 1.35, d = ease((s.t - land + .3) / .3), shut = ease((s.t - land) / .15), br = s.p(1, .45), nm = s.p(2, .35);
    K.box(90, 560, 780, 480, 44, L.panel, nm ? L.second : '#3A4154', 6); K.box(150, 620, 420, 34, 17, '#2A3042'); K.box(390, 680, 420, 34, 17, '#2A3042');
    lock(K, 290, 880, 1.25, br > 0 ? L.danger : '#5D667C', 0, br); K.text('पुराना', 290, 1100, { size: 54, align: 'center', color: L.muted, max: 300, maxLines: 1 });
    K.alpha(d, () => { K.at(0, -420 * (1 - d), 1, 0, () => glow(L.second, 45, () => lock(K, 670, 880, 1.25, L.second, 1 - shut))); K.text('नया', 670, 1100, { size: 54, align: 'center', color: L.second, max: 300, maxLines: 1 }); });
    if (nm > 0) K.alpha(nm, () => K.at(CX, 390, 1.15 - .15 * nm, 0, () => { K.text('पोस्ट-क्वांटम', 0, 0, { size: 104, align: 'center', color: L.second, max: 820, maxLines: 1 }); K.text('क्रिप्टोग्राफी', 0, 112, { size: 96, align: 'center', max: 820, maxLines: 1 }); }));
    else if (br > 0) K.alpha(br, () => { mid(K, 'एक टूटे,', 375, 108, L.danger); mid(K, 'तो दूसरा बचाए', 495, 108, L.second); });
    else K.alpha(ease(s.t / .3), () => mid(K, 'दूसरा ताला', 430, 150, L.ink));
    K.alpha(ease((s.t - land) / .3), () => { K.box(90, 1160, 780, 130, 26, L.panel); mid(K, 'शुरुआत: one-to-one चैट', 1217, 52, L.ink, { max: 720 }); mid(K, 'मोबाइल और वेब, धीरे-धीरे', 1270, 40, L.muted, { max: 720, weight: 400 }); }); };

  // 6 · a settings page where this has no switch
  T.noSwitch = (K, s) => { const L = K.L, n = s.p(1, .3), a = s.p(2, .35);
    if (n > 0) glow(L.second, 40, () => K.at(CX, 410, K.lerp(1.5, 1, n), 0, () => K.text('कुछ नहीं', 0, 0, { size: 190, align: 'center', color: L.second, max: 820, maxLines: 1 }))); else mid(K, 'आपको क्या करना है?', 390, 100, L.ink);
    K.box(90, 500, 780, 760, 44, L.panel, '#3A4154', 5); K.text('सेटिंग', 140, 600, { size: 62, max: 500, maxLines: 1 }); K.box(140, 630, 680, 3, 1, '#3A4154');
    ['नोटिफिकेशन', 'डार्क मोड'].forEach((x, i) => { const y = 665 + i * 140; K.text(x, 140, y + 78, { size: 56, color: L.muted, max: 460, maxLines: 1 }); K.box(690, y + 24, 130, 70, 35, '#3A4154'); g.beginPath(); g.arc(725 + 60 * i, y + 59, 27, 0, 7); g.fillStyle = L.muted; g.fill(); });
    const draw = () => K.box(120, 960, 720, 250, 28, '#0C1420', a > 0 ? L.second : '#3A4154', 5); a > 0 ? glow(L.second, 35 * a, draw) : draw();
    lock(K, 215, 1095, .62, a > 0 ? L.second : '#5D667C'); K.text('दूसरा ताला', 310, 1070, { size: 66, max: 500, maxLines: 1 });
    if (a > 0) K.alpha(a, () => K.text('अपने आप लगेगा', 310, 1150, { size: 58, color: L.second, max: 500, maxLines: 1 })); else K.text('बटन?', 310, 1150, { size: 58, color: L.muted, max: 500, maxLines: 1 }); };

  // 7 · an example of a fake message, stamped out, then the safe way
  T.fakeLink = (K, s) => { const L = K.L, a = ease(s.t / .3), x = s.p(1, .25), ok = s.p(2, .35);
    K.alpha(a, () => K.at(CX, 620, 1 + .015 * Math.sin(s.t * 9) * (x ? 0 : 1), 0, () => { g.translate(-CX, -620); K.alpha(1 - .5 * ok, () => {
      K.box(90, 340, 780, 560, 40, L.panel, L.danger, 5); K.box(130, 375, 220, 70, 35, '#2A3042'); K.text('उदाहरण', 240, 427, { size: 44, align: 'center', color: L.muted, max: 190, maxLines: 1 });
      K.text('अनजान नंबर', 820, 427, { size: 44, align: 'right', color: L.muted, weight: 400, max: 400, maxLines: 1 });
      K.text('Quantum Update', 140, 560, { size: 88, max: 690, maxLines: 1 }); K.text('नहीं किया तो चैट बंद!', 140, 645, { size: 56, color: L.muted, max: 690, maxLines: 1 });
      K.box(140, 710, 680, 130, 30, L.danger); mid(K, 'अभी इंस्टॉल करें', 798, 66, '#FFFFFF', { max: 620 }); }); }));
    if (x > 0) K.at(CX, 640, 1 + .8 * (1 - x), -.09, () => K.alpha(x, () => { K.box(-370, -90, 740, 180, 24, L.bg, L.danger, 12); K.text('मत दबाइए', 0, 48, { size: 140, align: 'center', color: L.danger, max: 690, maxLines: 1 }); }));
    if (ok > 0) K.alpha(ok, () => glow(L.second, 30, () => { K.box(90, 960, 780, 300, 36, L.panel, L.second, 6); }));
    if (ok > 0) K.alpha(ok, () => { tick(K, 200, 1110, 58, L.second); K.text('Play Store', 300, 1080, { size: 80, max: 540, maxLines: 1 }); K.text('या App Store', 300, 1190, { size: 80, max: 540, maxLines: 1 }); }); };

  // 8 · over the clip: old copies stay as they were; new chats get the lock; the question
  T.openBox = (K, s) => { const L = K.L, a = ease((s.t - .1) / .3), b = s.p(1, .3), c = s.p(2, .35);
    if (c <= 0) { K.alpha(a, () => pill(K, 300, 140, 'पहले कॉपी हुई चैट', 78, L.ink, L.danger)); K.alpha(b, () => pill(K, 465, 140, 'नया ताला नहीं बचाएगा', 70, L.danger, L.danger)); }
    else K.alpha(c, () => { K.box(90, 290, 780, 330, 36, DARK, L.second, 5); atom(K, 215, 455, 78, L.second, s.t * .6); K.text('आपकी चैट में', 330, 400, { size: 62, max: 510, maxLines: 1 }); K.text('ये निशान दिखा?', 330, 480, { size: 62, max: 510, maxLines: 1 }); K.text('कमेंट में बताइए', 330, 565, { size: 52, color: L.second, max: 510, maxLines: 1 }); }); };

  // cover (1080x1920; only Partner Program channels can upload a Short cover)
  T.thumb = K => { const L = K.L, c = { align: 'center', maxLines: 1 };
    const gr = g.createRadialGradient(540, 1000, 0, 540, 1000, 1000); gr.addColorStop(0, '#11324A'); gr.addColorStop(1, '#06070B'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    K.text('चैट कॉपी?', 540, 520, { ...c, size: 230, color: L.danger, max: 980 });
    lock(K, 320, 1030, 1.9, '#5D667C'); glow(L.second, 60, () => lock(K, 760, 1030, 1.9, L.second));
    K.text('दूसरा ताला', 540, 1500, { ...c, size: 190, max: 980 }); };
})();
