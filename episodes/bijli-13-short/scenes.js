// Drawings made only for the ₹13 electricity-link Short (Hindi, noir style). Inside K.safe (x 60-900, y 220-1320).
(() => {
  const T = Studio.types, { g, ease, clamp, lerp } = Studio.K, CX = 480;
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const pop = (K, q, x, y, fn) => K.alpha(q * 2.5, () => K.at(x, y, .7 + .3 * K.back(q), 0, fn));
  const circle = (x, y, r, fill, stroke, lw = 6) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const link = (K, x, y, s, c) => K.at(x, y, s, -.7, () => { K.box(-46, -20, 56, 40, 20, null, c, 9); K.box(-10, -20, 56, 40, 20, null, c, 9); });
  const tick = (K, x, y, s, c) => K.line([[x - s, y], [x - s * .3, y + s * .7], [x + s, y - s * .7]], c, s * .28);
  const cross = (K, x, y, s, c) => { K.line([[x - s, y - s], [x + s, y + s]], c, s * .28); K.line([[x + s, y - s], [x - s, y + s]], c, s * .28); };
  const lock = (K, x, y, s, c, open) => { K.box(x - s, y - s * .2, s * 2, s * 1.6, s * .25, c); g.beginPath(); g.arc(x + (open ? s * .9 : 0), y - s * .2, s * .65, Math.PI, 0); g.strokeStyle = c; g.lineWidth = s * .28; g.stroke(); };
  const flicker = t => .85 + .15 * Math.sin(t * 37) * Math.sin(t * 11);

  // 1 · ₹13 becomes ₹10,00,000
  T.spin = (K, s) => { const L = K.L, q1 = s.p(1, .7), on = ease(s.t / .25);
    K.alpha(on, () => { K.box(230, 330, 500, 120, 60, L.panel, L.muted, 4); link(K, 320, 390, 1, L.second); K.text('₹13 भुगतान करें', 520, 410, { size: 52, align: 'center', max: 330, maxLines: 1 }); });
    const v = q1 > 0 ? lerp(13, 1000000, q1 ** 2) : 13, red = q1 > 0;
    K.at(CX, 800, 1 + .08 * Math.sin(s.t * 3), 0, () => K.text(inr(v), 0, 0, { size: red ? 190 : 260, align: 'center', color: red ? L.danger : L.ink, max: 830, maxLines: 1 }));
    K.alpha(red ? 1 : .0, () => { K.line([[180, 900], [780, 900]], L.danger, 8); K.text('खाते से', CX, 1010, { size: 64, align: 'center', color: L.muted, max: 800, maxLines: 1 }); });
    const st = s.p(1, .4); if (st > 0) K.alpha(st * 3, () => K.at(CX, 1170, 2 - K.back(st), -.07, () => { K.box(-200, -75, 400, 150, 18, 'rgba(255,59,71,.14)', L.danger, 9); K.text('गायब', 0, 32, { size: 100, align: 'center', color: L.danger, max: 360, maxLines: 1 }); })); };

  // 2 · an incoming call in a dark room, then the link arrives
  T.call = (K, s) => { const L = K.L, ring = s.t < 1.2, q1 = s.p(1, .5), talk = s.p(0, .2) > 0;
    const jx = ring ? Math.sin(s.t * 90) * 8 : 0;
    K.phone(CX + jx, 790, 960, () => {
      K.text('Incoming call', CX + jx, 470, { size: 40, align: 'center', color: L.muted, weight: 400, max: 400, maxLines: 1 });
      K.text('"बिजली विभाग"', CX + jx, 560, { size: 66, align: 'center', max: 420, maxLines: 1 });
      K.text('+91 9•••• •••••', CX + jx, 630, { size: 40, align: 'center', color: L.muted, weight: 400, max: 420, maxLines: 1 });
      circle(CX + jx, 780, 90 + (ring ? 10 * Math.abs(Math.sin(s.t * 8)) : 0), null, L.second, 6);
      if (talk && q1 === 0) for (let i = 0; i < 9; i++) { const h = 20 + 70 * Math.abs(Math.sin(s.T * 9 + i * 1.3)); K.box(CX - 160 + i * 38, 780 - h / 2, 18, h, 9, L.second); }
      else { g.beginPath(); g.arc(CX + jx, 780, 50, 0, 7); g.fillStyle = L.second; g.fill(); }
      K.alpha(q1, () => K.at(CX, 1040 + 40 * (1 - q1), 1, 0, () => { K.box(-210, -70, 420, 130, 26, '#20283A'); link(K, -140, -5, .8, L.second); K.text('₹13 भुगतान करें', 40, 15, { size: 42, align: 'center', max: 300, maxLines: 1 }); }));
    });
    K.alpha(flicker(s.T) * .9, () => K.text('दिल्ली, पुलिस के मुताबिक', CX, 300, { size: 46, align: 'center', color: L.muted, max: 800, maxLines: 1 })); };

  // 3 · a thumb taps the link; the screen is taken over
  T.tap = (K, s) => { const L = K.L, tapAt = 1.3, k = s.t - tapAt;
    const over = s.p(1, 1.2) >= 1; // the takeover lands with the glitch, 1.2 s into line 2
    K.phone(CX, 830, 930, () => {
      if (!over) {
        K.box(270, 450, 420, 150, 26, '#20283A'); link(K, 340, 525, .8, L.second); K.text('₹13 भुगतान करें', 540, 545, { size: 42, align: 'center', max: 300, maxLines: 1 });
        if (k > 0) circle(480, 525, 40 + 260 * ease(k / .5), null, `rgba(83,198,245,${1 - clamp(k / .5)})`, 8);
        K.text(k > 0 ? 'लोड हो रहा है…' : '', CX, 760, { size: 40, align: 'center', color: L.muted, weight: 400, max: 400, maxLines: 1 });
        if (k > 0) { g.beginPath(); g.arc(CX, 900, 50, s.T * 6, s.T * 6 + 4.5); g.strokeStyle = L.muted; g.lineWidth = 10; g.stroke(); }
      } else {
        K.box(260, 320, 440, 960, 40, '#2A0B10');
        lock(K, CX, 640, 70, L.danger, true);
        K.text('फोन उनके', CX, 900, { size: 70, align: 'center', color: L.danger, max: 400, maxLines: 1 }); K.text('कब्ज़े में', CX, 990, { size: 70, align: 'center', color: L.danger, max: 400, maxLines: 1 });
      }
    });
    // the thumb comes in from below and taps
    if (!over) { const y = k < 0 ? lerp(1500, 560, ease(s.t / tapAt)) : 560 + 20 * Math.sin(clamp(k / .2) * Math.PI); K.alpha(k < .8 ? 1 : clamp(1 - (k - .8) / .3), () => { g.beginPath(); g.ellipse(560, y + 120, 70, 120, -.35, 0, 7); g.fillStyle = '#C89B7B'; g.fill(); g.beginPath(); g.ellipse(540, y + 50, 40, 30, -.35, 0, 7); g.fillStyle = '#E2BBA0'; g.fill(); }); }
    K.text('सिर्फ ₹13', CX, 290, { size: 60, align: 'center', color: L.muted, max: 800, maxLines: 1 }); };

  // 4 · debit alerts stack up, then a loan in his name
  T.drain = (K, s) => { const L = K.L, at = [.2, .9, 1.6], q1 = s.p(1, .4);
    K.text('2 बैंक खाते', CX, 300, { size: 60, align: 'center', color: L.muted, max: 800, maxLines: 1 });
    at.forEach((a, i) => { const q = ease((s.t - .05 - a) / .25); if (q <= 0) return; K.alpha(q, () => K.at(0, 40 * (1 - q), 1, 0, () => { const y = 380 + i * 150;
      K.box(110, y, 740, 120, 24, L.panel, L.danger, 4); K.text('A/c XX' + (i % 2 ? '58' : '21'), 150, y + 52, { size: 38, color: L.muted, max: 300, maxLines: 1 }); K.text('डेबिट ₹ ••••••', 150, y + 98, { size: 42, color: L.danger, max: 420, maxLines: 1 }); circle(800, y + 60, 16, L.danger); })); });
    const tot = ease((s.t - 1.9) / .4); K.alpha(tot, () => K.text('−₹5 लाख', CX, 920, { size: 130, align: 'center', color: L.danger, max: 800, maxLines: 1 }));
    if (q1 > 0) K.alpha(q1 * 2, () => K.at(CX, 1150, 1 + .5 * (1 - K.back(q1)), -.05, () => { K.box(-360, -110, 720, 210, 24, '#2A0B10', L.danger, 8); K.text('उनके नाम पर लोन', 0, -25, { size: 52, align: 'center', color: L.ink, max: 660, maxLines: 1 }); K.text('₹5,00,000', 0, 70, { size: 90, align: 'center', color: L.danger, max: 660, maxLines: 1 }); })); };

  // 5 · the same ₹13 trick, three Delhi cases
  T.cases = (K, s) => { const L = K.L;
    K.text('₹13 वाली चाल', CX, 320, { size: 84, align: 'center', color: L.accent, max: 820, maxLines: 1 });
    [['₹10 लाख', 'दक्षिण दिल्ली', .2], ['₹9 लाख', 'पश्चिम दिल्ली', 2.4], ['₹20 लाख', 'शाहदरा', 3.6]].forEach(([a, b, t0], i) => { const q = ease((s.t - t0) / .35); if (q <= 0) return;
      K.alpha(q, () => K.at(lerp(i % 2 ? -300 : 300, 0, q), 0, 1, 0, () => { const y = 460 + i * 260; K.box(110, y, 740, 210, 30, L.panel); K.box(110, y, 14, 210, 7, L.danger);
        circle(210, y + 105, 44, null, L.danger, 8); circle(210, y + 105, 12, L.danger); K.text(a, 290, y + 105, { size: 84, color: L.danger, max: 520, maxLines: 1 }); K.text(b, 290, y + 170, { size: 44, color: L.muted, max: 520, maxLines: 1 }); })); }); };

  // 6 · the rule: the company's own app or website, never a link from a call
  T.rule = (K, s) => { const L = K.L, a = ease(s.t / .4), b = ease((s.t - 2.2) / .4);
    K.text('याद रखिए', CX, 330, { size: 70, align: 'center', color: L.second, max: 800, maxLines: 1 });
    K.alpha(a, () => { K.box(110, 450, 740, 300, 34, 'rgba(83,198,245,.10)', L.second, 5); circle(230, 600, 70, L.second); tick(K, 230, 600, 38, '#06070B'); K.text('कंपनी का अपना', 340, 580, { size: 56, max: 490, maxLines: 1 }); K.text('ऐप या वेबसाइट', 340, 660, { size: 56, color: L.second, max: 490, maxLines: 1 }); });
    K.alpha(b, () => { K.box(110, 820, 740, 300, 34, 'rgba(255,59,71,.08)', L.danger, 5); circle(230, 970, 70, L.danger); cross(K, 230, 970, 30, '#06070B'); K.text('कॉल पर आया', 340, 950, { size: 56, max: 490, maxLines: 1 }); K.text('लिंक: कभी नहीं', 340, 1030, { size: 56, color: L.danger, max: 490, maxLines: 1 }); }); };

  // 7 · if the link was opened: 1930 and the bank
  T.helpline = (K, s) => { const L = K.L, a = ease(s.t / .4), b = ease((s.t - 2.3) / .4);
    K.text('लिंक खुल गया?', CX, 340, { size: 70, align: 'center', max: 800, maxLines: 1 });
    K.alpha(a, () => { circle(CX, 640, 190, 'rgba(83,198,245,.12)', L.second, 8); K.text('1930', CX, 690, { size: 150, align: 'center', color: L.second, max: 340, maxLines: 1 }); K.text('तुरंत कॉल', CX, 900, { size: 60, align: 'center', max: 600, maxLines: 1 }); });
    K.alpha(b, () => { K.box(160, 990, 640, 120, 30, L.panel); K.text('+ बैंक को बताइए', CX, 1070, { size: 58, align: 'center', max: 600, maxLines: 1 }); K.text('cybercrime.gov.in', CX, 1190, { size: 44, align: 'center', color: L.muted, weight: 400, max: 600, maxLines: 1 }); }); };

  // 8 · the comment question
  T.askcall = (K, s) => { const L = K.L, a = ease(s.t / .4), b = ease((s.t - 1.2) / .4);
    K.alpha(a, () => K.phone(CX, 620, 640, () => { K.text('"बिजली विभाग"', CX, 520, { size: 46, align: 'center', max: 280, maxLines: 1 }); circle(CX - 70, 720, 44, L.danger); circle(CX + 70, 720, 44, L.second); K.text('?', CX, 640, { size: 80, align: 'center', color: L.accent, max: 100, maxLines: 1 }); }));
    K.alpha(b, () => { K.box(110, 1000, 740, 230, 34, L.panel, L.accent, 5); K.text('आपके पास ऐसा', CX, 1090, { size: 60, align: 'center', max: 680, maxLines: 1 }); K.text('कॉल आया? कमेंट करें', CX, 1175, { size: 60, align: 'center', color: L.accent, max: 680, maxLines: 1 }); }); };

  // covers (1080x1920; only Partner Program channels can upload a Short cover)
  T.thumb = K => { const L = K.L; K.box(0, 0, 1080, 1920, 0, '#06070B');
    K.text('₹13 का बिजली लिंक', 540, 430, { size: 96, align: 'center', max: 960, maxLines: 1 });
    K.phone(540, 930, 700, () => { K.box(330, 760, 420, 140, 26, '#20283A'); link(K, 400, 830, .8, L.second); K.text('₹13 भुगतान करें', 600, 850, { size: 40, align: 'center', max: 300, maxLines: 1 }); });
    K.text('₹10 लाख गायब', 540, 1530, { size: 130, align: 'center', color: L.danger, max: 980, maxLines: 1 }); };
})();
