// Drawings made only for the TRAI rules Short (Hindi). Inside K.safe (x 60-900), above the captions (y < 1320).
(() => {
  const T = Studio.types, { g } = Studio.K, CX = 480, ease = Studio.K.ease, clamp = Studio.K.clamp, lerp = Studio.K.lerp;
  const pop = (K, q, x, y, fn) => K.alpha(q * 2.5, () => K.at(x, y, .7 + .3 * K.back(q), 0, fn));
  const bars = (K, x, y, s, n, c) => { for (let i = 0; i < 4; i++) K.box(x + i * s * .3, y - s * (i + 1) * .25, s * .2, s * (i + 1) * .25, 4, i < n ? c : 'rgba(151,160,184,.25)'); };
  const mast = (K, x, y, h, c, lw = 8) => { K.line([[x - h * .25, y], [x, y - h], [x + h * .25, y]], c, lw); K.line([[x - h * .16, y - h * .35], [x + h * .16, y - h * .35]], c, lw * .7); K.line([[x - h * .1, y - h * .62], [x + h * .1, y - h * .62]], c, lw * .7); g.beginPath(); g.arc(x, y - h, lw * 1.2, 0, 7); g.fillStyle = c; g.fill(); };
  const waves = (K, x, y, r, c, q) => { for (let i = 1; i <= 3; i++) { const a = clamp(q * 3 - i + 1); if (a <= 0) continue; K.alpha(a, () => { g.beginPath(); g.arc(x, y, r * i, -.8, .8); g.strokeStyle = c; g.lineWidth = 7; g.stroke(); g.beginPath(); g.arc(x, y, r * i, Math.PI - .8, Math.PI + .8); g.stroke(); }); } };
  const stamp = (K, x, y, rot, word, c, q) => { if (q <= 0) return; K.alpha(q * 3, () => K.at(x, y, 2 - K.back(q), rot, () => { const w = Math.max(300, word.length * 52 + 80); K.box(-w / 2, -70, w, 140, 18, 'rgba(255,77,94,.12)', c, 9); K.text(word, 0, 30, { size: 84, align: 'center', color: c, max: w - 40, maxLines: 1 }); })); };

  // 1 · phone with no signal, a dead tower, "free validity?" then "half true"
  T.nosignal = (K, s) => { const L = K.L, q2 = s.p(1, .5);
    K.text('1 जनवरी से', CX, 300, { size: 64, align: 'center', color: L.muted, max: 800, maxLines: 1 });
    K.text('नेटवर्क गया = फ्री वैलिडिटी?', CX, 390, { size: 70, align: 'center', max: 820, maxLines: 1 });
    mast(K, 250, 1150, 520, '#5A6178', 10); K.line([[170, 700], [330, 860]], L.danger, 14); K.line([[330, 700], [170, 860]], L.danger, 14);
    K.phone(640, 920, 640, () => { bars(K, 560, 790, 120, 0, L.second); K.text('No signal', 640, 850, { size: 44, align: 'center', color: L.danger, max: 260, maxLines: 1 }); K.text('वैलिडिटी', 640, 960, { size: 40, align: 'center', color: L.muted, max: 260, maxLines: 1 }); K.text('+? दिन', 640, 1040, { size: 72, align: 'center', color: L.accent, max: 260, maxLines: 1 }); });
    stamp(K, CX, 1230, -.08, 'आधा सच', L.danger, q2); };

  // 2 · calendar: October 2024, already in force
  T.oldrule = (K, s) => { const L = K.L, q = ease(s.t / .5), tick = ease((s.t - .9) / .5);
    pop(K, q, CX, 700, () => { K.box(-300, -330, 600, 620, 40, '#F2EEE4'); K.box(-300, -330, 600, 150, 40, L.danger); K.box(-300, -230, 600, 50, 0, L.danger);
      K.text('अक्टूबर', 0, -230, { size: 64, align: 'center', color: '#FFF', max: 540, maxLines: 1 });
      K.text('2024', 0, 60, { size: 210, align: 'center', color: '#2A2F3F', max: 540, maxLines: 1 });
      for (let i = 0; i < 7; i++) K.box(-250 + i * 72, 150, 52, 40, 8, i === 0 ? L.accent : '#D9D2C2'); });
    if (tick > 0) { K.alpha(tick, () => { g.beginPath(); g.arc(CX + 250, 1000, 70, 0, 7); g.fillStyle = L.second; g.fill(); K.line([[CX + 215, 1000], [CX + 242, 1030], [CX + 290, 970]], '#10131F', 14); }); }
    K.alpha(tick, () => K.text('पहले से लागू', CX, 1180, { size: 80, align: 'center', color: L.second, max: 820, maxLines: 1 })); };

  // 3 · 24-hour ring, then prepaid and postpaid cards
  T.comp = (K, s) => { const L = K.L, fill = clamp(s.t / 1.6), q2 = s.p(1, .5);
    const cx = CX, cy = 520; g.beginPath(); g.arc(cx, cy, 190, 0, 7); g.strokeStyle = 'rgba(151,160,184,.25)'; g.lineWidth = 34; g.stroke();
    g.beginPath(); g.arc(cx, cy, 190, -Math.PI / 2, -Math.PI / 2 + fill * 6.283); g.strokeStyle = L.danger; g.stroke();
    K.text(Math.round(fill * 24) + ' घंटे', cx, cy + 10, { size: 84, align: 'center', max: 330, maxLines: 1 }); K.text('नेटवर्क बंद', cx, cy + 80, { size: 40, align: 'center', color: L.muted, max: 330, maxLines: 1 });
    [['प्रीपेड', 'उतने दिन वैलिडिटी', L.second, 290], ['पोस्टपेड', 'बिल में छूट', L.accent, 670]].forEach(([a, b, c, x], i) => {
      pop(K, clamp(q2 * 1.4 - i * .3), x, 1010, () => { K.box(-180, -210, 360, 400, 30, L.panel, c, 6); K.text(a, 0, -120, { size: 56, align: 'center', color: c, max: 320, maxLines: 1 });
        if (i === 0) { K.text('+ दिन', 0, 20, { size: 90, align: 'center', max: 320, maxLines: 1 }); } else { K.text('₹ −', 0, 20, { size: 90, align: 'center', max: 320, maxLines: 1 }); }
        K.text(b, 0, 120, { size: 36, align: 'center', color: L.muted, max: 320, maxLines: 2 }); }); }); };

  // 5 · a plan card that now lists 4G and 5G speeds separately
  T.plancard = (K, s) => { const L = K.L, q = ease(s.t / .5);
    K.text('1', 120, 330, { size: 120, color: L.accent, max: 120, maxLines: 1 }); K.text('हर प्लान में', 230, 320, { size: 56, max: 640, maxLines: 1 });
    pop(K, q, CX, 820, () => { K.box(-370, -380, 740, 760, 40, '#F2EEE4');
      K.text('₹ प्लान', -310, -280, { size: 64, color: '#2A2F3F', max: 400, maxLines: 1 }); K.text('28 दिन · डेटा · कॉल', -310, -210, { size: 36, color: '#6A6F80', max: 600, maxLines: 1 });
      K.line([[-310, -160], [310, -160]], '#CFC8B6', 4);
      [['4G स्पीड', '#35C2B4', .55, -60], ['5G स्पीड', '#FF7A33', .9, 140]].forEach(([n, c, v, y], i) => { const f = ease((s.t - .6 - i * .5) / .9) * v;
        K.text(n, -310, y, { size: 48, color: '#2A2F3F', max: 300, maxLines: 1 }); K.box(-310, y + 30, 620, 50, 25, '#DDD6C4'); if (f > 0) K.box(-310, y + 30, 620 * f, 50, 25, c);
        K.text('डाउनलोड · अपलोड', -310, y + 130, { size: 30, color: '#6A6F80', max: 400, maxLines: 1 }); }); });
    K.alpha(ease((s.t - 2) / .5), () => K.text('अलग-अलग लिखनी होगी', CX, 1290, { size: 64, align: 'center', color: L.accent, max: 820, maxLines: 1 })); };

  // 6 · a district map coloured in four grades, with a legend
  const GR = [['Excellent', '#2FB37A'], ['Good', '#8CCB5E'], ['Fair', '#F2C14E'], ['No coverage', '#E0525F']];
  T.covmap = (K, s) => { const L = K.L;
    K.text('2', 120, 330, { size: 120, color: L.accent, max: 120, maxLines: 1 }); K.text('वेबसाइट पर कवरेज मैप', 230, 320, { size: 56, max: 640, maxLines: 1 });
    const cells = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) { const x = 140 + c * 90 + (r % 2) * 45, y = 430 + r * 70; const d = Math.hypot(x - 380, y - 650) / 90 + Math.sin(r * 3 + c * 1.7) * .9; if (x + 82 <= 900) cells.push([x, y, Math.min(3, Math.max(0, Math.floor(d / 1.6)))]); }
    cells.forEach(([x, y, k], i) => { const q = ease((s.t - .2 - i * .012) / .3); K.alpha(q, () => K.box(x, y, 82, 62, 10, GR[k][1])); });
    GR.forEach(([n, c], i) => K.alpha(ease((s.t - 1.2 - i * .2) / .3), () => { K.box(150 + (i % 2) * 380, 1120 + Math.floor(i / 2) * 90, 50, 50, 10, c); K.text(n, 220 + (i % 2) * 380, 1160 + Math.floor(i / 2) * 90, { size: 44, max: 300, maxLines: 1 }); })); };

  // 7 · twenty towers in a circle; two go dark (10%) for four hours
  T.towers = (K, s) => { const L = K.L, off = ease((s.t - .6) / .4), q2 = s.p(1, .5);
    K.text('3', 120, 330, { size: 120, color: L.accent, max: 120, maxLines: 1 }); K.text('सर्कल के 10% टावर', 230, 320, { size: 56, max: 640, maxLines: 1 });
    for (let i = 0; i < 20; i++) { const x = 150 + (i % 5) * 165, y = 560 + Math.floor(i / 5) * 160, dead = i === 7 || i === 13; mast(K, x, y, 110, dead && off > 0 ? L.danger : '#7FA6C9', 6); if (!dead || off < 1) waves(K, x, y - 110, 18, 'rgba(53,194,180,.7)', dead ? 1 - off : 1); }
    K.alpha(off, () => { K.box(160, 1040, 640, 100, 24, L.panel); K.text('4 घंटे बंद', CX, 1110, { size: 60, align: 'center', color: L.danger, max: 600, maxLines: 1 }); });
    stamp(K, CX, 1250, -.05, 'बड़ा आउटेज', L.danger, q2); };

  // 8 · before buying or porting a SIM, check your area on the map
  T.mapcheck = (K, s) => { const L = K.L, u = ease((s.t - .3) / 1.4);
    K.text('सिम लेने / पोर्ट से पहले', CX, 320, { size: 62, align: 'center', max: 820, maxLines: 1 });
    K.phone(CX, 820, 820, () => { for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) K.box(330 + c * 78, 520 + r * 74, 70, 66, 8, GR[(r * 2 + c * 3) % 4][1]);
      g.beginPath(); g.arc(CX + 20, 760, 26, 0, 7); g.fillStyle = '#FFF'; g.fill(); g.beginPath(); g.arc(CX + 20, 760, 12, 0, 7); g.fillStyle = L.danger; g.fill(); });
    K.at(lerp(820, 600, u), lerp(1150, 860, u), 1, 0, () => { g.beginPath(); g.arc(0, 0, 90, 0, 7); g.strokeStyle = '#FFF'; g.lineWidth = 16; g.stroke(); K.line([[64, 64], [150, 150]], '#FFF', 24); });
    K.alpha(ease((s.t - 1.6) / .5), () => K.text('अपने इलाके का मैप देखिए', CX, 1290, { size: 62, align: 'center', color: L.second, max: 820, maxLines: 1 })); };

  // 9 · comment prompt on screen
  T.ask = (K, s) => { const L = K.L, q = ease(s.t / .5);
    pop(K, q, CX, 640, () => { K.box(-380, -230, 760, 400, 40, L.panel, L.accent, 6); g.beginPath(); g.moveTo(-200, 170); g.lineTo(-260, 280); g.lineTo(-100, 170); g.fillStyle = L.accent; g.fill();
      K.text('आपके इलाके में', 0, -110, { size: 60, align: 'center', max: 700, maxLines: 1 }); K.text('किसका नेटवर्क', 0, -20, { size: 60, align: 'center', max: 700, maxLines: 1 }); K.text('सबसे खराब?', 0, 80, { size: 76, align: 'center', color: L.accent, max: 700, maxLines: 1 }); });
    [0, 1, 2].forEach(i => K.alpha(ease((s.t - .8 - i * .3) / .4), () => { bars(K, 200 + i * 230, 1180, 120, [1, 2, 0][i], [L.accent, L.second, L.danger][i]); }));
    K.alpha(ease((s.t - 1.6) / .5), () => K.text('कमेंट में बताइए 👇', CX, 1290, { size: 60, align: 'center', color: L.second, max: 820, maxLines: 1 })); };

  // covers (1080x1920; only Partner Program channels can upload a Short cover)
  T.thumb = K => { const L = K.L; K.box(0, 0, 1080, 1920, 0, '#141826');
    K.text('नेटवर्क गया =', 540, 420, { size: 110, align: 'center', max: 960, maxLines: 1 }); K.text('फ्री वैलिडिटी?', 540, 560, { size: 120, align: 'center', color: L.accent, max: 960, maxLines: 1 });
    mast(K, 330, 1300, 560, '#5A6178', 12); K.line([[240, 840], [420, 1020]], L.danger, 18); K.line([[420, 840], [240, 1020]], L.danger, 18);
    K.phone(740, 1060, 640, () => { bars(K, 660, 940, 120, 0, L.second); K.text('No signal', 740, 1000, { size: 44, align: 'center', color: L.danger, max: 260, maxLines: 1 }); });
    stamp(K, 540, 1560, -.08, 'आधा सच', L.danger, 1); };
  T.thumbB = K => { const L = K.L; K.box(0, 0, 1080, 1920, 0, '#141826');
    K.text('1 जनवरी 2027', 540, 400, { size: 100, align: 'center', color: L.muted, max: 960, maxLines: 1 }); K.text('TRAI के', 540, 540, { size: 120, align: 'center', max: 960, maxLines: 1 }); K.text('3 असली बदलाव', 540, 690, { size: 120, align: 'center', color: L.accent, max: 960, maxLines: 1 });
    ['4G/5G स्पीड अलग', 'कवरेज मैप', 'बड़ा आउटेज'].forEach((t, i) => { K.box(120, 860 + i * 220, 840, 170, 30, L.panel); K.text(String(i + 1), 200, 975 + i * 220, { size: 90, align: 'center', color: L.accent, max: 120, maxLines: 1 }); K.text(t, 290, 970 + i * 220, { size: 66, max: 640, maxLines: 1 }); }); };
})();
