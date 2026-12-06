/* Graphics Lab demo: WebGL primitive types (Chapter 2).
   One vertex list, seven gl.drawArrays modes. A 2D overlay canvas labels each vertex with its index and
   shows the direction of every line segment and the winding (CCW / CW) of every triangle. */
(function () {
  'use strict';
  const { m4, ui } = LabCore;

  // `flat` uses the provoking (last) vertex of each primitive, so coloring by vertex index colors each primitive differently.
  const VS = `#version 300 es
in vec2 aPosition;
in vec3 aColor;
uniform mat4 uProjection;
uniform float uPointSize;
flat out vec3 vColor;
void main() {
  gl_Position = uProjection * vec4(aPosition, 0.0, 1.0);
  gl_PointSize = uPointSize;
  vColor = aColor;
}`;
  const FS = `#version 300 es
precision mediump float;
flat in vec3 vColor;
uniform float uAlpha;
out vec4 fColor;
void main() { fColor = vec4(vColor, uAlpha); }`;

  const MODES = ['POINTS', 'LINES', 'LINE_STRIP', 'LINE_LOOP', 'TRIANGLES', 'TRIANGLE_STRIP', 'TRIANGLE_FAN'];

  /** Distinct color per index (golden-ratio hue steps). */
  function color(i) {
    const h = (i * 0.618034 + 0.05) % 1, s = 0.65, l = 0.6;
    const f = (n) => { const k = (n + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return [f(0), f(8), f(4)];
  }

  /** Vertex layouts in a [-1,1]^2 world. */
  function layout(kind, n) {
    const V = [];
    for (let i = 0; i < n; i++) {
      if (kind === 'zigzag') {
        const cols = Math.max(1, Math.ceil(n / 2) - 1);
        V.push([-0.85 + 1.7 * Math.floor(i / 2) / cols, i % 2 ? -0.45 : 0.45]);
      } else if (kind === 'polygon') {
        const a = Math.PI / 2 + (2 * Math.PI * i) / n; V.push([0.8 * Math.cos(a), 0.8 * Math.sin(a)]);
      } else { // fan: vertex 0 at the bottom center, the rest on an arc (counter-clockwise)
        if (i === 0) V.push([0, -0.7]);
        else { const a = (-10 + (200 * (i - 1)) / Math.max(1, n - 2)) * Math.PI / 180; V.push([0.85 * Math.cos(a), -0.7 + 1.4 * Math.sin(a)]); }
      }
    }
    if (kind === 'zigzag' && n === 1) V[0] = [0, 0];
    return V;
  }

  /** The primitives GL assembles from n vertices: arrays of vertex indices, in the order GL uses them. */
  function assemble(mode, n) {
    const P = [];
    switch (mode) {
      case 'POINTS': for (let i = 0; i < n; i++) P.push([i]); break;
      case 'LINES': for (let i = 0; i + 1 < n; i += 2) P.push([i, i + 1]); break;
      case 'LINE_STRIP': for (let i = 0; i + 1 < n; i++) P.push([i, i + 1]); break;
      case 'LINE_LOOP': for (let i = 0; i + 1 < n; i++) P.push([i, i + 1]); if (n >= 2) P.push([n - 1, 0]); break;
      case 'TRIANGLES': for (let i = 0; i + 2 < n; i += 3) P.push([i, i + 1, i + 2]); break;
      // odd triangles are taken as (i+1, i, i+2) so every triangle in the strip has the same winding
      case 'TRIANGLE_STRIP': for (let i = 0; i + 2 < n; i++) P.push(i % 2 ? [i + 1, i, i + 2] : [i, i + 1, i + 2]); break;
      case 'TRIANGLE_FAN': for (let i = 1; i + 1 < n; i++) P.push([0, i, i + 1]); break;
    }
    return P;
  }
  const countFormula = { POINTS: 'n', LINES: '⌊n/2⌋', LINE_STRIP: 'n − 1', LINE_LOOP: 'n', TRIANGLES: '⌊n/3⌋', TRIANGLE_STRIP: 'n − 2', TRIANGLE_FAN: 'n − 2' };

  LabCore.register({
    id: 'primitives',
    title: 'Primitive types: points, lines, strips and fans',
    chapter: 2,
    topics: ['primitives', 'webgl'],
    supplemental: false,
    summary: 'Draw the same vertex list with all seven gl.drawArrays modes and see how many lines or triangles each produces, with vertex indices and winding order.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>The buffer holds the same $n$ vertices in every mode. Only the first argument of <code>gl.drawArrays(mode, 0, n)</code> changes. That argument tells primitive assembly how to group the vertex stream into points, line segments or triangles. Each vertex is labeled with its index. Each primitive is filled with the color of its <em>last</em> vertex (the provoking vertex, used by the GLSL <code>flat</code> qualifier), so every primitive gets its own color. Arrows show the direction of each line segment, and a circular arrow inside each triangle shows its winding: counter-clockwise (CCW) or clockwise (CW) as seen on screen.</p>
<h2>The math</h2>
<table><tr><th>Mode</th><th>Primitives from $n$ vertices</th><th>Triangle / segment $i$</th></tr>
<tr><td>POINTS</td><td>$n$</td><td>$v_i$</td></tr>
<tr><td>LINES</td><td>$\lfloor n/2\rfloor$</td><td>$(v_{2i}, v_{2i+1})$</td></tr>
<tr><td>LINE_STRIP</td><td>$n-1$</td><td>$(v_i, v_{i+1})$</td></tr>
<tr><td>LINE_LOOP</td><td>$n$</td><td>strip plus $(v_{n-1}, v_0)$</td></tr>
<tr><td>TRIANGLES</td><td>$\lfloor n/3\rfloor$</td><td>$(v_{3i}, v_{3i+1}, v_{3i+2})$</td></tr>
<tr><td>TRIANGLE_STRIP</td><td>$n-2$</td><td>even $i$: $(v_i, v_{i+1}, v_{i+2})$, odd $i$: $(v_{i+1}, v_i, v_{i+2})$</td></tr>
<tr><td>TRIANGLE_FAN</td><td>$n-2$</td><td>$(v_0, v_{i+1}, v_{i+2})$</td></tr></table>
<p>Winding comes from the sign of the signed area $A = \tfrac12\big[(x_1-x_0)(y_2-y_0) - (x_2-x_0)(y_1-y_0)\big]$: $A&gt;0$ is CCW, which WebGL treats as the front face by default (<code>gl.frontFace(gl.CCW)</code>). The strip swaps the first two vertices of every odd triangle so all its triangles keep the same winding.</p>
<h2>Try this</h2>
<ul>
<li>Pick the zigzag layout, set $n=8$ and compare TRIANGLES (2 triangles, 2 vertices wasted) with TRIANGLE_STRIP (6 triangles).</li>
<li>Switch to the fan layout and TRIANGLE_FAN: every triangle shares vertex 0.</li>
<li>Turn on back-face culling. In the strip every triangle survives or disappears together, because the order swap keeps the windings equal. Flip the layout direction and watch them all vanish.</li>
<li>Use LINE_LOOP with the polygon layout: it is LINE_STRIP plus one closing segment.</li>
</ul>
<h2>Exam connection</h2>
<p>Typical questions: “how many triangles does a strip of 10 vertices draw?” ($8$), “how many vertices does TRIANGLES need for 5 triangles?” ($15$), and “which mode draws a closed outline?” (LINE_LOOP). Remember that WebGL has no QUADS or POLYGON mode; polygons are drawn as triangles, which are always flat and convex.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = LabCore.context(canvas);
      const prog = LabCore.program(gl, VS, FS);
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const posBuf = gl.createBuffer(), colBuf = gl.createBuffer();
      const hook = (buf, name, size) => { const loc = prog.attrib(name); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(loc); };
      hook(posBuf, 'aPosition', 2); hook(colBuf, 'aColor', 3);

      // 2D overlay for labels and arrows, stacked exactly on top of the WebGL canvas
      const host = canvas.parentElement; const oldPos = host.style.position; host.style.position = 'relative';
      const over = document.createElement('canvas');
      over.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;';
      host.appendChild(over); const g = over.getContext('2d');

      const st = { mode: 'TRIANGLE_STRIP', n: 8, layout: 'zigzag', reverse: false, cull: false, labels: true, verts: [] };

      function proj(aspect) { const s = 1.05; return aspect >= 1 ? m4.ortho(-s * aspect, s * aspect, -s, s, -1, 1) : m4.ortho(-s, s, -s / aspect, s / aspect, -1, 1); }

      function draw() {
        const aspect = LabCore.resize(canvas, gl);
        let V = layout(st.layout, st.n); if (st.reverse) V = V.map(([x, y]) => [-x, y]); // mirror flips every winding
        st.verts = V;
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V.flat()), gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V.map((_, i) => color(i)).flat()), gl.DYNAMIC_DRAW);

        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog.program); gl.bindVertexArray(vao);
        const P = proj(aspect); gl.uniformMatrix4fv(prog.uniform('uProjection'), false, P);
        const dpr = canvas.width / canvas.clientWidth;
        gl.uniform1f(prog.uniform('uPointSize'), 12 * dpr);
        if (st.cull) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); } else gl.disable(gl.CULL_FACE);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        const isTri = st.mode.startsWith('TRIANGLE');
        gl.uniform1f(prog.uniform('uAlpha'), isTri ? 0.75 : 1);
        gl.drawArrays(gl[st.mode], 0, st.n);
        gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);

        // ---------------- overlay
        over.width = canvas.width; over.height = canvas.height; over.style.width = canvas.clientWidth + 'px'; over.style.height = canvas.clientHeight + 'px';
        const toPx = ([x, y]) => { const c = m4.apply(P, [x, y, 0, 1]); return [(c[0] + 1) / 2 * over.width, (1 - c[1]) / 2 * over.height]; };
        g.clearRect(0, 0, over.width, over.height);
        const prims = assemble(st.mode, st.n);
        const used = new Set(prims.flat());
        g.lineWidth = 2 * dpr;
        const rows = [];
        prims.forEach((pr, k) => {
          const c = color(pr[pr.length - 1]); const css = `rgb(${c.map((v) => Math.round(v * 255)).join(',')})`;
          if (pr.length === 2) {
            // segment: thicker stroke (WebGL lines are 1 px wide) and an arrowhead at the midpoint
            const a = toPx(V[pr[0]]), b = toPx(V[pr[1]]);
            g.strokeStyle = css; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.globalAlpha = 1;
            arrowHead(a, b, css);
            rows.push(`line ${k}: (${pr.join(', ')})`);
          } else if (pr.length === 3) {
            const [a, b, c2] = pr.map((i) => V[i]);
            const area = 0.5 * ((b[0] - a[0]) * (c2[1] - a[1]) - (c2[0] - a[0]) * (b[1] - a[1]));
            const ccw = area > 0; const culled = st.cull && !ccw;
            const pa = pr.map((i) => toPx(V[i]));
            g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2 * dpr; g.beginPath(); g.moveTo(...pa[0]); g.lineTo(...pa[1]); g.lineTo(...pa[2]); g.closePath(); g.stroke();
            windingArrow(pa, ccw, culled);
            rows.push(`tri ${k}: (${pr.join(', ')}) <span style="color:${ccw ? 'var(--good)' : 'var(--bad)'}">${ccw ? 'CCW' : 'CW'}</span>${culled ? ' culled' : ''}`);
          }
        });
        // vertex dots and index labels
        V.forEach((v, i) => {
          const [x, y] = toPx(v);
          g.fillStyle = used.has(i) || st.mode === 'POINTS' ? '#fff' : '#777';
          g.beginPath(); g.arc(x, y, 3 * dpr, 0, 2 * Math.PI); g.fill();
          if (st.labels) {
            g.font = `bold ${13 * dpr}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
            // push the label away from the layout's center so it does not cover the vertex
            const ctr = st.layout === 'zigzag' ? [v[0], 0] : st.layout === 'fan' ? [0, -0.3] : [0, 0];
            let ddx = v[0] - ctr[0], ddy = v[1] - ctr[1]; const dl = Math.hypot(ddx, ddy) || 1; ddx /= dl; ddy /= dl;
            const ox = 17 * ddx, oy = -17 * ddy;
            g.fillStyle = 'rgba(11,14,26,.8)'; g.fillRect(x + ox * dpr - 9 * dpr, y + oy * dpr - 9 * dpr, 18 * dpr, 18 * dpr);
            g.fillStyle = used.has(i) || st.mode === 'POINTS' ? '#fde047' : '#888'; g.fillText(String(i), x + ox * dpr, y + oy * dpr);
          }
        });

        const unused = st.n - used.size;
        const unit = st.mode === 'POINTS' ? 'points' : st.mode.startsWith('LINE') ? 'line segments' : 'triangles';
        info.innerHTML = `<div><b>gl.drawArrays(gl.${st.mode}, 0, ${st.n})</b> &rarr; <b>${prims.length}</b> ${unit} &nbsp; (formula ${countFormula[st.mode]} with n = ${st.n})${unused > 0 && st.mode !== 'POINTS' ? ` &nbsp; <span style="color:var(--warn)">${unused} vertex${unused > 1 ? 'es' : ''} left over (ignored)</span>` : ''}</div>
          <div style="font-family:monospace;font-size:12.5px;margin-top:6px;columns:3 160px">${rows.map((r) => `<div style="white-space:nowrap">${r}</div>`).join('') || (st.mode === 'POINTS' ? 'each vertex is one point' : 'not enough vertices for one primitive')}</div>`;

        function arrowHead(a, b, css) {
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 9 * dpr;
          g.fillStyle = css; g.beginPath(); g.moveTo(mx + s * Math.cos(ang), my + s * Math.sin(ang));
          g.lineTo(mx + s * Math.cos(ang + 2.5), my + s * Math.sin(ang + 2.5)); g.lineTo(mx + s * Math.cos(ang - 2.5), my + s * Math.sin(ang - 2.5)); g.fill();
        }
        function windingArrow(pa, ccw, culled) {
          // circular arrow at the centroid; on screen y points down, so CCW in math = anticlockwise as drawn
          const cx = (pa[0][0] + pa[1][0] + pa[2][0]) / 3, cy = (pa[0][1] + pa[1][1] + pa[2][1]) / 3;
          const r = Math.max(5 * dpr, Math.min(14 * dpr, inradius(pa) * 0.6));
          const col = culled ? '#888' : ccw ? '#4ade80' : '#f87171';
          g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2 * dpr;
          const a0 = 0.3, end = ccw ? a0 - 1.6 * Math.PI : a0 + 1.6 * Math.PI; // 288 degree arc
          g.beginPath(); g.arc(cx, cy, r, a0, end, ccw); g.stroke();
          const tang = end + (ccw ? -Math.PI / 2 : Math.PI / 2); // direction of travel at the end of the arc
          const ex = cx + r * Math.cos(end), ey = cy + r * Math.sin(end), s = 5 * dpr;
          g.beginPath(); g.moveTo(ex + s * Math.cos(tang), ey + s * Math.sin(tang)); g.lineTo(ex + s * Math.cos(tang + 2.3), ey + s * Math.sin(tang + 2.3)); g.lineTo(ex + s * Math.cos(tang - 2.3), ey + s * Math.sin(tang - 2.3)); g.fill();
        }
        function inradius(pa) {
          const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
          const a = d(pa[1], pa[2]), b = d(pa[0], pa[2]), c = d(pa[0], pa[1]), s = (a + b + c) / 2;
          const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c))); return s > 0 ? area / s : 0;
        }
      }

      ui.select(panel, 'Primitive mode', MODES.map((m) => [m, 'gl.' + m]), st.mode, (v) => { st.mode = v; draw(); });
      ui.slider(panel, { label: 'Vertex count n', min: 1, max: 14, value: st.n }, (v) => { st.n = v; draw(); });
      ui.select(panel, 'Vertex layout', [['zigzag', 'Zigzag (strip-friendly)'], ['polygon', 'Polygon (loop-friendly)'], ['fan', 'Fan (vertex 0 as hub)']], st.layout, (v) => { st.layout = v; draw(); });
      ui.checkbox(panel, 'Mirror layout (reverses winding)', false, (v) => { st.reverse = v; draw(); });
      ui.checkbox(panel, 'Cull back faces (CW triangles)', false, (v) => { st.cull = v; draw(); });
      ui.checkbox(panel, 'Show vertex indices', true, (v) => { st.labels = v; draw(); });
      ui.html(panel, '<div class="meta" style="font-size:13px">Green arrow = counter-clockwise (front face by default), red = clockwise. Gray vertices are not used by any primitive.</div>');

      const ro = new ResizeObserver(() => draw()); ro.observe(canvas);
      draw();
      return () => {
        ro.disconnect(); over.remove(); host.style.position = oldPos;
        gl.deleteBuffer(posBuf); gl.deleteBuffer(colBuf); gl.deleteVertexArray(vao); gl.deleteProgram(prog.program);
      };
    },
  });
})();
