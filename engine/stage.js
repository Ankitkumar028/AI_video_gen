// The stage. Every frame is a pure function of time, so renders are repeatable.
// A scene drawer is fn(K, s): s.t = seconds into scene, s.p(i, d) = 0..1 progress since spoken line i began, s.d = scene data.
const Studio = (() => {
  const cv = document.getElementById('c'), g = cv.getContext('2d'), types = {};
  let C, L, E, T, W = 1920, H = 1080;
  const clamp = x => Math.max(0, Math.min(1, x)), ease = x => 1 - (1 - clamp(x)) ** 3, lerp = (a, b, x) => a + (b - a) * x;
  const back = x => { x = clamp(x) - 1; return 1 + 2.4 * x ** 3 + 1.4 * x * x; };
  const K = {
    g, clamp, ease, lerp, back, get L() { return L; }, W, H,
    alpha(a, fn) { g.save(); g.globalAlpha *= clamp(a); fn(); g.restore(); },
    at(x, y, sc, rot, fn) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); fn(); g.restore(); },
    box(x, y, w, h, r, fill, stroke, lw = 4) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } },
    line(pts, color, lw = 6) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.stroke(); },
    // text with automatic wrapping; shrinks until it fits maxLines. Returns the height used.
    text(str, x, y, o = {}) {
      let { size = 60, color = L.ink, align = 'left', weight = 700, max = 1600, maxLines = 4 } = o, lines;
      for (; ; size *= 0.94) {
        g.font = `${weight} ${size}px ${L.font}`; lines = [''];
        for (const w of String(str).split(' ')) { const c = lines.at(-1), n = c ? c + ' ' + w : w; if (c && g.measureText(n).width > max) lines.push(w); else lines[lines.length - 1] = n; }
        if ((lines.length <= maxLines && lines.every(l => g.measureText(l).width <= max)) || size < 24) break;
      }
      g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; lines.forEach((l, i) => g.fillText(l, x, y + i * size * 1.16)); return lines.length * size * 1.16;
    },
    chip(x, y, w, color, label) { const n = 6, p = w / (n + 1); for (let i = 1; i <= n; i++) { K.box(x - w/2 + i*p - w*.02, y - w*.6, w*.04, w*1.2, 3, L.muted); K.box(x - w*.6, y - w/2 + i*p - w*.02, w*1.2, w*.04, 3, L.muted); } K.box(x - w/2, y - w/2, w, w, w*.08, color); if (label) K.text(label, x, y + w*.09, { size: w*.26, align: 'center', color: L.bg, max: w*.9, maxLines: 1 }); },
    phone(x, y, h, fn) { const w = h * .5; K.box(x - w/2, y - h/2, w, h, h*.06, '#05070D', L.muted, 5); K.box(x - w/2 + h*.02, y - h/2 + h*.02, w - h*.04, h - h*.04, h*.045, L.panel); K.box(x - h*.05, y - h/2 + h*.035, h*.1, h*.018, 9, '#05070D'); fn?.(w, h); },
    source(str) { K.text('Source: ' + str, 100, 1040, { size: 26, color: L.muted, weight: 400, max: 1700, maxLines: 1 }); },
  };
  types.title = (K, s) => { const a = K.ease(s.t / .6); K.box(100, 400, 18 * a, 240, 9, L.accent); K.alpha(a, () => { const h = K.text(s.d.title, 160, 490, { size: 120, max: 1600, maxLines: 2 }); if (s.d.sub) K.text(s.d.sub, 160, 490 + h + 10, { size: 50, color: L.second, weight: 400 }); }); };
  types.statement = (K, s) => s.d.parts.forEach((p, i, all) => K.alpha(s.p(p.line ?? i, .45), () => K.text(p.text, 960, 500 - (all.length - 1) * 80 + i * 170 + 40 * (1 - s.p(p.line ?? i, .45)), { size: p.size || 92, color: L[p.color || 'ink'], align: 'center', maxLines: 1 })));
  types.counter = (K, s) => { const q = s.p(s.d.line || 0, 1.6), v = K.lerp(s.d.from || 0, s.d.to, q).toFixed(s.d.decimals || 0); K.text((s.d.prefix || '') + (+v).toLocaleString('en-IN', { minimumFractionDigits: s.d.decimals || 0 }) + (s.d.suffix || ''), 960, 560, { size: 320, align: 'center', color: L[s.d.color || 'accent'], maxLines: 1 }); K.alpha(q, () => K.text(s.d.label, 960, 690, { size: 54, align: 'center', weight: 400, max: 1400 })); };
  types.bars = (K, s) => { const b = s.d.bars, m = s.d.max || Math.max(...b.map(x => x.value)); K.text(s.d.title, 100, 190, { size: 66, maxLines: 1 }); b.forEach((x, i) => { const y = 280 + i * (560 / b.length), h = 400 / b.length, q = s.p(x.line ?? 0, 1); K.text(x.label, 100, y + h * .66, { size: 46, max: 380, maxLines: 1 }); K.box(500, y, 1050, h, 12, L.panel); if (q > 0) K.box(500, y, 1050 * x.value / m * q, h, 12, L[x.color || 'second']); K.alpha(q, () => K.text(x.show, 1590, y + h * .68, { size: 58, max: 280, maxLines: 1 })); }); };
  types.list = (K, s) => { K.text(s.d.title, 100, 200, { size: 76, maxLines: 1 }); s.d.items.forEach((x, i) => { const q = s.p(x.line ?? i, .5), y = 290 + i * 185; K.alpha(q, () => { K.box(100 - 60 * (1 - q), y, 1720, 155, 22, L.panel); K.box(100 - 60 * (1 - q), y, 16, 155, 8, L.accent); K.text(x.text, 165, y + 70, { size: 54, maxLines: 1 }); K.text(x.note || '', 165, y + 122, { size: 36, weight: 400, color: L.muted, maxLines: 1 }); }); }); };
  const caption = t => {
    const l = T.scenes.flatMap(s => s.lines).find(l => t >= l.start && t < l.end); if (!l) return;
    const w = l.text.split(' '), n = Math.ceil(w.length / 8), per = Math.ceil(w.length / n), parts = []; for (let i = 0; i < w.length; i += per) parts.push(w.slice(i, i + per).join(' '));
    const total = parts.reduce((a, p) => a + p.length, 0); let pos = (t - l.start) / (l.end - l.start) * total, cur = parts.at(-1); for (const p of parts) { if (pos < p.length) { cur = p; break; } pos -= p.length; }
    g.font = `600 44px ${L.font}`; const cw = g.measureText(cur).width + 60; K.box(960 - cw / 2, 918, cw, 74, 16, 'rgba(0,0,0,.72)'); K.text(cur, 960, 970, { size: 44, weight: 600, align: 'center', max: 1800, maxLines: 1 });
  };
  return {
    types, K,
    load(o) { C = o.config; L = C.look; E = o.episode; T = o.timing; cv.width = C.video.width; cv.height = C.video.height; for (const s of E.scenes) if (!types[s.type]) throw new Error(`Unknown scene type "${s.type}" in ${s.id}`); },
    thumb() { cv.width = 1280; cv.height = 720; g.setTransform(1280 / W, 0, 0, 720 / H, 0, 0); g.fillStyle = L.bg; g.fillRect(0, 0, W, H); types.thumb(K); return cv.toDataURL('image/jpeg', .92); },
    frame(t) {
      let i = T.scenes.findIndex(s => t < s.end); if (i < 0) i = T.scenes.length - 1; const ts = T.scenes[i], d = E.scenes[i];
      g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.fillStyle = L.bg; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.045)'; const o = t * 6 % 60; for (let x = -60 + o; x < W; x += 60) for (let y = 30; y < H; y += 60) g.fillRect(x, y, 3, 3);
      const s = { t: t - ts.start, dur: ts.end - ts.start, d, p: (n, dur = .5) => ts.lines[n] ? ease((t - ts.lines[n].start) / dur) : 0 };
      const zoom = 1 + .015 * s.t / s.dur; K.at(960, 540, zoom, 0, () => { g.translate(-960, -540); types[d.type](K, s); });
      if (d.source) K.source(d.source);
      if (L.captions) caption(t);
      const wipe = clamp(s.t / .35); if (i && wipe < 1) { g.fillStyle = L.accent; g.fillRect(W * ease(wipe), 0, W, H); }
      g.fillStyle = L.accent; g.fillRect(0, H - 6, W * t / T.duration, 6);
      return cv.toDataURL('image/jpeg', .93);
    },
  };
})();
