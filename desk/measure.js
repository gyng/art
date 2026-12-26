// ?measure shows on the page what the scene costs on this computer. It only reads and counts, and it sends nothing. Without ?measure it does nothing
if (new URLSearchParams(location.search).has('measure')) {
  const G = WebGL2RenderingContext.prototype, wrap = (n, f) => { const o = G[n]; G[n] = function (...a) { return f.call(this, o, a); }; };
  let own = false; const links = [], slow = [], tasks = [], kinds = {}; let gl = null, time = null, inFrame = false, draws = 0, shown = [], cost = [], js = [], first = 0, done = 0;
  // the order in which the scene links its programs gives their names (info.programs)
  wrap('linkProgram', function (o, [p]) { gl = this; const e = { p, at: performance.now(), ms: null }; links.push(e); return o.call(this, p); });
  // The time of each pass. From five seconds after the first picture, each eleventh picture has a timer around every draw instead of one around the whole. At rest and with a moving pointer apart, until there are 40 of each
  // Some chips stop and start again for each timer. Then the parts add up to far more than the whole and even their order is wrong, as on Apple chips. So the sum of each such picture is compared with the whole pictures just before and after it, since a chip changes its clock from second to second. When the middle one of these ratios is over 1.6 or under 0.6, the parts do not count
  const PART = 40, passes = { rest: { n: 0, by: new Map(), whole: [], sums: [] }, moving: { n: 0, by: new Map(), whole: [], sums: [] } }, asked = []; let program = null, part = null, picture = 0, one = null, pointer = -1e9, turn = 0, lost = false;
  addEventListener('pointermove', () => { pointer = performance.now(); }, { passive: true, capture: true });
  wrap('useProgram', function (o, [p]) { program = p; return o.call(this, p); });
  const read = () => {
    while (asked.length && gl.getQueryParameter(asked[0].q, gl.QUERY_RESULT_AVAILABLE)) {
      const { q, p, to, one } = asked.shift(), m = to.by.get(p) ?? { ms: 0, draws: 0 }, ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; m.ms += ms; one.ms += ms; m.draws++; to.by.set(p, m); gl.deleteQuery(q);
    }
    if (gl.getParameter(0x8FBB)) lost = true; // GPU_DISJOINT: the clock of the chip changed, so some times may be wrong
  };
  // a call that holds the page for longer than 8 ms: the driver did something at once that should have waited
  for (const n of ['getProgramParameter', 'getShaderInfoLog', 'getUniformLocation', 'readPixels', 'getBufferSubData', 'clientWaitSync', 'texSubImage2D', 'texImage2D', 'drawArrays', 'drawArraysInstanced', 'drawElements'])
    wrap(n, function (o, a) {
      const q = part && n.startsWith('draw') ? this.createQuery() : null; if (q) { mine = true; this.beginQuery(time, q); mine = false; }
      const t = performance.now(), r = o.apply(this, a), d = performance.now() - t; if (q) { this.endQuery(time); asked.push({ q, p: program, to: part, one }); }
      if (n === 'getProgramParameter' && a[1] === 0x91B1 && r) { const e = links.find(e => e.p === a[0]); if (e && e.ms === null) { e.ms = performance.now() - e.at; done = performance.now(); } }
      if (d > 8) { const e = links.find(e => e.p === a[0]); slow.push([n, e ? links.indexOf(e) : '', Math.round(t), Math.round(d)]); }
      if (inFrame && n.startsWith('draw')) draws++;
      return r;
    });
  // only one timer can run at a time. When the scene starts one itself, its answers are used
  wrap('beginQuery', function (o, a) { if (!mine) { if (open) { this.endQuery(a[0]); this.deleteQuery(open); open = null; } own = true; theirs.add(a[1]); } return o.apply(this, a); });
  wrap('getQueryParameter', function (o, a) { const r = o.apply(this, a); if (theirs.has(a[0]) && a[1] === this.QUERY_RESULT) { cost.push(r / 1e6); theirs.delete(a[0]); } return r; });
  let mine = false, open = null; const theirs = new Set();
  const ask = window.requestAnimationFrame.bind(window), waiting = [];
  window.requestAnimationFrame = f => ask(t => {
    if (!gl || gl.isContextLost()) return f(t);
    time ??= gl.getExtension('EXT_disjoint_timer_query_webgl2')?.TIME_ELAPSED_EXT ?? 0;
    if (asked.length) read(); const kind = performance.now() - pointer < 150 ? passes.moving : passes.rest;
    part = time && !own && first && performance.now() - first > 5000 && kind.n < PART && asked.length < 200 && ++turn % 11 === 0 ? kind : null;
    if (part) one = { at: picture, ms: 0 };
    open = !part && time && !own && waiting.length < 30 ? gl.createQuery() : null; if (open) { mine = true; gl.beginQuery(time, open); mine = false; }
    inFrame = true; draws = 0; const timed = !!part, a = performance.now(); f(t); const d = performance.now() - a; inFrame = false; if (part && draws) { part.n++; part.sums.push(one); } part = null; if (draws) picture++; const q = open; open = null; if (q) gl.endQuery(time);
    if (draws) { first ||= performance.now(); shown.push(t); if (!timed) js.push(d); if (q) { q.to = kind; q.at = picture - 1; waiting.push(q); } } else if (q) gl.deleteQuery(q);
    while (waiting.length && gl.getQueryParameter(waiting[0], gl.QUERY_RESULT_AVAILABLE)) { const w = waiting.shift(), ms = gl.getQueryParameter(w, gl.QUERY_RESULT) / 1e6; cost.push(ms); if (first && performance.now() - first > 5000) { w.to.whole.push({ at: w.at, ms }); if (w.to.whole.length > 1200) w.to.whole.shift(); } gl.deleteQuery(w); }
    for (const l of [shown, js, cost]) while (l.length > 90) l.shift();
  });
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) tasks.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch {}
  const mid = (l, k = .5) => l.length ? [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * k))] : null, n1 = v => v === null ? 'not measured' : v.toFixed(1) + ' ms';
  const report = hlsl => {
    const d = window.desk, i = d?.info ?? {}, names = i.programs ?? [], x = gl?.getExtension('WEBGL_debug_renderer_info'), c = document.querySelector('canvas'), gaps = shown.slice(1).map((t, k) => t - shown[k]);
    const text = gl?.getExtension('WEBGL_debug_shaders');
    return { version: window.piece && document.title, renderer: x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl?.getParameter(gl.RENDERER) ?? null, phase: i.phase, error: i.error, level: i.level,
      window: `${innerWidth} x ${innerHeight}, scale ${devicePixelRatio}`, canvas: c && `${c.width} x ${c.height}`, picture: i.w && `${i.w} x ${i.h}`,
      compileMs: done ? Math.round(done - links[0].at) : null, firstPictureMs: Math.round(first), gpuMs: mid(cost), gpuMs95: mid(cost, .95), scriptMs: mid(js), betweenPicturesMs: mid(gaps),
      passes: Object.fromEntries(Object.entries(passes).map(([k, { n, by, whole, sums }]) => {
        const parts = [...by].map(([p, m]) => ({ name: names[links.findIndex(e => e.p === p)] ?? '?', ms: +(m.ms / Math.max(1, n)).toFixed(3), draws: +(m.draws / Math.max(1, n)).toFixed(1) })).sort((a, b) => b.ms - a.ms), sumMs = +parts.reduce((a, p) => a + p.ms, 0).toFixed(2), wholeMs = mid(whole.map(w => w.ms)), ratios = sums.map(o => { const near = whole.filter(w => Math.abs(w.at - o.at) < 5).map(w => w.ms); return near.length > 3 && o.ms ? o.ms * near.length / near.reduce((a, b) => a + b, 0) : null; }).filter(Boolean), ratio = mid(ratios);
        return [k, { pictures: n, wholeMs, sumMs, ratio: ratio && +ratio.toFixed(2), compared: ratios.length, usable: n >= PART && ratios.length > PART / 2 && ratio > .6 && ratio < 1.6, parts }]; })), passesClockChanged: lost,
      longTasks: tasks, slowCalls: slow, parallelCompile: !!gl?.getExtension('KHR_parallel_shader_compile'),
      programs: links.map((e, k) => ({ name: names[k] ?? k, readyAfterMs: e.ms === null ? null : Math.round(e.ms), ...hlsl && text && gl.isProgram(e.p) && { translated: gl.getAttachedShaders(e.p).map(s => text.getTranslatedShaderSource(s)) } })) };
  };
  window.measure = report; // for the console: measure() and, with the shaders as the driver gets them, measure(true)
  addEventListener('DOMContentLoaded', () => {
    const box = document.createElement('div'), pre = document.createElement('pre'), b = document.createElement('button'), h = document.createElement('button');
    box.dataset.quiet = ''; box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9;padding:10px 12px;background:#000d;color:#fff;font:13px/18px ui-monospace,Consolas,monospace;border-radius:6px'; pre.style.cssText = 'margin:0 0 8px;font:inherit;white-space:pre-wrap;max-width:560px';
    b.textContent = 'Copy the report'; b.onclick = async () => { const t = JSON.stringify(report(), null, 1); try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { console.log(t); b.textContent = 'See the console'; } };
    h.textContent = 'Save with shaders'; h.style.marginLeft = '8px'; h.onclick = () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(report(true), null, 1)], { type: 'application/json' })); a.href = u; a.download = 'desk-measure.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); };
    box.append(pre, b, h); document.body.append(box);
    setInterval(() => { const r = report(), worst = tasks.reduce((a, t) => Math.max(a, t[1]), 0), g = r.betweenPicturesMs;
      pre.textContent = [`Graphics     ${r.renderer ?? 'none yet'}`, `State        ${r.phase}${r.error ? ' (' + r.error + ')' : ''}, level ${r.level} (pictures when the view turns: 0 as chosen, 1: 60, 2: 30; 3: still)`, `Window       ${r.window}`, `Canvas       ${r.canvas}, drawn at ${r.picture ?? '-'}`, `Compile      ${r.compileMs === null ? 'the browser does not tell' : r.compileMs + ' ms'} for ${links.length} programs`, `First moving picture after ${r.firstPictureMs} ms`,
        `Graphics time of a picture  ${n1(r.gpuMs)}, slow ones ${n1(r.gpuMs95)}`, `Script time of a picture    ${n1(r.scriptMs)}`, `Pictures in a second        ${g ? (1000 / g).toFixed(0) : '-'}`, ...['rest', 'moving'].map(k => { const p = r.passes[k]; return `Passes, ${k === 'rest' ? 'at rest     ' : 'mouse moving'}  ${!time ? 'the browser does not tell' : p.pictures < PART ? `${p.pictures} of ${PART} pictures${k === 'moving' ? ', move the mouse' : ''}` : !p.usable ? `not usable on this chip: the parts add up to ${p.ratio ?? '?'} times the whole` : p.parts.slice(0, 6).map(x => `${x.name} ${x.ms.toFixed(2)}`).join(', ')}`; }), `The page was held ${tasks.length} times, longest ${worst} ms; ${slow.length} slow graphics calls`].join('\n'); }, 500);
  });
}
