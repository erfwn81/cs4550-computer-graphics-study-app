/* Graphics Lab demo: Sierpinski gasket (Chapter 2).
   Three ways to draw the same fractal: the random-point (chaos game) algorithm, recursive triangle subdivision,
   and the 3D tetrahedron version where hidden-surface removal (depth test) matters. */
(function () {
  'use strict';
  const { m4, ui } = LabCore;

  const VS = `#version 300 es
in vec3 aPosition;
in vec3 aColor;
uniform mat4 uMVP;
uniform float uPointSize;
out vec3 vColor;
void main() {
  gl_Position = uMVP * vec4(aPosition, 1.0);
  gl_PointSize = uPointSize;
  vColor = aColor;
}`;
  const FS = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 fColor;
void main() { fColor = vec4(vColor, 1.0); }`;

  // 2D triangle corners (same as the textbook's starting triangle)
  const TRI = [[-1, -1], [0, 1], [1, -1]];
  const MAX_POINTS = 100000;

  /** Random-point algorithm: p_{k+1} = (p_k + v_j) / 2 with v_j a random corner. Colors show which corner was picked. */
  function chaosPoints() {
    const pos = new Float32Array(MAX_POINTS * 3), col = new Float32Array(MAX_POINTS * 3);
    const cc = [[1, 0.35, 0.35], [0.4, 1, 0.45], [0.45, 0.6, 1]];
    let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    // start at an arbitrary point inside the triangle (a convex combination of the corners)
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    let p = [TRI[0][0] + a * (TRI[1][0] - TRI[0][0]) + b * (TRI[2][0] - TRI[0][0]), TRI[0][1] + a * (TRI[1][1] - TRI[0][1]) + b * (TRI[2][1] - TRI[0][1])];
    for (let i = 0; i < MAX_POINTS; i++) {
      const j = Math.floor(rnd() * 3);
      p = [(p[0] + TRI[j][0]) / 2, (p[1] + TRI[j][1]) / 2];
      pos.set([p[0], p[1], 0], i * 3); col.set(cc[j], i * 3);
    }
    return { pos, col };
  }

  /** Recursive subdivision: keep the three corner triangles, drop the middle one. 3^k triangles at depth k. */
  function subdivide2D(depth) {
    const P = [], C = [];
    const mix = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    const tri = (a, b, c) => {
      for (const v of [a, b, c]) { P.push(v[0], v[1], 0); C.push(0.55 + 0.45 * v[0], 0.5 + 0.4 * v[1], 0.95 - 0.3 * v[0]); }
    };
    const divide = (a, b, c, k) => {
      if (k === 0) { tri(a, b, c); return; }
      const ab = mix(a, b), ac = mix(a, c), bc = mix(b, c);
      divide(a, ab, ac, k - 1); divide(c, ac, bc, k - 1); divide(b, bc, ab, k - 1);
    };
    divide(TRI[0], TRI[1], TRI[2], depth);
    return { pos: new Float32Array(P), col: new Float32Array(C) };
  }

  /** 3D version: subdivide a tetrahedron into 4 smaller ones; each face of each tetra gets one of four colors. */
  function subdivide3D(depth) {
    const P = [], C = [];
    const FACE = [[0.95, 0.3, 0.3], [0.3, 0.85, 0.4], [0.35, 0.5, 1], [0.95, 0.85, 0.3]];
    const V = [[0, 0, -1], [0, 0.9428, 0.3333], [-0.8165, -0.4714, 0.3333], [0.8165, -0.4714, 0.3333]];
    const mix = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2];
    const tri = (a, b, c, ci) => { for (const v of [a, b, c]) { P.push(...v); C.push(...FACE[ci]); } };
    const tetra = (a, b, c, d) => { tri(a, c, b, 0); tri(a, c, d, 1); tri(a, b, d, 2); tri(b, c, d, 3); };
    const divide = (a, b, c, d, k) => {
      if (k === 0) { tetra(a, b, c, d); return; }
      const ab = mix(a, b), ac = mix(a, c), ad = mix(a, d), bc = mix(b, c), bd = mix(b, d), cd = mix(c, d);
      divide(a, ab, ac, ad, k - 1); divide(ab, b, bc, bd, k - 1); divide(ac, bc, c, cd, k - 1); divide(ad, bd, cd, d, k - 1);
    };
    divide(V[0], V[1], V[2], V[3], depth);
    return { pos: new Float32Array(P), col: new Float32Array(C) };
  }

  LabCore.register({
    id: 'gasket',
    title: 'Sierpinski gasket: random points, subdivision and 3D',
    chapter: 2,
    topics: ['primitives', 'webgl', 'hsr'],
    supplemental: false,
    summary: 'The textbook\'s first WebGL program three ways: the random-point algorithm, recursive subdivision, and a 3D tetrahedron with a depth-test switch.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>The Sierpinski gasket is the running example of Chapter 2. It is a triangle with its middle quarter removed, then the middle quarter of each remaining triangle removed, and so on forever. The demo builds it three ways:</p>
<ul>
<li><b>Random points.</b> Start at any point inside the triangle. Repeatedly pick one of the three corners at random and move halfway toward it. Plot every point. The points never land in the removed holes, so the fractal appears by itself. Point colors show which corner was chosen on the last step.</li>
<li><b>Recursive subdivision.</b> Split a triangle at the midpoints of its edges into four, keep the three corner triangles, throw away the middle one, and recurse. At depth $k$ the program draws $3^k$ filled triangles with <code>gl.TRIANGLES</code>.</li>
<li><b>3D tetrahedron.</b> The same idea in 3D: split a tetrahedron into four smaller ones at its edge midpoints. Each face is drawn in one of four colors. With the depth test off, faces are painted in the order they sit in the buffer, so faces at the back can cover faces at the front.</li>
</ul>
<h2>The math</h2>
<p>Random-point rule: $p_{k+1} = \tfrac12\,(p_k + v_j)$, where $v_j$ is a random corner. Every point produced is a convex combination of the corners, so it stays inside the triangle.</p>
<p>Midpoints: $m_{ab} = \tfrac12(a+b)$. Subdivision counts: $3^k$ triangles ($3^{k+1}$ vertices) in 2D, $4^k$ tetrahedra ($4\cdot 4^k$ triangles) in 3D. At depth 7 that is $2187$ triangles in 2D.</p>
<p>The area that remains after $k$ steps is $(3/4)^k$ of the original, which goes to $0$: the gasket has zero area but is still a connected set.</p>
<h2>Try this</h2>
<ul>
<li>Random points: turn on progressive drawing and watch the first few hundred points. Raise the count to 100 000: the picture converges to the same shape you get from subdivision.</li>
<li>Subdivision: step the depth from 0 to 7 and check the triangle count against $3^k$.</li>
<li>3D: turn the depth test off and drag to rotate. The colors flip wrongly because later triangles simply overwrite earlier ones. Turn it back on: the z-buffer keeps the closest fragment.</li>
</ul>
<h2>Exam connection</h2>
<p>Expect questions on the counts ($3^k$ triangles, $3^{k+1}$ vertices), on why the random-point program draws with <code>gl.POINTS</code> while subdivision uses <code>gl.TRIANGLES</code>, and on the two lines needed for hidden-surface removal: <code>gl.enable(gl.DEPTH_TEST)</code> and clearing with <code>gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)</code>.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = LabCore.context(canvas);
      const prog = LabCore.program(gl, VS, FS);
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const posBuf = gl.createBuffer(), colBuf = gl.createBuffer();
      const hook = (buf, name) => { const loc = prog.attrib(name); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(loc); };
      hook(posBuf, 'aPosition'); hook(colBuf, 'aColor');
      const upload = (d) => { gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, d.pos, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferData(gl.ARRAY_BUFFER, d.col, gl.STATIC_DRAW); return d.pos.length / 3; };

      const chaos = chaosPoints();
      const st = { mode: 'random', points: 5000, progressive: false, shown: 5000, depth2: 4, depth3: 3, depthTest: true, spin: true, angle: 0, vertexCount: 0 };
      const cam = LabCore.orbit(canvas, { yaw: 30, pitch: 20, dist: 3.2 }, () => draw());

      function rebuild() {
        if (st.mode === 'random') st.vertexCount = upload(chaos);
        else if (st.mode === 'subdiv') st.vertexCount = upload(subdivide2D(st.depth2));
        else st.vertexCount = upload(subdivide3D(st.depth3));
        draw();
      }

      function mvp(aspect) {
        if (st.mode !== '3d') {
          // keep the triangle undistorted: fit [-1.1,1.1] in the shorter side
          const s = 1.1; return aspect >= 1 ? m4.ortho(-s * aspect, s * aspect, -s, s, -1, 1) : m4.ortho(-s, s, -s / aspect, s / aspect, -1, 1);
        }
        const V = m4.lookAt(cam.eye(), [0, 0, 0], [0, 1, 0]);
        return m4.mul(m4.perspective(45, aspect, 0.1, 50), V, m4.rotateY(st.angle));
      }

      function draw() {
        const aspect = LabCore.resize(canvas, gl);
        gl.clearColor(0.043, 0.055, 0.1, 1);
        if (st.mode === '3d' && st.depthTest) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(prog.program); gl.bindVertexArray(vao);
        const M = mvp(aspect);
        gl.uniformMatrix4fv(prog.uniform('uMVP'), false, M);
        gl.uniform1f(prog.uniform('uPointSize'), Math.min(window.devicePixelRatio || 1, 2) * (st.points > 20000 ? 1 : 2));
        let html = '';
        if (st.mode === 'random') {
          const n = Math.min(st.progressive ? st.shown : st.points, st.points);
          gl.drawArrays(gl.POINTS, 0, n);
          html = `<b>gl.drawArrays(gl.POINTS, 0, ${n})</b><br>Points plotted: ${n.toLocaleString()} of ${st.points.toLocaleString()}. Rule: p<sub>k+1</sub> = (p<sub>k</sub> + v<sub>j</sub>) / 2, j random in {0,1,2}.`;
          if (n <= 6) {
            html += '<br>First points: ' + Array.from({ length: n }, (_, i) => `(${ui.fmt(chaos.pos[i * 3], 3)}, ${ui.fmt(chaos.pos[i * 3 + 1], 3)})`).join(', ');
          }
        } else if (st.mode === 'subdiv') {
          gl.drawArrays(gl.TRIANGLES, 0, st.vertexCount);
          const k = st.depth2;
          html = `<b>gl.drawArrays(gl.TRIANGLES, 0, ${st.vertexCount})</b><br>Depth k = ${k}: 3<sup>${k}</sup> = <b>${3 ** k}</b> triangles, ${st.vertexCount} vertices. Remaining area = (3/4)<sup>${k}</sup> = ${(0.75 ** k).toFixed(4)} of the original.`;
        } else {
          gl.drawArrays(gl.TRIANGLES, 0, st.vertexCount);
          const k = st.depth3;
          html = `<b>gl.drawArrays(gl.TRIANGLES, 0, ${st.vertexCount})</b> &nbsp; depth test: <b>${st.depthTest ? 'ON' : 'OFF'}</b><br>Depth k = ${k}: 4<sup>${k}</sup> = ${4 ** k} tetrahedra, ${4 * 4 ** k} triangles. Drag to orbit, wheel to zoom.` + ui.matrix(M, 'P·V·R<sub>y</sub>');
        }
        info.innerHTML = html;
      }

      // ---------------- controls
      ui.select(panel, 'Algorithm', [['random', 'Random points (2D)'], ['subdiv', 'Recursive subdivision (2D)'], ['3d', 'Tetrahedron subdivision (3D)']], st.mode, (v) => { st.mode = v; showControls(); rebuild(); });
      const gRandom = ui.html(panel, ''), gSub = ui.html(panel, ''), g3 = ui.html(panel, '');
      [gRandom, gSub, g3].forEach((g) => { g.style.display = 'flex'; g.style.flexDirection = 'column'; g.style.gap = '10px'; });
      ui.slider(gRandom, { label: 'Number of points', min: 100, max: MAX_POINTS, step: 100, value: st.points }, (v) => { st.points = v; if (!st.progressive) st.shown = v; draw(); });
      ui.checkbox(gRandom, 'Progressive drawing (animate)', false, (v) => { st.progressive = v; st.shown = v ? 0 : st.points; draw(); });
      ui.slider(gSub, { label: 'Recursion depth k', min: 0, max: 7, value: st.depth2 }, (v) => { st.depth2 = v; rebuild(); });
      ui.slider(g3, { label: 'Recursion depth k', min: 0, max: 6, value: st.depth3 }, (v) => { st.depth3 = v; rebuild(); });
      ui.checkbox(g3, 'Depth test (gl.DEPTH_TEST)', true, (v) => { st.depthTest = v; draw(); });
      ui.checkbox(g3, 'Auto-rotate', true, (v) => { st.spin = v; });
      function showControls() { gRandom.style.display = st.mode === 'random' ? 'flex' : 'none'; gSub.style.display = st.mode === 'subdiv' ? 'flex' : 'none'; g3.style.display = st.mode === '3d' ? 'flex' : 'none'; }
      showControls();

      // animation: progressive points and 3D spin
      let last = 0;
      const stop = LabCore.loop((t) => {
        const dt = Math.min(0.05, t - last); last = t;
        if (st.mode === 'random' && st.progressive) {
          // grow slowly at first (to see individual points), then faster
          st.shown = st.shown < 200 ? st.shown + 1 : Math.min(st.points, Math.ceil(st.shown * 1.02));
          if (st.shown >= st.points) st.shown = 0;
          draw();
        } else if (st.mode === '3d' && st.spin) { st.angle += dt * 20; draw(); }
      });

      const ro = new ResizeObserver(() => draw()); ro.observe(canvas);
      rebuild();

      return () => {
        stop(); ro.disconnect(); cam.dispose();
        gl.deleteBuffer(posBuf); gl.deleteBuffer(colBuf); gl.deleteVertexArray(vao); gl.deleteProgram(prog.program);
      };
    },
  });
})();
