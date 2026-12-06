/* Graphics Lab demo: mouse input and picking (Chapter 3).
   (1) Convert mouse positions to clip coordinates and place points with gl.bufferSubData into a preallocated buffer.
   (2) Color picking: draw every shape with a unique ID color into an offscreen framebuffer and read the clicked pixel. */
(function () {
  'use strict';
  const { m4, ui } = LabCore;

  const VS = `#version 300 es
in vec2 aPosition;
in vec4 aColor;
uniform mat4 uMVP;
uniform bool uUseAttribColor;
uniform vec4 uColor;
uniform float uPointSize;
out vec4 vColor;
void main() {
  gl_Position = uMVP * vec4(aPosition, 0.0, 1.0);
  gl_PointSize = uPointSize;
  vColor = uUseAttribColor ? aColor : uColor;
}`;
  const FS = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 fColor;
void main() { fColor = vColor; }`;

  const MAX_POINTS = 64;
  const COLORS = [['black', [0, 0, 0, 1]], ['red', [1, 0.25, 0.25, 1]], ['yellow', [1, 0.9, 0.2, 1]], ['green', [0.25, 0.9, 0.35, 1]], ['blue', [0.3, 0.5, 1, 1]], ['magenta', [1, 0.3, 0.9, 1]], ['cyan', [0.2, 0.95, 0.95, 1]], ['white', [1, 1, 1, 1]]];

  // shapes for picking: local triangles, position, depth (bigger z = closer), color
  function polygon(n, r, phase = 0) { const T = []; for (let i = 0; i < n; i++) { const a = phase + (2 * Math.PI * i) / n, b = phase + (2 * Math.PI * (i + 1)) / n; T.push(0, 0, r * Math.cos(a), r * Math.sin(a), r * Math.cos(b), r * Math.sin(b)); } return T; }
  function star(r1, r2) { const T = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (Math.PI * i) / 5, b = Math.PI / 2 + (Math.PI * (i + 1)) / 5; const ra = i % 2 ? r2 : r1, rb = i % 2 ? r1 : r2; T.push(0, 0, ra * Math.cos(a), ra * Math.sin(a), rb * Math.cos(b), rb * Math.sin(b)); } return T; }
  const SHAPES = [
    { name: 'Square', tri: polygon(4, 0.42, Math.PI / 4), pos: [-0.75, 0.3], z: 0.1, color: [0.94, 0.33, 0.33, 1] },
    { name: 'Triangle', tri: polygon(3, 0.45, Math.PI / 2), pos: [-0.25, 0.1], z: 0.3, color: [0.3, 0.8, 0.45, 1] },
    { name: 'Hexagon', tri: polygon(6, 0.38), pos: [0.35, 0.3], z: 0.2, color: [0.35, 0.55, 1, 1] },
    { name: 'Star', tri: star(0.45, 0.19), pos: [0.75, -0.25], z: 0.4, color: [0.98, 0.8, 0.25, 1] },
    { name: 'Disk', tri: polygon(40, 0.35), pos: [-0.35, -0.45], z: 0.0, color: [0.8, 0.4, 0.95, 1] },
  ];

  LabCore.register({
    id: 'input',
    title: 'Mouse input, bufferSubData and color picking',
    chapter: 3,
    topics: ['interaction', 'buffers', 'webgl'],
    supplemental: false,
    summary: 'Turn mouse positions into clip coordinates, add points to a preallocated buffer with bufferSubData, and pick shapes by reading back an offscreen ID buffer.',
    explain: String.raw`<h2>What you are seeing</h2>
<p><b>Placing points.</b> Every click is converted from window (mouse) coordinates to clip coordinates and written into a vertex buffer that was allocated once, at start-up, for 64 points. Each click writes 8 bytes of position (a <code>vec2</code>) at byte offset $8\cdot\text{index}$ and 16 bytes of color (a <code>vec4</code>) at $16\cdot\text{index}$ with <code>gl.bufferSubData</code>. No new buffer is created per click. When the buffer is full, the index wraps and old points are overwritten.</p>
<p><b>Color picking.</b> The scene is drawn a second time into an offscreen framebuffer object (FBO), with each shape filled by a unique ID instead of its real color: shape $k$ is drawn as $(k/255, 0, 0, 1)$. On a click, <code>gl.readPixels</code> reads that one pixel; its red byte is the shape ID ($0$ = background). Because the depth test is on in the ID pass too, you always pick the front-most shape.</p>
<h2>The math</h2>
<p>The mouse event gives <code>clientX, clientY</code> in CSS pixels relative to the page viewport, with $y$ pointing <b>down</b>. Subtract the canvas position and scale to the drawing buffer:
$$x_p = (\text{clientX} - \text{rect.left})\,\frac{\text{canvas.width}}{\text{rect.width}},\qquad y_p = (\text{clientY} - \text{rect.top})\,\frac{\text{canvas.height}}{\text{rect.height}}.$$
Then map to clip coordinates, flipping $y$:
$$x_{clip} = \frac{2x_p}{\text{canvas.width}} - 1,\qquad y_{clip} = \frac{2(\text{canvas.height} - y_p)}{\text{canvas.height}} - 1 = 1 - \frac{2y_p}{\text{canvas.height}}.$$
The textbook writes this with <code>event.clientX</code> directly, which is correct only when the canvas sits at the page's top-left corner and is not scaled by CSS.</p>
<p><code>gl.readPixels</code> uses the WebGL convention, origin at the <b>bottom-left</b>, so the row to read is $\text{canvas.height} - 1 - y_p$.</p>
<h2>Try this</h2>
<ul>
<li>Move the mouse to the corners: clip coordinates go to $(\pm1, \pm1)$, with $y = +1$ at the top even though <code>clientY</code> is smallest there.</li>
<li>Click more than 64 times: watch the byte offset wrap around to 0.</li>
<li>In picking mode, turn on “show the ID buffer” to see what the offscreen pass contains (brightened, since IDs 1-5 are nearly black). Click where shapes overlap.</li>
</ul>
<h2>Exam connection</h2>
<p>Common questions: write the mouse-to-clip conversion (and remember the $y$ flip); explain why a buffer is preallocated with <code>gl.bufferData(gl.ARRAY_BUFFER, 8*maxNumPoints, gl.STATIC_DRAW)</code> and filled with <code>bufferSubData</code>; compute the byte offset of point $i$ (sizeof(vec2) $= 8$ bytes); and describe picking with an offscreen color buffer and <code>readPixels</code>.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = LabCore.context(canvas);
      const prog = LabCore.program(gl, VS, FS);
      const locP = prog.attrib('aPosition'), locC = prog.attrib('aColor');

      // --- points: preallocated buffers, filled with bufferSubData
      const ptVao = gl.createVertexArray(); gl.bindVertexArray(ptVao);
      const vBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer); gl.bufferData(gl.ARRAY_BUFFER, 8 * MAX_POINTS, gl.STATIC_DRAW);
      gl.vertexAttribPointer(locP, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(locP);
      const cBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer); gl.bufferData(gl.ARRAY_BUFFER, 16 * MAX_POINTS, gl.STATIC_DRAW);
      gl.vertexAttribPointer(locC, 4, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(locC);

      // --- shapes: one buffer, each shape is a range
      const shVao = gl.createVertexArray(); gl.bindVertexArray(shVao);
      const all = []; SHAPES.forEach((s) => { s.first = all.length / 2; s.count = s.tri.length / 2; all.push(...s.tri); });
      const shBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, shBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(all), gl.STATIC_DRAW);
      gl.vertexAttribPointer(locP, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(locP);
      gl.bindVertexArray(null);

      // --- offscreen framebuffer for the ID pass: RGBA8 color texture + depth renderbuffer, same size as the canvas
      let fbo = null, fboTex = null, fboDepth = null, fboW = 0, fboH = 0;
      function ensureFbo() {
        if (fbo && fboW === canvas.width && fboH === canvas.height) return;
        if (fbo) { gl.deleteFramebuffer(fbo); gl.deleteTexture(fboTex); gl.deleteRenderbuffer(fboDepth); }
        fboW = canvas.width; fboH = canvas.height;
        fboTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, fboTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fboW, fboH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        fboDepth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, fboDepth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, fboW, fboH);
        fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fboDepth);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) console.warn('picking framebuffer incomplete');
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }

      const st = { mode: 'points', index: 0, count: 0, color: 1, strip: false, lastWrite: null, mouse: null, click: null, picked: 0, pickPx: null, showIds: false, spin: false, angle: 0 };

      function shapeMVP(s, aspect) {
        const P = aspect >= 1 ? m4.ortho(-aspect, aspect, -1, 1, -1, 1) : m4.ortho(-1, 1, -1 / aspect, 1 / aspect, -1, 1);
        const sx = aspect >= 1 ? s.pos[0] * aspect * 0.8 : s.pos[0];
        return m4.mul(P, m4.translate(sx, s.pos[1], s.z), m4.rotateZ(st.spin ? st.angle * (s.z + 0.5) : 0));
      }
      /** Draw the shapes; idPass = unique ID colors, amplify = brighten IDs for display. */
      function drawShapes(idPass, amplify) {
        const aspect = canvas.width / canvas.height;
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(shVao); gl.uniform1i(prog.uniform('uUseAttribColor'), 0);
        SHAPES.forEach((s, i) => {
          const id = i + 1;
          let c = s.color;
          if (idPass) c = [(amplify ? id * 50 : id) / 255, 0, 0, 1];
          else if (st.picked === id) c = [Math.min(1, c[0] * 0.5 + 0.5), Math.min(1, c[1] * 0.5 + 0.5), Math.min(1, c[2] * 0.5 + 0.5), 1];
          gl.uniformMatrix4fv(prog.uniform('uMVP'), false, shapeMVP(s, aspect));
          gl.uniform4fv(prog.uniform('uColor'), c);
          gl.drawArrays(gl.TRIANGLES, s.first, s.count);
          if (!idPass && st.picked === id) { // white outline around the picked shape (its outer edges)
            gl.uniform4fv(prog.uniform('uColor'), [1, 1, 1, 1]);
            for (let k = 0; k < s.count; k += 3) gl.drawArrays(gl.LINES, s.first + k + 1, 2);
          }
        });
        gl.disable(gl.DEPTH_TEST);
      }

      function draw() {
        LabCore.resize(canvas, gl);
        gl.useProgram(prog.program);
        gl.uniform1f(prog.uniform('uPointSize'), 10 * canvas.width / canvas.clientWidth);
        if (st.mode === 'points') {
          gl.clearColor(0.85, 0.87, 0.92, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.bindVertexArray(ptVao); gl.uniform1i(prog.uniform('uUseAttribColor'), 1); gl.uniformMatrix4fv(prog.uniform('uMVP'), false, m4.identity());
          // points are stored directly in clip coordinates, so the model-view-projection is the identity
          if (st.strip && st.count > 1 && st.count < MAX_POINTS) gl.drawArrays(gl.LINE_STRIP, 0, st.count);
          gl.drawArrays(gl.POINTS, 0, st.count);
        } else {
          gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          if (st.showIds) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); drawShapes(true, true); } else drawShapes(false);
        }
        writeInfo();
      }

      /** Render the ID pass offscreen and read the pixel under (xp, yp) (canvas pixels, y down). */
      function pick(xp, yp) {
        ensureFbo();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, fboW, fboH);
        gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(prog.program); drawShapes(true, false);
        const px = new Uint8Array(4); const ry = fboH - 1 - yp;
        gl.readPixels(xp, ry, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
        st.pickPx = { px: [...px], x: xp, y: ry }; st.picked = px[0];
      }

      function coords(e) {
        const r = canvas.getBoundingClientRect();
        const xp = (e.clientX - r.left) * canvas.width / r.width, yp = (e.clientY - r.top) * canvas.height / r.height;
        return { cx: e.clientX, cy: e.clientY, left: r.left, top: r.top, rw: r.width, rh: r.height, xp, yp, x: 2 * xp / canvas.width - 1, y: 2 * (canvas.height - yp) / canvas.height - 1 };
      }

      const f = (v, d = 1) => (+v).toFixed(d);
      function writeInfo() {
        let h = '';
        const m = st.mouse;
        if (m) {
          h += `<table class="in-tbl">
            <tr><th>Mouse event</th><td>clientX = ${f(m.cx)}, clientY = ${f(m.cy)} &nbsp; (CSS px, y down)</td></tr>
            <tr><th>Canvas rect</th><td>left = ${f(m.left)}, top = ${f(m.top)}, size ${f(m.rw, 0)}&times;${f(m.rh, 0)} CSS px; drawing buffer ${canvas.width}&times;${canvas.height}</td></tr>
            <tr><th>Canvas pixel</th><td>x<sub>p</sub> = (${f(m.cx)} − ${f(m.left)})&middot;${canvas.width}/${f(m.rw, 0)} = <b>${f(m.xp)}</b>, &nbsp; y<sub>p</sub> = (${f(m.cy)} − ${f(m.top)})&middot;${canvas.height}/${f(m.rh, 0)} = <b>${f(m.yp)}</b></td></tr>
            <tr><th>Clip coords</th><td>x = 2&middot;${f(m.xp)}/${canvas.width} − 1 = <b>${f(m.x, 3)}</b>, &nbsp; y = 2&middot;(${canvas.height} − ${f(m.yp)})/${canvas.height} − 1 = <b>${f(m.y, 3)}</b></td></tr>
          </table>`;
        } else h += '<div class="meta">Move the mouse over the canvas to see the coordinate conversion.</div>';
        if (st.mode === 'points') {
          const w = st.lastWrite;
          h += `<div style="margin-top:8px">Points in buffer: <b>${st.count}</b> / ${MAX_POINTS} (vBuffer = ${8 * MAX_POINTS} bytes, cBuffer = ${16 * MAX_POINTS} bytes). Next index: ${st.index}.</div>`;
          if (w) h += `<pre class="code" style="margin-top:6px;font-size:12.5px;overflow-x:auto">// click #${w.n}: index = ${w.i}
gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
gl.bufferSubData(gl.ARRAY_BUFFER, 8*${w.i},    // byte offset ${8 * w.i}
    flatten(vec2(${f(w.p[0], 3)}, ${f(w.p[1], 3)})));
gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
gl.bufferSubData(gl.ARRAY_BUFFER, 16*${w.i},   // byte offset ${16 * w.i}
    flatten(vec4(${w.c.map((x) => f(x, 2)).join(', ')})));</pre>`;
          else h += '<div class="meta">Click to add a point.</div>';
        } else {
          const p = st.pickPx;
          if (p) h += `<div style="margin-top:8px">gl.readPixels(${p.x}, ${p.y}, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) from the offscreen ID buffer &rarr; px = [${p.px.join(', ')}] &rarr; ID = ${p.px[0]} &rarr; <b>${p.px[0] ? SHAPES[p.px[0] - 1].name : 'background (nothing picked)'}</b><br><span class="meta">Row ${p.y} = canvas.height − 1 − y<sub>p</sub> because readPixels counts rows from the bottom.</span></div>`;
          else h += '<div class="meta" style="margin-top:8px">Click a shape to pick it.</div>';
          h += `<div class="meta" style="font-size:13px">IDs: ${SHAPES.map((s, i) => `${i + 1} = ${s.name}`).join(', ')}</div>`;
        }
        info.innerHTML = h;
      }

      // ---------------- events
      const onMove = (e) => { st.mouse = coords(e); writeInfo(); };
      const onDown = (e) => {
        const c = coords(e); st.mouse = c;
        if (st.mode === 'points') {
          const i = st.index, p = [c.x, c.y], col = COLORS[st.color][1];
          gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 8 * i, new Float32Array(p));
          gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 16 * i, new Float32Array(col));
          st.lastWrite = { i, p, c: col, n: (st.lastWrite ? st.lastWrite.n : 0) + 1 };
          st.index = (i + 1) % MAX_POINTS; st.count = Math.min(MAX_POINTS, st.count + 1);
        } else pick(Math.min(canvas.width - 1, Math.floor(c.xp)), Math.min(canvas.height - 1, Math.floor(c.yp)));
        draw();
      };
      canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerdown', onDown);
      canvas.style.cursor = 'crosshair';

      // ---------------- controls
      const styleEl = document.createElement('style');
      styleEl.textContent = '.in-tbl{border-collapse:collapse;font-size:13px}.in-tbl th,.in-tbl td{border:1px solid var(--border);padding:3px 7px;text-align:left;vertical-align:top}.in-tbl th{white-space:nowrap}';
      panel.appendChild(styleEl);
      ui.select(panel, 'Mode', [['points', 'Place points (bufferSubData)'], ['pick', 'Color picking (offscreen ID buffer)']], st.mode, (v) => { st.mode = v; showControls(); draw(); });
      const gPts = ui.html(panel, ''), gPick = ui.html(panel, '');
      [gPts, gPick].forEach((g) => { g.style.display = 'flex'; g.style.flexDirection = 'column'; g.style.gap = '10px'; });
      ui.select(gPts, 'Point color', COLORS.map(([n], i) => [String(i), n]), '1', (v) => { st.color = +v; });
      ui.checkbox(gPts, 'Connect with LINE_STRIP', false, (v) => { st.strip = v; draw(); });
      ui.button(gPts, 'Clear (reset index to 0)', () => { st.index = 0; st.count = 0; st.lastWrite = null; draw(); });
      ui.checkbox(gPick, 'Show the ID buffer (brightened ×50)', false, (v) => { st.showIds = v; draw(); });
      ui.checkbox(gPick, 'Rotate shapes', false, (v) => { st.spin = v; });
      function showControls() { gPts.style.display = st.mode === 'points' ? 'flex' : 'none'; gPick.style.display = st.mode === 'pick' ? 'flex' : 'none'; }
      showControls();

      let last = 0;
      const stop = LabCore.loop((t) => { const dt = t - last; last = t; if (st.mode === 'pick' && st.spin) { st.angle += dt * 40; draw(); } });
      const ro = new ResizeObserver(() => draw()); ro.observe(canvas);
      draw();
      return () => {
        stop(); ro.disconnect();
        canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerdown', onDown);
        [vBuffer, cBuffer, shBuf].forEach((b) => gl.deleteBuffer(b)); [ptVao, shVao].forEach((v) => gl.deleteVertexArray(v));
        if (fbo) { gl.deleteFramebuffer(fbo); gl.deleteTexture(fboTex); gl.deleteRenderbuffer(fboDepth); }
        gl.deleteProgram(prog.program);
      };
    },
  });
})();
