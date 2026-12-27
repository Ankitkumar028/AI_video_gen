// node scripts/render.mjs episodes/<name>            -> out/<name>.mp4
// node scripts/render.mjs episodes/<name> --stills   -> build/stills/*.jpg (late in every scene), or --stills 3,12.5
// node scripts/render.mjs episodes/<name> --thumb   -> out/thumbnail.jpg (needs Studio.types.thumb in scenes.js)
// Drives the Chrome/Edge already on this computer; no npm packages.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process'; import { once } from 'node:events'; import { pathToFileURL, fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ep = path.resolve(process.argv[2]), name = path.basename(ep), read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const config = read(path.join(ROOT, 'studio.config.json')), episode = read(path.join(ep, 'episode.json')), timing = read(path.join(ep, 'build/timing.json'));
const pf = process.env['ProgramFiles'] || '', pf86 = process.env['ProgramFiles(x86)'] || '';
const exe = [process.env.CHROME_PATH, `${pf}/Google/Chrome/Application/chrome.exe`, `${pf86}/Google/Chrome/Application/chrome.exe`, `${pf86}/Microsoft/Edge/Application/msedge.exe`, '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
if (!exe) throw new Error('Chrome or Edge not found. Set CHROME_PATH.');
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-'));
const chrome = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let ws, code = 0;
try {
  const url = await new Promise((ok, no) => { let b = ''; chrome.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); chrome.on('exit', () => no(new Error('Chrome closed: ' + b))); });
  ws = new WebSocket(url); await once(ws, 'open');
  let id = 0; const wait = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
  const send = async (method, params = {}, sessionId) => { const n = ++id; const m = await new Promise(r => { wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params, sessionId })); }); if (m.error) throw new Error(m.error.message); return m.result; };
  const { targetId } = await send('Target.createTarget', { url: pathToFileURL(path.join(ROOT, 'engine/stage.html')).href });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const run = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  for (let i = 0; !(await run('typeof Studio === "object" && document.readyState === "complete"')); i++) { if (i > 100) throw new Error('stage did not load'); await new Promise(r => setTimeout(r, 100)); }
  const custom = path.join(ep, 'scenes.js'); if (fs.existsSync(custom)) await run(fs.readFileSync(custom, 'utf8') + '\n;0');
  await run(`Studio.load(${JSON.stringify({ config, episode, timing })})`);
  // clips and stills were cut into frames by scripts/clips.py; the one needed is handed to the page before each frame is drawn
  const jpg = f => `data:image/${/png$/i.test(f) ? 'png' : /webp$/i.test(f) ? 'webp' : 'jpeg'};base64,` + fs.readFileSync(f).toString('base64'); let shown = null;
  const frame = async t => {
    let n = timing.scenes.findIndex(s => t < s.end); if (n < 0) n = timing.scenes.length - 1; const s = timing.scenes[n], count = timing.clips?.[s.id];
    const f = count ? path.join(ep, 'build/clips', s.id, String(Math.max(0, Math.min(count - 1, Math.floor((t - s.start) * config.video.fps + 1e-6))) + 1).padStart(5, '0') + '.jpg') : null;
    if (f !== shown) { await run(`Studio.photo(${f ? JSON.stringify(jpg(f)) : 'null'})`); shown = f; }
    return Buffer.from((await run(`Studio.frame(${t})`)).split(',')[1], 'base64');
  };
  const i = process.argv.indexOf('--stills');
  if (process.argv.includes('--thumb')) {
    const out = path.join(ep, 'out'); fs.mkdirSync(out, { recursive: true });
    const art = ['png', 'jpg', 'webp'].map(e => path.join(ep, 'media/thumb_frame.' + e)).find(f => fs.existsSync(f)); if (art) await run(`Studio.photo(${JSON.stringify(jpg(art))})`); // thumb* types draw it with K.photo()
    for (const [n, t] of (await run('Object.keys(Studio.types).filter(k => /^thumb/.test(k))')).entries()) {
      const f = path.join(out, n ? `thumbnail_${String.fromCharCode(97 + n)}.jpg` : 'thumbnail.jpg');
      fs.writeFileSync(f, Buffer.from((await run(`Studio.thumb(${JSON.stringify(t)})`)).split(',')[1], 'base64')); console.log('thumbnail ->', f);
    }
  } else if (i > 0) {
    const dir = path.join(ep, 'build/stills'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const list = process.argv[i + 1] ? process.argv[i + 1].split(',').map(t => [`t_${t}`, +t]) : timing.scenes.map((s, n) => [`${String(n + 1).padStart(2, '0')}_${s.id}`, s.end - 0.7]);
    for (const [n, t] of list) fs.writeFileSync(path.join(dir, n + '.jpg'), await frame(t));
    console.log('stills ->', dir);
  } else {
    const missing = episode.scenes.filter(s => s.type === 'clip' && !timing.clips?.[s.id]).map(s => `${s.clip?.id} (${s.id})`);
    if (missing.length && !process.env.STUDIO_SECONDS) throw new Error(`No image or clip for ${missing.join(', ')}. Add them to media/ and run voice.py again.`);
    const out = path.join(ep, 'out'); fs.mkdirSync(out, { recursive: true }); const mp4 = path.join(out, name + (process.env.STUDIO_SECONDS ? '_test' : '') + '.mp4'), { fps, crf } = config.video;
    // "auto" uses the NVIDIA encoder when it really works on this computer, otherwise the CPU
    const want = config.video.encoder || 'auto', gpu = want !== 'cpu' && spawnSync(timing.ffmpeg, ['-loglevel', 'error', '-f', 'lavfi', '-i', 'color=black:s=1920x1080:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-']).status === 0;
    if (want === 'gpu' && !gpu) throw new Error('NVIDIA encoder not available. Set video.encoder to "auto" or "cpu".');
    const encoder = gpu ? ['-c:v', 'h264_nvenc', '-preset', 'p6', '-rc', 'vbr', '-cq', crf, '-b:v', '0'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', crf]; console.log('encoder:', gpu ? 'NVIDIA GPU' : 'CPU');
    const ff = spawn(timing.ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-i', path.join(ep, 'build/mix.wav'), ...encoder, '-vf', 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', mp4].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = once(ff, 'close'), N = Math.round(Math.min(timing.duration, +(process.env.STUDIO_SECONDS || Infinity)) * fps), t0 = Date.now();
    for (let f = 0; f < N; f++) { if (!ff.stdin.write(await frame(f / fps))) await once(ff.stdin, 'drain'); if (f % 600 === 0) console.log(`${f}/${N} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
    ff.stdin.end(); const [rc] = await closed; if (rc) throw new Error('ffmpeg failed: ' + rc); console.log('done', mp4);
  }
} catch (e) { console.error(e); code = 1; }
try { ws?.close(); } catch {} chrome.kill(); await new Promise(r => setTimeout(r, 800)); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
process.exit(code);
