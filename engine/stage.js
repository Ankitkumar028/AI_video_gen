// The stage. Every frame is a pure function of time, so renders are repeatable.
// Landscape is 1920x1080. A Short ("format": "short" in episode.json) is 1080x1920: draw inside K.safe there,
// because YouTube's title and buttons cover the bottom and right. K.box8 is the content area in either shape.
// Thumbnails (Studio.types.thumb*) are 1280x720, or 1080x1920 for a Short: Partner Program channels can upload a Short cover.
// A scene drawer is fn(K, s): s.t = seconds into scene, s.p(i, d) = 0..1 progress since spoken line i began, s.d = scene data.
const Studio = (() => {
  const cv = document.getElementById('c'), g = cv.getContext('2d'), types = {};
  let photo = null; // the current frame of the scene's clip or still (set by scripts/render.mjs)
  let C, L, E, T, W = 1920, H = 1080, V = false;
  // conservative Shorts safe area (third-party guides to Google's template disagree; this avoids all of them)
  const SAFE = { x: 60, y: 220, w: 840, h: 1280 }, LAND = { x: 100, y: 130, w: 1720, h: 760 };
  const clamp = x => Math.max(0, Math.min(1, x)), ease = x => 1 - (1 - clamp(x)) ** 3, lerp = (a, b, x) => a + (b - a) * x;
  const back = x => { x = clamp(x) - 1; return 1 + 2.4 * x ** 3 + 1.4 * x * x; };
  const K = {
    g, clamp, ease, lerp, back, get L() { return L; }, get W() { return W; }, get H() { return H; }, get vertical() { return V; },
    get safe() { return V ? SAFE : LAND; },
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
    // the clip or image, filling the frame; dim darkens it so text on top stays readable
    photo(dim = 0, over = 1) { if (!photo) return false; const z = Math.max(W / photo.width, H / photo.height) * over, w = photo.width * z, h = photo.height * z; g.drawImage(photo, (W - w) / 2, (H - h) / 2, w, h); if (dim) { g.fillStyle = `rgba(0,0,0,${dim})`; g.fillRect((W - w) / 2, (H - h) / 2, w, h); } return true; },
    source(str) { if (V) K.text('Source: ' + str, 60, 175, { size: 34, color: L.muted, weight: 400, max: 840, maxLines: 2 }); else K.text('Source: ' + str, 100, 1040, { size: 26, color: L.muted, weight: 400, max: 1700, maxLines: 1 }); },
  };
  // built-in scenes lay themselves out inside K.safe, so they work in both shapes
  types.title = (K, s) => { const b = K.safe, a = K.ease(s.t / .6), y = b.y + b.h * .42, sz = Math.min(120, b.w * .13); K.box(b.x, y - sz * .9, 18 * a, sz * 2.2, 9, L.accent); K.alpha(a, () => { const h = K.text(s.d.title, b.x + 60, y, { size: sz, max: b.w - 80, maxLines: V ? 4 : 2 }); if (s.d.sub) K.text(s.d.sub, b.x + 60, y + h + 10, { size: sz * .42, color: L.second, weight: 400, max: b.w - 80 }); }); };
  types.statement = (K, s) => { const b = K.safe, parts = s.d.parts, gap = V ? 230 : 170; parts.forEach((p, i) => { const q = s.p(p.line ?? i, .45); K.alpha(q, () => K.text(p.text, b.x + b.w / 2, b.y + b.h / 2 - (parts.length - 1) * gap / 2 + i * gap + 40 * (1 - q), { size: p.size || Math.min(92, b.w * .1), color: L[p.color || 'ink'], align: 'center', max: b.w, maxLines: V ? 2 : 1 })); }); };
  types.counter = (K, s) => { const b = K.safe, cx = b.x + b.w / 2, cy = b.y + b.h * .55, q = s.p(s.d.line || 0, 1.6), v = K.lerp(s.d.from || 0, s.d.to, q).toFixed(s.d.decimals || 0); K.text((s.d.prefix || '') + (+v).toLocaleString('en-IN', { minimumFractionDigits: s.d.decimals || 0 }) + (s.d.suffix || ''), cx, cy, { size: Math.min(320, b.w * .3), align: 'center', color: L[s.d.color || 'accent'], max: b.w, maxLines: 1 }); K.alpha(q, () => K.text(s.d.label, cx, cy + 130, { size: 54, align: 'center', weight: 400, max: b.w * .85, maxLines: 3 })); };
  types.bars = (K, s) => {
    const b = K.safe, bars = s.d.bars, m = s.d.max || Math.max(...bars.map(x => x.value)); K.text(s.d.title, b.x, b.y + 60, { size: V ? 60 : 66, max: b.w, maxLines: V ? 3 : 1 });
    const top = b.y + (V ? 260 : 150), step = (b.h - (V ? 300 : 170)) / bars.length, h = step * (V ? .4 : .7), lw = V ? 0 : 400, val = V ? 0 : 290, bw = b.w - lw - val;
    bars.forEach((x, i) => { const y = top + i * step + (V ? step * .45 : 0), q = s.p(x.line ?? 0, 1);
      K.text(x.label, b.x, V ? y - 20 : y + h * .66, { size: 46, max: V ? b.w * .65 : lw - 20, maxLines: 1 }); K.box(b.x + lw, y, bw, h, 12, L.panel); if (q > 0) K.box(b.x + lw, y, bw * x.value / m * q, h, 12, L[x.color || 'second']);
      K.alpha(q, () => K.text(x.show, V ? b.x + b.w : b.x + lw + bw + 40, V ? y - 20 : y + h * .68, { size: 58, align: V ? 'right' : 'left', max: 280, maxLines: 1 })); }); };
  types.list = (K, s) => { const b = K.safe, items = s.d.items, step = Math.min(V ? 210 : 185, (b.h - 240) / items.length), h = step - 30, top = V ? b.y + Math.max(0, (b.h - 200 - items.length * step) / 2) : b.y; K.text(s.d.title, b.x, top + 70, { size: 76, max: b.w, maxLines: V ? 2 : 1 });
    // in a Short the title and items are centred as one block, so a short list does not leave the bottom half empty
    items.forEach((x, i) => { const q = s.p(x.line ?? i, .5), y = top + (V ? 200 : 160) + i * step; K.alpha(q, () => { K.box(b.x - 60 * (1 - q), y, b.w, h, 22, L.panel); K.box(b.x - 60 * (1 - q), y, 16, h, 8, L.accent); K.text(x.text, b.x + 65, y + h * .45, { size: 54, max: b.w - 100, maxLines: 1 }); K.text(x.note || '', b.x + 65, y + h * .79, { size: 36, weight: 400, color: L.muted, max: b.w - 100, maxLines: 1 }); }); }); };
  // a clip on its own, with an optional big line of text; any other type can also have a "clip" and draws on top of it
  types.clip = (K, s) => { const b = K.safe, q = s.p(s.d.line || 0, .4);
    if (!photo) { K.box(b.x, b.y, b.w, b.h, 30, L.panel, L.muted, 4); K.text(`clip ${s.d.clip?.id} not here yet`, b.x + b.w / 2, b.y + b.h / 2, { size: 54, align: 'center', color: L.muted, max: b.w - 80 }); }
    if (s.d.text) K.alpha(q, () => { const y = b.y + (V ? 150 : 110); K.box(b.x, y - 105, b.w, 150, 24, 'rgba(0,0,0,.6)'); K.text(s.d.text, b.x + b.w / 2, y, { size: V ? 84 : 92, align: 'center', color: L[s.d.color || 'ink'], max: b.w - 50, maxLines: 1 }); }); };
  const scene = (d, s) => { if (d.clip) K.photo(d.clip.dim ?? C.clips?.dim ?? .15, 1.1); types[d.type](K, s); };
  // viewers are told when a picture is AI-made
  const aiLabel = d => { if (!d.clip || !photo || C.clips?.label === false) return; const hi = (E.voice?.lang || C.voice.lang).startsWith('hi'), t = d.clip.label || (hi ? 'AI से बनाया दृश्य' : 'AI-generated scene'); g.font = `600 30px ${L.font}`; const w = g.measureText(t).width + 32, x = V ? 60 : 100, y = V ? 1262 : 40; K.box(x, y, w, 50, 12, 'rgba(0,0,0,.6)'); K.text(t, x + 16, y + 35, { size: 30, weight: 600, color: '#FFFFFF', maxLines: 1 }); };
  const caption = t => {
    const l = T.scenes.flatMap(s => s.lines).find(l => t >= l.start && t < l.end); if (!l) return;
    const w = l.text.split(' '), n = Math.ceil(w.length / (V ? 4 : 8)), per = Math.ceil(w.length / n), parts = []; for (let i = 0; i < w.length; i += per) parts.push(w.slice(i, i + per).join(' '));
    const total = parts.reduce((a, p) => a + p.length, 0); let pos = (t - l.start) / (l.end - l.start) * total, cur = parts.at(-1), into = 1; for (const p of parts) { if (pos < p.length) { cur = p; into = pos / total * (l.end - l.start); break; } pos -= p.length; }
    // with a "style", each caption chunk pops in
    if (V) { const pop = E.style ? 1 + .14 * (1 - ease(into / .14)) : 1; g.font = `800 66px ${L.font}`; const cw = Math.min(840, g.measureText(cur).width + 50); K.at(480, 1396, pop, 0, () => { g.translate(-480, -1396); K.box(480 - cw / 2, 1348, cw, 96, 20, 'rgba(0,0,0,.78)'); K.text(cur, 480, 1418, { size: 66, weight: 800, align: 'center', max: 800, maxLines: 1, color: L.ink }); }); return; }
    g.font = `600 44px ${L.font}`; const cw = g.measureText(cur).width + 60; K.box(960 - cw / 2, 918, cw, 74, 16, 'rgba(0,0,0,.72)'); K.text(cur, 960, 970, { size: 44, weight: 600, align: 'center', max: 1800, maxLines: 1 });
  };
  // ---- "style" mode. Episodes without "style" render exactly as before.
  // episode.json: "style": {"look": "noir|paper|neon|toxic", "cut": default cut, "cam": default camera, "bg": "glow|grid|plain", "grain": .05, "vignette": .55, "colors": {...}}
  // per scene: "cut": "cut|flash|whip|zoom|glitch|black" (how it enters), "cam": "push|pull|drift|tilt|still", "glow": colour name,
  //   "hits": [{"line": 1, "at": 0.2, "kind": "boom|glitch|flash|ping|debit|riser|ring|whoosh|tick|type"}]: boom and glitch shake the camera; scripts/voice.py adds the sound.
  const LOOKS = {
    noir: { bg: '#06070B', panel: '#12151F', ink: '#EEF0F6', muted: '#7D8599', accent: '#FF3B47', second: '#53C6F5', danger: '#FF3B47' },
    paper: { bg: '#EDE6D6', panel: '#FFFFFF', ink: '#17181D', muted: '#6A6E7A', accent: '#D7263D', second: '#1F6FB2', danger: '#D7263D' },
    neon: { bg: '#0A0514', panel: '#1A0F2E', ink: '#F6F0FF', muted: '#9B90BA', accent: '#FF2BD6', second: '#22E6C1', danger: '#FF3355' },
    toxic: { bg: '#070D08', panel: '#122016', ink: '#EAF5E8', muted: '#7F9A82', accent: '#B6FF3B', second: '#3BE0FF', danger: '#FF4D3B' },
  };
  let HITS = [], grain;
  const hexA = (h, a) => { const n = parseInt(h.slice(1, 7), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const hitTimes = () => T.scenes.flatMap((ts, i) => (E.scenes[i].hits || []).map(h => { const kind = h.kind || 'boom';
    return { t: (h.line != null && ts.lines[h.line] ? ts.lines[h.line].start : ts.start) + (h.at || 0), kind, shake: h.shake ?? (kind === 'boom' || kind === 'glitch' ? 1 : 0) }; }));
  const makeGrain = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), im = x.createImageData(256, 256); let r = 12345;
    for (let n = 0; n < im.data.length; n += 4) { r = (r * 1103515245 + 12345) & 0x7fffffff; im.data[n] = im.data[n + 1] = im.data[n + 2] = r & 255; im.data[n + 3] = 255; } x.putImageData(im, 0, 0); return c; };
  const glitch = (t, q) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const cw = cv.width, ch = cv.height; let r = (Math.floor(t * 30) + 1) * 7919; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 9; n++) { const y = rnd() * ch, h = 8 + rnd() * ch * .06, dx = (rnd() - .5) * cw * .12 * q; g.drawImage(cv, 0, y, cw, h, dx, y, cw, h); }
    g.globalCompositeOperation = 'screen'; g.fillStyle = `rgba(255,0,60,${.22 * q})`; g.fillRect(0, 0, cw, ch * .5); g.fillStyle = `rgba(0,220,255,${.16 * q})`; g.fillRect(0, ch * .5, cw, ch * .5); g.restore(); };
  const since = (t, kind, d) => Math.max(0, ...HITS.filter(h => h.kind === kind && t >= h.t && t - h.t < d).map(h => 1 - (t - h.t) / d));
  const styled = (t, i, s, d) => {
    const st = E.style, u = clamp(s.t / s.dur), k = s.t;
    g.fillStyle = L.bg; g.fillRect(0, 0, W, H);
    if (st.bg !== 'plain') { const gx = W * (.5 + .25 * Math.sin(t * .23)), gy = H * (.38 + .1 * Math.cos(t * .17)), gr = g.createRadialGradient(gx, gy, 0, gx, gy, H * .7);
      gr.addColorStop(0, hexA(L[d.glow || 'accent'] || d.glow, .16)); gr.addColorStop(1, hexA(L.bg, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (st.bg === 'grid') { g.fillStyle = 'rgba(255,255,255,.045)'; const o = t * 6 % 60; for (let x = -60 + o; x < W; x += 60) for (let y = 30; y < H; y += 60) g.fillRect(x, y, 3, 3); }
    // camera: a slow move per scene, the entry cut, then shake and punch-in on hits
    const cam = d.cam || st.cam || 'push'; let z = 1, px = 0, py = 0;
    if (cam === 'push') z = 1 + .07 * u; else if (cam === 'pull') z = 1.08 - .07 * u; else if (cam === 'drift') { z = 1.04; px = lerp(-36, 36, u); } else if (cam === 'tilt') { z = 1.04; py = lerp(40, -40, u); }
    const cut = i ? (d.cut || st.cut || 'cut') : (d.cut || 'cut');
    if (cut === 'zoom') z *= 1 + .4 * (1 - ease(k / .3));
    if (cut === 'whip') px += W * (1 - ease(k / .28));
    let sh = 0, punch = 0; for (const h of HITS) { const a = t - h.t; if (a >= 0 && a < .6) { sh = Math.max(sh, h.shake * (1 - a / .6) ** 2); if (h.shake) punch = Math.max(punch, 1 - ease(a / .3)); } }
    px += sh * 30 * Math.sin(t * 97); py += sh * 24 * Math.sin(t * 73 + 1); z *= 1 + .06 * punch;
    K.at(W / 2 + px, H / 2 + py, z, sh * .014 * Math.sin(t * 59), () => { g.translate(-W / 2, -H / 2); scene(d, s); });
    if (cut === 'whip' && k < .28) K.alpha(1 - k / .28, () => { for (let n = 0; n < 14; n++) K.box(0, (n * 137 + 40) % H, W, 6 + n % 3 * 4, 3, 'rgba(255,255,255,.18)'); });
    if (d.source) K.source(d.source);
    if (E.show_safe_area) { const b = K.safe; g.setLineDash([16, 12]); g.strokeStyle = '#FF00AA'; g.lineWidth = 4; g.strokeRect(b.x, b.y, b.w, b.h); g.setLineDash([]); }
    const vg = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${st.vignette ?? .55})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    if (st.grain !== 0) { grain ||= makeGrain(); g.save(); g.globalAlpha = st.grain ?? .05; g.globalCompositeOperation = 'overlay'; const f = Math.floor(t * 24); g.translate(-(f * 97 % 256), -(f * 61 % 256)); g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W + 256, H + 256); g.restore(); }
    // cuts and hit effects go over the picture and under the captions
    const flash = Math.max(cut === 'flash' && i ? 1 - k / .2 : 0, since(t, 'flash', .2)); if (flash > 0) { g.fillStyle = `rgba(255,255,255,${clamp(flash) * .9})`; g.fillRect(0, 0, W, H); }
    if (cut === 'black' && k < .35) { g.fillStyle = `rgba(0,0,0,${1 - ease(k / .35)})`; g.fillRect(0, 0, W, H); }
    const gl = Math.max(cut === 'glitch' && i ? 1 - k / .3 : 0, since(t, 'glitch', .3)); if (gl > 0) glitch(t, gl);
    aiLabel(d); if (L.captions) caption(t);
    g.fillStyle = L.accent; g.fillRect(0, H - 6, W * t / T.duration, 6);
  };
  return {
    types, K,
    async photo(url) { if (!url) { photo = null; return 0; } const im = new Image(); im.src = url; await im.decode(); photo = im; return 0; },
    load(o) { C = o.config; L = C.look; E = o.episode; T = o.timing; V = E.format === 'short'; [W, H] = V ? [1080, 1920] : [1920, 1080]; cv.width = V ? 1080 : C.video.width; cv.height = V ? 1920 : C.video.height; for (const s of E.scenes) if (!types[s.type]) throw new Error(`Unknown scene type "${s.type}" in ${s.id}`);
      if (E.style) { L = { ...C.look, ...(LOOKS[E.style.look] || {}), ...(E.style.colors || {}) }; HITS = hitTimes(); } },
    thumb(name = 'thumb') { const [tw, th] = V ? [1080, 1920] : [1280, 720]; cv.width = tw; cv.height = th; g.setTransform(tw / W, 0, 0, th / H, 0, 0); g.fillStyle = L.bg; g.fillRect(0, 0, W, H); types[name](K); return cv.toDataURL('image/jpeg', .92); },
    frame(t) {
      let i = T.scenes.findIndex(s => t < s.end); if (i < 0) i = T.scenes.length - 1; const ts = T.scenes[i], d = E.scenes[i];
      g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.fillStyle = L.bg; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.045)'; const o = t * 6 % 60; for (let x = -60 + o; x < W; x += 60) for (let y = 30; y < H; y += 60) g.fillRect(x, y, 3, 3);
      const s = { t: t - ts.start, dur: ts.end - ts.start, d, T: t, starts: ts.lines.map(l => l.start - ts.start), p: (n, dur = .5) => ts.lines[n] ? ease((t - ts.lines[n].start) / dur) : 0 };
      if (E.style) { styled(t, i, s, d); return cv.toDataURL('image/jpeg', .93); }
      const zoom = 1 + .015 * s.t / s.dur; K.at(W / 2, H / 2, zoom, 0, () => { g.translate(-W / 2, -H / 2); scene(d, s); });
      if (d.source) K.source(d.source);
      if (E.show_safe_area) { const b = K.safe; g.setLineDash([16, 12]); g.strokeStyle = '#FF00AA'; g.lineWidth = 4; g.strokeRect(b.x, b.y, b.w, b.h); g.setLineDash([]); }
      aiLabel(d); if (L.captions) caption(t);
      const wipe = clamp(s.t / .35); if (i && wipe < 1) { g.fillStyle = L.accent; g.fillRect(W * ease(wipe), 0, W, H); }
      g.fillStyle = L.accent; g.fillRect(0, H - 6, W * t / T.duration, 6);
      return cv.toDataURL('image/jpeg', .93);
    },
  };
})();
