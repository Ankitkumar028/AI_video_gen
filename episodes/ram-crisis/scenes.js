// Drawings made only for this episode.
(() => {
  const T = Studio.types, { g } = Studio.K;
  T.priceTag = (K, s) => {
    const L = K.L, end = s.d.ending, q = end ? 1 : s.p(1, 1.6), dc = end ? s.p(1, 1) : s.p(3, 1);
    K.phone(K.lerp(960, 520, K.ease(s.t / .9)), 500, 720, (w, h) => K.chip(K.lerp(960, 520, K.ease(s.t / .9)), 500 - 60 * dc, 120, L.second, 'RAM'));
    K.alpha(end ? 1 : s.p(1, .4), () => K.alpha(1 - dc, () => {
      K.text('Galaxy A07 5G', 900, 330, { size: 54, color: L.muted, weight: 400 });
      K.text('₹' + Math.round(K.lerp(20999, 22999, q)).toLocaleString('en-IN'), 900, 510, { size: 190, color: q > .5 ? L.danger : L.ink, maxLines: 1, max: 900 });
      K.alpha(end ? 1 : s.p(2, .4), () => K.text('+ ₹2,000 for the same phone', 900, 620, { size: 58, color: L.accent, maxLines: 1, max: 900 }));
    }));
    K.alpha(dc, () => {
      for (let i = 0; i < 5; i++) { const x = 1000 + i * 160; K.box(x, 240, 140, 520, 10, L.panel, L.muted, 3); for (let r = 0; r < 9; r++) { K.box(x + 14, 260 + r * 54, 112, 38, 5, L.bg); K.box(x + 100, 273 + r * 54, 12, 12, 6, Math.sin(s.t * 5 + i * 3 + r * 7) > 0 ? L.accent : L.second); } }
      K.text('DATA CENTRE', 1390, 830, { size: 44, align: 'center', color: L.muted, maxLines: 1 });
      for (let n = 0; n < 4; n++) { const u = (s.t * .45 + n / 4) % 1; K.alpha(Math.sin(u * Math.PI), () => K.chip(K.lerp(560, 1000, u), 440 - Math.sin(u * Math.PI) * 130, 46, L.second)); }
    });
  };
  T.inflation = (K, s) => {
    const L = K.L, y = v => 700 - v * 52, p = [[300, -.66, 'Apr', '-0.66%', 1], [1250, 4.94, 'Sep', '4.94%', 2], [1600, 7.75, 'Oct', '7.75%', 3]];
    K.text('Inflation: phones, laptops, TVs and similar gear', 100, 180, { size: 60, maxLines: 1 }); K.line([[180, y(0)], [1740, y(0)]], L.muted, 3); K.text('0%', 110, y(0) + 12, { size: 34, color: L.muted });
    p.forEach(([x, v, m, txt, ln], i) => { const q = s.p(ln, .9), hot = i === 2; if (i && q > 0) { const [a, b] = p[i - 1]; g.setLineDash(i === 1 ? [4, 18] : []); K.line([[a, y(b)], [K.lerp(a, x, q), K.lerp(y(b), y(v), q)]], hot ? L.danger : L.second, 9); g.setLineDash([]); }
      K.alpha(i ? (q - .7) / .3 : q, () => { K.box(x - 14, y(v) - 14, 28, 28, 14, hot ? L.danger : L.second); K.text(txt, x, y(v) - (i ? 40 : 75), { size: hot ? 92 : 58, align: 'center', color: hot ? L.danger : L.ink }); K.text(m, x, 830, { size: 42, align: 'center', color: L.muted }); }); });
    K.alpha(s.p(2, 1), () => K.text('dotted: months not shown', 775, 830, { size: 28, align: 'center', color: L.muted, weight: 400 }));
  };
  T.desk = (K, s) => {
    const L = K.L, big = s.p(2, 1.8), q = s.p(1, .6);
    K.alpha(q * (1 - big), () => { K.box(230, 260, 360, 560, 14, L.panel, L.muted); K.line([[410, 260], [410, 820]], L.muted, 4); K.box(380, 520, 12, 60, 6, L.accent); K.box(428, 520, 12, 60, 6, L.accent); K.text('STORAGE = cupboard', 410, 215, { size: 44, align: 'center', color: L.muted }); });
    K.alpha(1 - big, () => { K.box(800, 520, 880, 34, 8, L.second); K.box(840, 554, 26, 266, 4, L.second); K.box(1614, 554, 26, 266, 4, L.second); ['Maps', 'Camera', 'WhatsApp', 'Music'].forEach((n, i) => K.alpha(K.ease(s.t - .8 - i * .35), () => { K.box(840 + i * 205, 400, 185, 116, 10, L.ink); K.text(n, 932 + i * 205, 470, { size: 34, align: 'center', color: L.bg, max: 170, maxLines: 1 }); })); K.alpha(q, () => K.text('RAM = desk', 1240, 340, { size: 60, align: 'center', color: L.second })); });
    K.alpha(big, () => { g.beginPath(); g.ellipse(960, 520, 820 * big, 330 * big, 0, 0, 7); g.fillStyle = '#1E5B45'; g.fill(); g.strokeStyle = L.ink; g.lineWidth = 6; g.stroke(); K.box(930, 420, 60, 200, 4, '#CDB27C'); K.box(560, 520, 30, 18, 3, L.accent); K.text("your phone's desk", 575, 590, { size: 38, align: 'center', color: L.accent }); K.text("an AI model's desk", 1300, 430, { size: 52, align: 'center' }); K.text('illustration, not to scale', 960, 810, { size: 28, align: 'center', color: L.ink, weight: 400 }); });
  };
  T.tower = (K, s) => {
    const L = K.L, q = s.p(1, 1.5); K.box(300, 760, 1320, 50, 10, L.panel, L.muted, 3); K.box(700, 500, 520, 260, 14, L.accent); K.text('AI CHIP', 960, 655, { size: 84, align: 'center', color: L.bg });
    for (const x of [400, 1300]) for (let i = 0; i < 8; i++) { const k = K.back(q * 2.2 - i * .16); if (q > 0) K.alpha(k, () => K.box(x, 720 - i * 46 - (1 - k) * 160, 220, 38, 6, L.second)); else K.box((x < 900 ? x - 100 : x - 40) + i * 41, 722, 34, 38, 4, L.second); }
    K.alpha(s.p(0, .6), () => K.text('HBM: high bandwidth memory', 960, 230, { size: 78, align: 'center', maxLines: 1 }));
    K.alpha(q, () => { K.text('stacked', 510, 345, { size: 40, align: 'center', color: L.muted }); K.text('stacked', 1410, 345, { size: 40, align: 'center', color: L.muted }); });
    K.alpha(s.p(2, .5), () => K.text('Fast. And greedy.', 960, 410, { size: 70, align: 'center', color: L.accent }));
  };
  T.wafer = (K, s) => {
    const L = K.L, wafer = (x, r, c, a) => K.alpha(a, () => { g.save(); g.beginPath(); g.arc(x, 480, r, 0, 7); g.fillStyle = L.panel; g.fill(); g.clip(); for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) K.box(x + i * r / 7 + 2, 480 + j * r / 7 + 2, r / 7 - 5, r / 7 - 5, 2, c); g.restore(); g.beginPath(); g.arc(x, 480, r, 0, 7); g.strokeStyle = L.ink; g.lineWidth = 5; g.stroke(); });
    const q = s.p(1, 1); wafer(K.lerp(960, 330, q), K.lerp(290, 170, q), L.second, K.ease(s.t));
    K.alpha(q, () => { K.text('DDR5', 330, 740, { size: 60, align: 'center' }); K.text('HBM3E', 1290, 740, { size: 60, align: 'center', color: L.accent }); K.text('vs', 620, 500, { size: 56, align: 'center', color: L.muted }); K.text('Silicon used for the same capacity', 960, 200, { size: 62, align: 'center', maxLines: 1 }); K.text('about 3x', 1290, 820, { size: 60, align: 'center', color: L.accent }); });
    for (let i = 0; i < 3; i++) wafer(910 + i * 380, 170, L.accent, K.ease((q - i * .25) * 2));
  };
  T.squeeze = (K, s) => {
    const L = K.L, q = s.p(1, 1), r = s.p(2, 1), bar = (x, h, name, part) => { const w = h * .5; K.phone(x, 500, h); const ph = (h - h * .04) * part * q; K.box(x - w / 2 + h * .02, 500 + h / 2 - h * .02 - ph, w - h * .04, ph, 14, L.danger); K.text(name, x, 860, { size: 44, align: 'center', maxLines: 1 }); };
    bar(350, 620, 'Budget phone', .42); bar(790, 620, 'Premium phone', .16);
    K.alpha(q, () => { K.text('memory', 350, 690, { size: 42, align: 'center' }); K.text('illustrative share of cost', 570, 150, { size: 30, align: 'center', color: L.muted, weight: 400 }); });
    K.alpha(r, () => { K.text('+' + Math.round(16 * r) + '%', 1430, 530, { size: 250, align: 'center', color: L.accent }); K.text('average phone price in India, first half of 2026', 1430, 630, { size: 46, align: 'center', weight: 400, max: 700 }); });
  };
  T.thumb = K => {
    const L = K.L; g.fillStyle = L.accent; g.beginPath(); g.moveTo(1130, 0); g.lineTo(1920, 0); g.lineTo(1920, 1080); g.lineTo(900, 1080); g.fill();
    K.at(1440, 560, 1, .12, () => { K.phone(0, 0, 900); K.chip(0, 0, 250, L.second, 'RAM'); for (const [x, y, r] of [[125, -125, 62], [60, -150, 50], [150, -50, 52]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = L.panel; g.fill(); } });
    K.text('SAME PHONE', 90, 300, { size: 150, max: 1000, maxLines: 1 });
    K.text('+₹2,000', 80, 590, { size: 270, color: L.danger, max: 860, maxLines: 1 });
    K.text('AI ATE THE RAM', 90, 800, { size: 112, color: L.second, max: 830, maxLines: 1 });
  };
})();
