// Drawings made only for the bank-SMS Short (Hindi, neon style). Inside K.safe (x 60-900, y 220-1320).
(() => {
  const T = Studio.types, { g, ease, clamp, lerp } = Studio.K, CX = 480;
  const mid = (K, str, y, size, color, o = {}) => K.text(str, CX, y, { size, color, align: 'center', max: 820, maxLines: 1, ...o });
  const glow = (color, blur, fn) => { g.save(); g.shadowColor = color; g.shadowBlur = blur; fn(); g.restore(); };
  const disc = (x, y, r, fill, stroke, lw = 6) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const bell = (K, x, y, s, c, rot = 0, off = false) => K.at(x, y, s, rot, () => {
    g.beginPath(); g.moveTo(-50, 34); g.quadraticCurveTo(-34, 14, -34, -14); g.arc(0, -14, 34, Math.PI, 0); g.quadraticCurveTo(34, 14, 50, 34); g.closePath(); g.fillStyle = c; g.fill();
    disc(0, 48, 11, c); if (off) K.line([[-54, -56], [54, 62]], K.L.danger, 11); });
  // an SMS bubble that can lose its light
  const bubble = (K, x, y, w, h, lit) => { const L = K.L; K.box(x, y, w, h, 34, L.panel, lit ? L.second : '#3A3050', 5);
    g.beginPath(); g.moveTo(x + 60, y + h - 3); g.lineTo(x + 44, y + h + 38); g.lineTo(x + 116, y + h - 3); g.closePath(); g.fillStyle = L.panel; g.fill(); };

  // when spoken line n starts, in seconds into the scene
  const lineStart = (s, n) => s.starts?.[n] ?? 0;

  // the clip again, moved up so its subject stays clear of the captions
  const raise = (K, s, over, dy) => K.at(0, -dy, 1, 0, () => K.photo(s.d.clip.dim, over));

  // 1 · over the clip: money leaves, the SMS count stays at zero
  T.silentDebit = (K, s) => { raise(K, s, 1.12, 100); const L = K.L, a = ease((s.t + .15) / .3), b = s.p(1, .3), c = s.p(2, .35);
    K.alpha(a, () => glow(L.danger, 50, () => K.at(CX, 430, 1.25 - .25 * a, 0, () => K.text('−₹499', 0, 0, { size: 210, align: 'center', color: L.danger, max: 820, maxLines: 1 }))));
    K.alpha(b, () => { K.box(250, 520, 460, 120, 60, 'rgba(10,5,20,.82)', L.muted, 4); bell(K, 335, 575, .7, L.muted, 0, true); K.text('SMS: 0', 545, 604, { size: 68, align: 'center', max: 300, maxLines: 1 }); });
    K.alpha(c, () => { K.box(180, 700, 600, 130, 26, 'rgba(10,5,20,.82)', L.accent, 5); mid(K, '1 जनवरी 2027 से', 785, 66, L.ink, { max: 540 }); }); };

  // 2 · the two banks' SMS bubbles switch off
  T.bubblesOff = (K, s) => { const L = K.L, off = [s.p(1, 2.6) > .97, s.p(1, 2.9) > .97];
    mid(K, '₹500 तक: SMS बंद', 330, 88, L.accent);
    [['HDFC', '1 जनवरी से', 'सिर्फ UPI पेमेंट', .05], ['ICICI', '7 जनवरी से', 'सभी इलेक्ट्रॉनिक लेनदेन', 1.1]].forEach(([n, d, w, t0], i) => { const q = ease((s.t - t0) / .35); if (q <= 0) return;
      const lit = !off[i], y = 440 + i * 420;
      K.alpha(q, () => K.at((i ? 240 : -240) * (1 - q), 0, 1, 0, () => { bubble(K, 80, y, 800, 310, lit);
        K.text(n, 130, y + 120, { size: 104, color: lit ? L.ink : L.muted, max: 480, maxLines: 1 }); K.text(d, 130, y + 195, { size: 56, color: lit ? L.second : L.muted, max: 560, maxLines: 1 }); K.text(w, 130, y + 260, { size: 44, color: L.muted, weight: 400, max: 580, maxLines: 1 });
        bell(K, 780, y + 145, 1.15, lit ? L.second : '#4A4060', lit ? .16 * Math.sin(s.t * 22) : 0, !lit); })); }); };

  // 3 · a line at ₹500: ringing above, silent below
  T.line500 = (K, s) => { const L = K.L, a = ease(s.t / .3), q = s.p(1, .4), y = 780;
    K.alpha(a, () => { K.box(170, 250, 620, 110, 55, L.panel, L.second, 4); mid(K, 'फ्रॉड नहीं, नया नियम', 325, 56, L.second, { max: 560 }); });
    glow(L.accent, 30, () => K.line([[80, y], [lerp(80, 880, ease(s.t / .6)), y]], L.accent, 10)); K.box(350, y - 62, 260, 124, 30, L.bg, L.accent, 6); mid(K, '₹500', y + 28, 84, L.ink, { max: 230 });
    K.alpha(.25 + .75 * q, () => { bell(K, 250, 560, 1.7, q ? L.second : L.muted, q ? .2 * Math.sin(s.t * 24) : 0); if (q) for (let i = 0; i < 2; i++) { const r = (s.t * 1.2 + i * .5) % 1; K.alpha(1 - r, () => disc(250, 560, 90 + 70 * r, null, L.second, 5)); }
      K.text('₹500 से ऊपर', 430, 545, { size: 66, max: 440, maxLines: 1 }); K.text('SMS ज़रूरी', 430, 630, { size: 66, color: L.second, max: 440, maxLines: 1 }); });
    K.alpha(a * (1 - .65 * q), () => { bell(K, 250, 1010, 1.7, '#4A4060', 0, true); K.text('₹500 तक', 430, 995, { size: 66, max: 440, maxLines: 1 }); K.text('बैंक की मर्ज़ी', 430, 1080, { size: 66, color: L.muted, max: 440, maxLines: 1 }); }); };

  // 4 · over the clip: small amounts slip away, nobody notices
  T.thiefText = (K, s) => { raise(K, s, 1.25, 215); const L = K.L, a = ease((s.t - .3) / .4), q = s.p(1, .4);
    K.alpha(a, () => glow(L.danger, 40, () => mid(K, '−₹499', 400, 170, L.danger)));
    K.alpha(q, () => { K.box(150, 480, 660, 130, 26, 'rgba(10,5,20,.82)', L.accent, 5); mid(K, 'पता कब चलेगा?', 568, 80, L.ink, { max: 600 }); }); };

  // 5 · five days burn away
  T.fiveDays = (K, s) => { s.T0 = lineStart(s, 1); const L = K.L, t0 = s.T0, step = (s.dur - .25 - t0) / 5;
    mid(K, 'शिकायत की समय सीमा', 340, 66, L.muted);
    const left = 5 - Math.min(4, Math.max(0, Math.floor((s.t - t0) / step)));
    glow(L.danger, 45, () => K.at(CX, 720, 1 + .06 * Math.sin(s.t * 6), 0, () => K.text('5 दिन', 0, 0, { size: 270, align: 'center', color: left <= 2 ? L.danger : L.ink, max: 820, maxLines: 1 })));
    for (let i = 0; i < 5; i++) { const x = 80 + i * 164, burn = clamp((s.t - t0 - i * step) / step), y = 850, h = 250;
      K.box(x, y, 144, h, 22, L.panel, burn >= 1 ? '#3A3050' : L.accent, 4); const f = (h - 20) * (1 - burn); if (f > 4) K.box(x + 10, y + h - 10 - f, 124, f, 14, i > 2 ? L.danger : L.accent);
      if (burn > 0 && burn < 1) glow('#FFD166', 40, () => K.line([[x + 14, y + h - 10 - f], [x + 130, y + h - 10 - f]], '#FFD166', 8));
      K.text(String(i + 1), x + 72, y + 155, { size: 90, align: 'center', color: burn > .6 ? L.muted : L.ink, max: 120, maxLines: 1 }); }
    mid(K, 'फ्रॉड होने के दिन से', 1210, 56, L.ink); };

  // 6 · both locks have to open
  T.twoLocks = (K, s) => { const L = K.L, at = [lineStart(s, 0) + .3, lineStart(s, 1)];
    mid(K, 'दोनों जगह शिकायत', 350, 84, L.ink);
    [['1930', 'या cybercrime.gov.in'], ['आपका बैंक', 'ऐप, कॉल या ब्रांच']].forEach(([a, b], i) => { const q = ease((s.t - at[i]) / .3), y = 440 + i * 400, c = q > 0 ? L.second : L.muted;
      K.box(80, y, 800, 300, 36, L.panel, c, 6);
      g.beginPath(); g.arc(230 + 42 * q, y + 125, 46, Math.PI, 0); g.strokeStyle = c; g.lineWidth = 20; g.stroke(); K.box(160, y + 125, 140, 115, 20, c); if (q > 0) K.alpha(q, () => K.line([[198, y + 182], [222, y + 206], [264, y + 160]], L.bg, 14));
      K.text(a, 360, y + 150, { size: 92, color: q > 0 ? L.ink : L.muted, max: 430, maxLines: 1 }); K.text(b, 360, y + 225, { size: 46, color: L.muted, weight: 400, max: 490, maxLines: 1 }); });
    K.at(CX, 790, 1, 0, () => { disc(0, 0, 44, L.accent); K.line([[-20, 0], [20, 0]], L.bg, 10); K.line([[0, -20], [0, 20]], L.bg, 10); }); };

  // 7 · how much comes back, with the conditions
  T.refund = (K, s) => { const L = K.L, q = s.p(1, 1), o = s.p(2, .3);
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * .85 * q;
    g.lineCap = 'butt'; g.beginPath(); g.arc(CX, 560, 225, 0, 7); g.strokeStyle = L.panel; g.lineWidth = 70; g.stroke();
    if (q > 0) glow(L.second, 35, () => { g.beginPath(); g.arc(CX, 560, 225, a0, a1); g.strokeStyle = L.second; g.lineWidth = 70; g.stroke(); });
    mid(K, Math.round(85 * q) + '%', 600, 130, L.ink, { max: 340 }); mid(K, 'तक वापस', 665, 46, L.muted, { max: 300 });
    K.alpha(ease((s.t - .3) / .4), () => { ['अधिकतम ₹25,000', 'नुकसान ₹50,000 तक हो', 'बैंक जाँच करेगा'].forEach((x, i) => { K.box(130, 850 + i * 100, 700, 84, 20, L.panel); disc(180, 892 + i * 100, 12, L.accent); K.text(x, 220, 910 + i * 100, { size: 50, max: 590, maxLines: 1 }); }); });
    if (o > 0) K.alpha(o * 2, () => K.at(CX, 1225, 1 + .5 * (1 - K.back(o)), -.03, () => { K.box(-360, -62, 720, 124, 22, L.danger); K.text('ज़िंदगी में सिर्फ एक बार', 0, 22, { size: 62, align: 'center', color: '#FFFFFF', max: 660, maxLines: 1 }); })); };

  // 8 · two switches
  T.switches = (K, s) => { const L = K.L;
    mid(K, 'आज ही 2 काम', 340, 104, L.second);
    [['बैंक में ईमेल', 'अपडेट करें'], ['बैंक ऐप के', 'नोटिफिकेशन']].forEach(([a, b], i) => { const q = s.p(i + 1, .3), w = lineStart(s, i + 1) + 1.5, on = s.t > w ? 1 : 0, y = 460 + i * 380, k = ease((s.t - w + .12) / .25);
      K.alpha(.35 + .65 * q, () => { K.box(80, y, 800, 300, 36, L.panel, on ? L.second : L.muted, 5); K.text(String(i + 1), 150, y + 180, { size: 110, align: 'center', color: on ? L.second : L.muted, max: 100, maxLines: 1 });
        K.text(a, 225, y + 130, { size: 62, max: 420, maxLines: 1 }); K.text(b, 225, y + 210, { size: 62, max: 420, maxLines: 1 });
        const draw = () => K.box(670, y + 100, 180, 100, 50, k > .5 ? L.second : '#3A3050'); on ? glow(L.second, 40, draw) : draw(); disc(720 + 80 * k, y + 150, 40, '#FFFFFF'); }); }); };

  // 9 · over the clip: the alert arrives, then the question
  T.phoneLit = (K, s) => { raise(K, s, 1.12, 100); const L = K.L, a = ease((s.t - .2) / .35), q = s.p(1, .4);
    K.alpha(a, () => K.at(0, -60 * (1 - a), 1, 0, () => { K.box(90, 290, 780, 190, 36, 'rgba(10,5,20,.85)', L.second, 5); bell(K, 185, 378, 1, L.second, .18 * Math.sin(s.t * 22) * (s.t < 2 ? 1 : 0)); K.text('₹499 डेबिट', 275, 375, { size: 72, max: 560, maxLines: 1 }); K.text('ईमेल + ऐप अलर्ट', 275, 440, { size: 46, color: L.second, max: 560, maxLines: 1 }); }));
    K.alpha(q, () => { K.box(90, 560, 780, 180, 30, 'rgba(10,5,20,.85)', L.accent, 5); mid(K, 'आपका ईमेल अलर्ट चालू है?', 638, 60, L.ink, { max: 720 }); mid(K, 'कमेंट में बताइए', 708, 50, L.accent, { max: 720 }); }); };

  // cover (1080x1920; only Partner Program channels can upload a Short cover)
  T.thumb = K => { const L = K.L, c = { align: 'center', maxLines: 1 };
    const gr = g.createRadialGradient(540, 900, 0, 540, 900, 1000); gr.addColorStop(0, '#3A0F45'); gr.addColorStop(1, '#0A0514'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    glow(L.danger, 60, () => K.text('−₹499', 540, 620, { ...c, size: 290, color: L.danger, max: 980 }));
    bell(K, 540, 920, 3.4, L.muted, 0, true);
    K.text('SMS नहीं आया?', 540, 1360, { ...c, size: 150, max: 980 }); };
})();
