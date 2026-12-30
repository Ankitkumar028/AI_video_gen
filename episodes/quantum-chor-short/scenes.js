// Labels made only for the cartoon Short. The picture, voices and sound are the Gemini take; these carry the facts.
(() => {
  const T = Studio.types, { g, ease, clamp } = Studio.K;
  // scene "labels": [first line, small text, big text, colour, source]; a label stays until the next one
  T.stall = (K, s) => { const L = K.L, LABELS = s.d.labels; K.photo(0, 1);
    const top = g.createLinearGradient(0, 0, 0, 620); top.addColorStop(0, 'rgba(0,0,0,.72)'); top.addColorStop(.7, 'rgba(0,0,0,.45)'); top.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = top; g.fillRect(0, 0, 1080, 620);
    const at = i => i ? s.starts[i] - .1 : -1; let n = 0; LABELS.forEach((l, i) => { if (s.t >= at(l[0])) n = i; });
    const [i, small, big, color, src] = LABELS[n], q = ease((s.t - at(i)) / .25);
    K.alpha(q, () => { K.text(small, 480, 255, { size: 58, align: 'center', max: 820, maxLines: 1 });
      K.at(480, 378, 1.18 - .18 * q, 0, () => { g.save(); g.shadowColor = '#000'; g.shadowBlur = 24; K.text(big, 0, 0, { size: 108, align: 'center', color: L[color], weight: 800, max: 820, maxLines: 1 }); g.restore(); }); });
    if (src) K.text('Source: ' + src, 480, 180, { size: 32, align: 'center', color: '#D5DAE6', weight: 400, max: 800, maxLines: 1 });
    if (s.d.fade) { g.fillStyle = `rgba(0,0,0,${clamp((s.t - s.dur + s.d.fade) / s.d.fade)})`; g.fillRect(0, 0, 1080, 1920); } };
})();
