/* Graphics Lab demo: color (Chapters 1-2).
   Additive RGB mixing is done with real additive blending (gl.blendFunc(ONE, ONE)) on black;
   subtractive CMY mixing with multiplicative blending (gl.blendFunc(DST_COLOR, ZERO)) on white;
   and per-vertex colors are interpolated across a triangle by the rasterizer. */
(function () {
  'use strict';
  const { m4, ui } = LabCore;

  // a circle drawn as a quad; the fragment shader keeps only the disk
  const CIRCLE_VS = `#version 300 es
in vec2 aCorner;
uniform vec2 uCenter;
uniform float uRadius;
uniform mat4 uProjection;
out vec2 vLocal;
void main() {
  vLocal = aCorner;
  gl_Position = uProjection * vec4(uCenter + uRadius * aCorner, 0.0, 1.0);
}`;
  const CIRCLE_FS = `#version 300 es
precision mediump float;
in vec2 vLocal;
uniform vec4 uColor;
uniform bool uMultiply;   // false: emit light (additive), true: emit a filter (multiplicative)
out vec4 fColor;
void main() {
  float r = length(vLocal);
  float cov = 1.0 - smoothstep(0.985, 1.0, r);   // antialiased disk edge
  if (cov <= 0.0) discard;
  fColor = uMultiply ? vec4(mix(vec3(1.0), uColor.rgb, cov), 1.0) : vec4(uColor.rgb * cov, 1.0);
}`;
  const TRI_VS = (q) => `#version 300 es
in vec2 aPosition;
in vec4 aColor;
uniform mat4 uProjection;
${q} out vec4 vColor;
void main() { vColor = aColor; gl_Position = uProjection * vec4(aPosition, 0.0, 1.0); }`;
  const TRI_FS = (q) => `#version 300 es
precision mediump float;
${q} in vec4 vColor;
out vec4 fColor;
void main() { fColor = vColor; }`;

  const TRI = [[-0.9, -0.75], [0.9, -0.75], [0, 0.85]];
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  const unhex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255);
  const v4 = (c) => `vec4(${c.map((x) => (+x).toFixed(2)).join(', ')})`;
  const swatch = (c) => `<span style="display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:middle;border:1px solid var(--border);background:rgb(${c.slice(0, 3).map((v) => Math.round(Math.min(1, v) * 255)).join(',')})"></span>`;

  LabCore.register({
    id: 'color',
    title: 'Color: additive RGB, subtractive CMY and vertex colors',
    chapter: 2,
    topics: ['intro', 'shaders', 'primitives'],
    supplemental: false,
    summary: 'Mix red, green and blue light, compare with cyan, magenta and yellow inks, and watch per-vertex colors interpolate across a triangle.',
    explain: String.raw`<h2>What you are seeing</h2>
<p><b>Additive (RGB):</b> three disks of light on a black screen. Where they overlap, the GPU adds their colors using blending with <code>gl.blendFunc(gl.ONE, gl.ONE)</code>. Red plus green gives yellow, all three at full strength give white. This is how a monitor makes color: each pixel emits red, green and blue light.</p>
<p><b>Subtractive (CMY):</b> three disks of ink on white paper. Each ink is a filter that absorbs one primary: cyan absorbs red, magenta absorbs green, yellow absorbs blue. Overlapping filters multiply, done here with <code>gl.blendFunc(gl.DST_COLOR, gl.ZERO)</code>. Cyan and magenta give blue, all three give (nearly) black. This is how printers work.</p>
<p><b>Vertex colors:</b> each vertex of a triangle carries a <code>vec4</code> color attribute. The vertex shader copies it to an <code>out vec4 vColor</code>; the rasterizer interpolates it, and the fragment shader receives the blended value. Hover the canvas to read the actual pixel with <code>gl.readPixels</code>.</p>
<h2>The math</h2>
<p>Additive: $C = C_1 + C_2 + C_3$ per channel (clamped to $[0,1]$). Subtractive conversion: $(C, M, Y) = (1,1,1) - (R, G, B)$. A filter with ink amounts $(c,m,y)$ transmits $(1-c,\ 1-m,\ 1-y)$, and stacked filters multiply component-wise.</p>
<p>Interpolation inside a triangle uses barycentric weights: $c(p) = \lambda_0 c_0 + \lambda_1 c_1 + \lambda_2 c_2$, $\lambda_0+\lambda_1+\lambda_2 = 1$. With the GLSL <code>flat</code> qualifier there is no interpolation: every fragment takes the color of the provoking (last) vertex.</p>
<p>Colors in GLSL are floats in $[0,1]$; the 8-bit framebuffer stores $\text{round}(255\,c)$. That is why the pixel read back shows values from 0 to 255.</p>
<h2>Try this</h2>
<ul>
<li>Additive: set blue to 0. The center becomes yellow $(1,1,0)$. Lower green to 0.5: the overlap turns orange.</li>
<li>Side by side: with all three at 1, the additive center is white and the subtractive center is black. Red light overlapping green light gives yellow, while cyan ink over magenta ink gives blue: complementary results.</li>
<li>Vertex colors: make all three vertices the same color: the triangle becomes flat. Hover the center: the interpolated value is close to the average of the three colors.</li>
</ul>
<h2>Exam connection</h2>
<p>Know that displays use the additive RGB model and printers the subtractive CMY(K) model, the conversion $C = 1 - R$ etc., that a color buffer stores $n$ bits per channel ($2^{3n}$ colors, so $2^{24}$ for 8 bits), and that varying (in/out) variables are interpolated by the rasterizer between the vertex and fragment shaders.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = LabCore.context(canvas);
      const circ = LabCore.program(gl, CIRCLE_VS, CIRCLE_FS);
      const triSmooth = LabCore.program(gl, TRI_VS('smooth'), TRI_FS('smooth'));
      const triFlat = LabCore.program(gl, TRI_VS('flat'), TRI_FS('flat'));
      // one VAO per program, so attribute locations never clash
      const circVao = gl.createVertexArray(); gl.bindVertexArray(circVao);
      const quadBuf = LabCore.attribute(gl, circ, 'aCorner', [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], 2);
      const triPos = new Float32Array(TRI.flat());
      const mkTriVao = (p) => {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const pb = LabCore.attribute(gl, p, 'aPosition', triPos, 2);
        const cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, 12 * 4, gl.DYNAMIC_DRAW);
        const loc = p.attrib('aColor'); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(loc);
        return { vao, pb, cb };
      };
      const tS = mkTriVao(triSmooth), tF = mkTriVao(triFlat);
      gl.bindVertexArray(null);

      const st = { mode: 'add', k: [1, 1, 1], vc: [[1, 0, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1]], flat: false, hover: null };
      const CENTERS = [90, 210, 330].map((a) => [0.36 * Math.cos(LabCore.rad(a)), 0.36 * Math.sin(LabCore.rad(a)) - 0.04]);

      const proj = (aspect, s = 1) => (aspect >= 1 ? m4.ortho(-s * aspect, s * aspect, -s, s, -1, 1) : m4.ortho(-s, s, -s / aspect, s / aspect, -1, 1));
      function addColors() { return [[st.k[0], 0, 0, 1], [0, st.k[1], 0, 1], [0, 0, st.k[2], 1]]; }
      function filterColors() { return [[1 - st.k[0], 1, 1, 1], [1, 1 - st.k[1], 1, 1], [1, 1, 1 - st.k[2], 1]]; }

      function drawCircles(multiply, x, w, h) {
        gl.viewport(x, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, 0, w, h);
        gl.clearColor(multiply ? 1 : 0, multiply ? 1 : 0, multiply ? 1 : 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
        gl.useProgram(circ.program); gl.bindVertexArray(circVao);
        gl.uniformMatrix4fv(circ.uniform('uProjection'), false, proj(w / h, 0.95));
        gl.uniform1f(circ.uniform('uRadius'), 0.5); gl.uniform1i(circ.uniform('uMultiply'), multiply ? 1 : 0);
        gl.enable(gl.BLEND);
        if (multiply) gl.blendFunc(gl.DST_COLOR, gl.ZERO); else gl.blendFunc(gl.ONE, gl.ONE);
        const cols = multiply ? filterColors() : addColors();
        CENTERS.forEach((c, i) => { gl.uniform2fv(circ.uniform('uCenter'), c); gl.uniform4fv(circ.uniform('uColor'), cols[i]); gl.drawArrays(gl.TRIANGLES, 0, 6); });
        gl.disable(gl.BLEND);
      }

      function draw() {
        LabCore.resize(canvas, gl);
        const W = canvas.width, H = canvas.height;
        if (st.mode === 'add') drawCircles(false, 0, W, H);
        else if (st.mode === 'sub') drawCircles(true, 0, W, H);
        else if (st.mode === 'both') { drawCircles(false, 0, Math.floor(W / 2), H); drawCircles(true, Math.floor(W / 2), W - Math.floor(W / 2), H); }
        else {
          gl.viewport(0, 0, W, H); gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
          const p = st.flat ? triFlat : triSmooth, t = st.flat ? tF : tS;
          gl.useProgram(p.program); gl.bindVertexArray(t.vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, t.cb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(st.vc.flat()));
          gl.uniformMatrix4fv(p.uniform('uProjection'), false, proj(W / H, 1));
          gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // keep framebuffer alpha at 1
          gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
        }
        writeInfo();
      }

      // read the pixel under the mouse (the context keeps its drawing buffer, so this works between frames)
      function readHover() {
        if (!st.hover) return null;
        const px = new Uint8Array(4);
        const x = Math.floor(st.hover.u * canvas.width), y = Math.floor(st.hover.v * canvas.height); // v already points up: GL origin is bottom-left
        gl.readPixels(Math.min(canvas.width - 1, x), Math.min(canvas.height - 1, Math.max(0, y)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        return { px, x, y };
      }

      function writeInfo() {
        let h = '';
        const k = st.k;
        if (st.mode === 'add' || st.mode === 'both') {
          const c = addColors(), sum = (a, b) => a.map((v, i) => (i === 3 ? 1 : Math.min(1, v + b[i])));
          h += `<div><b>Additive (light).</b> uColor for the three disks: ${c.map((x) => swatch(x) + ' ' + v4(x)).join(', ')}<br>
            R+G = ${swatch(sum(c[0], c[1]))} ${v4(sum(c[0], c[1]))}, G+B = ${swatch(sum(c[1], c[2]))} ${v4(sum(c[1], c[2]))}, R+B = ${swatch(sum(c[0], c[2]))} ${v4(sum(c[0], c[2]))}, R+G+B = ${swatch(sum(sum(c[0], c[1]), c[2]))} ${v4(sum(sum(c[0], c[1]), c[2]))}</div>`;
        }
        if (st.mode === 'sub' || st.mode === 'both') {
          const f = filterColors(), mul = (a, b) => a.map((v, i) => v * b[i]);
          h += `<div style="margin-top:6px"><b>Subtractive (ink).</b> Ink amounts (C, M, Y) = (${k.map((x) => x.toFixed(2)).join(', ')}); each ink transmits ${f.map((x) => swatch(x) + ' ' + v4(x)).join(', ')}<br>
            C·M = ${swatch(mul(f[0], f[1]))} ${v4(mul(f[0], f[1]))}, M·Y = ${swatch(mul(f[1], f[2]))} ${v4(mul(f[1], f[2]))}, C·Y = ${swatch(mul(f[0], f[2]))} ${v4(mul(f[0], f[2]))}, C·M·Y = ${swatch(mul(mul(f[0], f[1]), f[2]))} ${v4(mul(mul(f[0], f[1]), f[2]))}</div>`;
        }
        if (st.mode === 'tri') {
          h += `<div><b>Vertex attribute aColor</b> (what the vertex shader receives): ${st.vc.map((c, i) => `v${i}: ${swatch(c)} ${v4(c)}`).join(' &nbsp; ')}</div>`;
          if (st.hover) {
            // barycentric coordinates of the mouse in world space (inverse of the ortho projection)
            const W = canvas.width, H = canvas.height, inv = m4.inverse(proj(W / H, 1));
            const p = m4.apply(inv, [st.hover.u * 2 - 1, st.hover.v * 2 - 1, 0, 1]);
            const e = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
            const A = e(TRI[0], TRI[1], TRI[2]); const l = [e(TRI[1], TRI[2], p) / A, e(TRI[2], TRI[0], p) / A, e(TRI[0], TRI[1], p) / A];
            if (l.every((x) => x >= 0)) {
              const c = st.flat ? st.vc[2] : [0, 1, 2, 3].map((i) => l[0] * st.vc[0][i] + l[1] * st.vc[1][i] + l[2] * st.vc[2][i]);
              h += `<div style="margin-top:6px">At the mouse: &lambda; = (${l.map((x) => x.toFixed(3)).join(', ')}) &rarr; fragment shader receives vColor = ${swatch(c)} <b>${v4(c)}</b>${st.flat ? ' (flat: provoking vertex v2)' : ''}</div>`;
            } else h += '<div class="meta" style="margin-top:6px">Mouse is outside the triangle (no fragment there).</div>';
          }
        }
        const r = readHover();
        if (r) {
          const f = [...r.px].map((b) => b / 255);
          h += `<div style="margin-top:6px;font-family:ui-monospace,monospace;font-size:12.5px">gl.readPixels(${r.x}, ${r.y}) = [${[...r.px].join(', ')}] &rarr; ${swatch(f)} RGB (${f.slice(0, 3).map((x) => x.toFixed(3)).join(', ')}) &nbsp; CMY = 1 − RGB = (${f.slice(0, 3).map((x) => (1 - x).toFixed(3)).join(', ')})</div>`;
        } else h += '<div class="meta" style="margin-top:6px">Hover the canvas to read back the pixel color.</div>';
        info.innerHTML = h;
      }

      // ---------------- controls
      ui.select(panel, 'View', [['add', 'Additive RGB (light on black)'], ['sub', 'Subtractive CMY (ink on white)'], ['both', 'Side by side'], ['tri', 'Per-vertex color triangle']], st.mode, (v) => { st.mode = v; showControls(); draw(); });
      const gMix = ui.html(panel, ''), gTri = ui.html(panel, '');
      [gMix, gTri].forEach((g) => { g.style.display = 'flex'; g.style.flexDirection = 'column'; g.style.gap = '10px'; });
      const sliders = [0, 1, 2].map((i) => ui.slider(gMix, { label: '', min: 0, max: 1, step: 0.01, value: 1 }, (v) => { st.k[i] = v; draw(); }));
      const names = { add: ['Red light R', 'Green light G', 'Blue light B'], sub: ['Cyan ink C', 'Magenta ink M', 'Yellow ink Y'], both: ['R light / C ink', 'G light / M ink', 'B light / Y ink'] };
      ui.button(gMix, 'All to 1', () => sliders.forEach((s) => s.set(1)));

      const pick = ui.html(gTri, `<div style="font-size:14px;margin-bottom:4px">Vertex colors (alpha = 1)</div>
        <div class="row" style="gap:12px">${[0, 1, 2].map((i) => `<label style="display:flex;gap:6px;align-items:center">v${i} <input type="color" data-i="${i}" value="${hex(st.vc[i])}"></label>`).join('')}</div>`);
      pick.querySelectorAll('input[type=color]').forEach((inp) => inp.addEventListener('input', () => { st.vc[+inp.dataset.i] = [...unhex(inp.value), 1]; draw(); }));
      ui.slider(gTri, { label: 'Alpha of v2', min: 0, max: 1, step: 0.01, value: 1 }, (v) => { st.vc[2][3] = v; draw(); });
      ui.checkbox(gTri, 'flat qualifier (no interpolation)', false, (v) => { st.flat = v; draw(); });
      function showControls() {
        gMix.style.display = st.mode === 'tri' ? 'none' : 'flex'; gTri.style.display = st.mode === 'tri' ? 'flex' : 'none';
        if (names[st.mode]) sliders.forEach((s, i) => (s.el.querySelector('span').textContent = names[st.mode][i]));
      }
      showControls();

      const onMove = (e) => { const r = canvas.getBoundingClientRect(); st.hover = { u: (e.clientX - r.left) / r.width, v: 1 - (e.clientY - r.top) / r.height }; writeInfo(); };
      const onLeave = () => { st.hover = null; writeInfo(); };
      canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerleave', onLeave);
      const ro = new ResizeObserver(() => draw()); ro.observe(canvas);
      draw();
      return () => {
        ro.disconnect(); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave);
        [quadBuf, tS.pb, tS.cb, tF.pb, tF.cb].forEach((b) => gl.deleteBuffer(b));
        [circVao, tS.vao, tF.vao].forEach((v) => gl.deleteVertexArray(v));
        [circ, triSmooth, triFlat].forEach((p) => gl.deleteProgram(p.program));
      };
    },
  });
})();
