/* Graphics Lab demo (Ch. 6): flat vs Gouraud vs Phong shading on the same subdivided-tetrahedron sphere. */
(function () {
  'use strict';
  const L = window.LabCore;
  const { m4, v3, ui } = L;

  // Phong reflection model shared by all three programs (eye coordinates).
  const LIGHT_FN = `
uniform vec4 uLightPos;   // eye coordinates
uniform float uKa, uKd, uKs, uAlpha;
uniform vec3 uMatColor;
vec3 phong(vec3 p, vec3 n) {
  vec3 l = normalize(uLightPos.xyz - p);
  vec3 v = normalize(-p);
  float ln = dot(l, n);
  vec3 r = 2.0 * ln * n - l;
  float s = ln > 0.0 ? pow(max(dot(r, v), 0.0), uAlpha) : 0.0;
  return uKa * uMatColor + uKd * uMatColor * max(ln, 0.0) + uKs * vec3(s);
}`;
  const HEAD = `#version 300 es
precision highp float;
in vec4 aPosition;
in vec3 aNormal;      // smooth (vertex) normal
in vec3 aFaceNormal;  // one normal per triangle
uniform mat4 uModelView, uProjection;
uniform mat3 uNormalMatrix;
`;
  // Flat: light once with the face normal; the 'flat' qualifier stops interpolation
  // (every fragment gets the provoking vertex's color).
  const FLAT_VS = HEAD + LIGHT_FN + `
flat out vec3 vColor;
void main() {
  vec4 p = uModelView * aPosition;
  vColor = phong(p.xyz, normalize(uNormalMatrix * aFaceNormal));
  gl_Position = uProjection * p;
}`;
  const FLAT_FS = `#version 300 es
precision highp float;
flat in vec3 vColor;
out vec4 fColor;
void main() { fColor = vec4(vColor, 1.0); }`;
  // Gouraud: light at each vertex with the vertex normal, interpolate the COLOR.
  const GOURAUD_VS = HEAD + LIGHT_FN + `
out vec3 vColor;
void main() {
  vec4 p = uModelView * aPosition;
  vColor = phong(p.xyz, normalize(uNormalMatrix * aNormal));
  gl_Position = uProjection * p;
}`;
  const GOURAUD_FS = `#version 300 es
precision highp float;
in vec3 vColor;
out vec4 fColor;
void main() { fColor = vec4(vColor, 1.0); }`;
  // Phong shading: interpolate the NORMAL, light at each fragment.
  const PHONG_VS = HEAD + `
out vec3 vPos;
out vec3 vN;
void main() {
  vec4 p = uModelView * aPosition;
  vPos = p.xyz; vN = uNormalMatrix * aNormal;
  gl_Position = uProjection * p;
}`;
  const PHONG_FS = `#version 300 es
precision highp float;
` + LIGHT_FN + `
in vec3 vPos;
in vec3 vN;
out vec4 fColor;
void main() { fColor = vec4(phong(vPos, normalize(vN)), 1.0); }`;
  const WIRE_VS = `#version 300 es
in vec4 aPosition;
uniform mat4 uModelView, uProjection;
void main() { gl_Position = uProjection * uModelView * aPosition; }`;
  const WIRE_FS = `#version 300 es
precision mediump float;
out vec4 fColor;
void main() { fColor = vec4(1.0, 0.85, 0.3, 1.0); }`;

  /** Textbook sphere: recursively subdivide a tetrahedron, pushing new vertices onto the unit sphere. */
  function tetraSphere(level) {
    const a = [0, 0, -1], b = [0, 0.942809, 0.333333], c = [-0.816497, -0.471405, 0.333333], d = [0.816497, -0.471405, 0.333333];
    const P = [], N = [], F = [], E = [];
    const tri = (p, q, r) => {
      let fn = v3.norm(v3.cross(v3.sub(q, p), v3.sub(r, p)));
      if (v3.dot(fn, v3.add(v3.add(p, q), r)) < 0) fn = v3.scale(fn, -1); // make it point outward
      for (const x of [p, q, r]) { P.push(...x); N.push(...x); F.push(...fn); } // on a unit sphere the vertex normal = position
      E.push(...p, ...q, ...q, ...r, ...r, ...p);
    };
    const divide = (p, q, r, n) => {
      if (n === 0) { tri(p, q, r); return; }
      const pq = v3.norm(v3.add(p, q)), qr = v3.norm(v3.add(q, r)), rp = v3.norm(v3.add(r, p));
      divide(p, pq, rp, n - 1); divide(pq, q, qr, n - 1); divide(rp, qr, r, n - 1); divide(pq, qr, rp, n - 1);
    };
    divide(a, b, c, level); divide(d, c, b, level); divide(a, d, b, level); divide(a, c, d, level);
    return { positions: new Float32Array(P), normals: new Float32Array(N), faceNormals: new Float32Array(F), edges: new Float32Array(E), count: P.length / 3 };
  }

  L.register({
    id: 'shading',
    title: 'Flat, Gouraud and Phong Shading',
    chapter: 6,
    topics: ['shading', 'lighting'],
    supplemental: false,
    summary: 'The same low-poly sphere shaded three ways, side by side: one color per face, per-vertex lighting, per-fragment lighting.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>Three copies of one sphere, built the textbook way by recursively subdividing a tetrahedron. All three use the same Phong reflection model, light and material. The only difference is <b>where</b> the lighting equation is evaluated and what is interpolated across each triangle.</p>
<ul><li><b>Flat</b>: one normal per triangle (the face normal), lighting evaluated once, the color is constant over the triangle (GLSL ES 3.00 <code>flat</code> qualifier).</li>
<li><b>Gouraud</b>: vertex normals (for a unit sphere, the vertex position itself), lighting in the vertex shader, the rasterizer interpolates the resulting <i>colors</i>.</li>
<li><b>Phong</b>: vertex normals are interpolated by the rasterizer, renormalized and lit in the fragment shader.</li></ul>
<h2>The math</h2>
<p>Gouraud interpolates color: $C(\alpha,\beta,\gamma) = \alpha C_0 + \beta C_1 + \gamma C_2$, where each $C_i$ is the full Phong result at a vertex. Phong shading interpolates the normal, $n = \text{normalize}(\alpha n_0 + \beta n_1 + \gamma n_2)$, and then evaluates $I = k_aL_a + k_dL_d\max(l\cdot n,0) + k_sL_s\max(r\cdot v,0)^\alpha$ per fragment. A specular highlight is a sharp peak of $(r\cdot v)^\alpha$. If that peak falls inside a large triangle, no vertex sees it and Gouraud loses it; if it falls on a vertex, Gouraud smears it over all neighboring triangles.</p>
<p>Level $k$ of subdivision has $4\cdot 4^k$ triangles. Flat shading on a curved surface shows <b>Mach bands</b>: our visual system exaggerates intensity changes at edges, so each constant-shaded facet looks brighter on one side and darker on the other than it really is. Gouraud removes the jumps in intensity but not in its derivative, so faint bands can still appear along edges.</p>
<h2>Try this</h2><ul>
<li>Set subdivision to 1 or 2 and shininess to 100+. Rotate the light: in the Gouraud view the highlight blinks on and off as it crosses vertices, while the Phong view keeps a round highlight.</li>
<li>Turn on the wireframe to see where the vertices are.</li>
<li>Raise subdivision to 5: Gouraud and Phong become almost identical, and even flat shading looks smooth from a distance. Shading quality versus polygon count is a classic trade-off.</li>
<li>Look closely at the flat view: the edges between facets look like light and dark stripes (Mach bands).</li></ul>
<h2>Exam connection</h2>
<p>Know which shader does the lighting in each method (Gouraud: vertex shader; Phong shading: fragment shader), what the rasterizer interpolates (colors versus normals), why Gouraud misses highlights inside large polygons, why flat shading suffers from Mach bands, and that "Phong shading" (interpolation) is different from the "Phong reflection model" (the lighting equation).</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const oldAspect = canvas.style.aspectRatio;
      canvas.style.aspectRatio = '2.4 / 1';
      const gl = L.context(canvas);
      const cam = L.orbit(canvas, { yaw: 20, pitch: 15, dist: 4.4 });
      const progs = [L.program(gl, FLAT_VS, FLAT_FS), L.program(gl, GOURAUD_VS, GOURAUD_FS), L.program(gl, PHONG_VS, PHONG_FS)];
      const wire = L.program(gl, WIRE_VS, WIRE_FS);
      const S = { level: 2, alpha: 80, ks: 0.7, kd: 0.75, ka: 0.12, light: 40, elev: 30, animate: true, wire: false, spin: 0 };

      // labels under the three viewports
      const labels = document.createElement('div');
      labels.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-weight:600;font-size:14px;margin-top:6px';
      labels.innerHTML = '<div>Flat<br><span style="font-weight:400;color:var(--muted);font-size:12.5px">face normal, 1 color / triangle</span></div><div>Gouraud<br><span style="font-weight:400;color:var(--muted);font-size:12.5px">light per vertex, interpolate color</span></div><div>Phong<br><span style="font-weight:400;color:var(--muted);font-size:12.5px">interpolate normal, light per fragment</span></div>';
      canvas.insertAdjacentElement('afterend', labels);

      // one VAO per program (attribute locations can differ), rebuilt when the level changes
      let geo = null;
      function build() {
        if (geo) { geo.bufs.forEach((b) => b && gl.deleteBuffer(b)); geo.vaos.forEach((v) => gl.deleteVertexArray(v)); }
        const m = tetraSphere(S.level); const bufs = [], vaos = [];
        for (const p of progs) {
          const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
          bufs.push(L.attribute(gl, p, 'aPosition', m.positions, 3), L.attribute(gl, p, 'aNormal', m.normals, 3), L.attribute(gl, p, 'aFaceNormal', m.faceNormals, 3));
          vaos.push(vao);
        }
        const wv = gl.createVertexArray(); gl.bindVertexArray(wv); bufs.push(L.attribute(gl, wire, 'aPosition', m.edges, 3)); vaos.push(wv);
        gl.bindVertexArray(null);
        geo = { bufs, vaos, count: m.count, edgeCount: m.edges.length / 3 };
        info.innerHTML = `<div style="font-family:var(--mono);font-size:13px">Subdivision level ${S.level}: ${m.count / 3} triangles (4·4<sup>${S.level}</sup>), ${m.count} vertices sent (non-indexed)</div>`;
      }
      build();

      ui.slider(panel, { label: 'Subdivision level', min: 0, max: 6, step: 1, value: S.level }, (v) => { S.level = v; build(); });
      ui.slider(panel, { label: 'Shininess α', min: 1, max: 300, step: 1, value: S.alpha }, (v) => (S.alpha = v));
      ui.slider(panel, { label: 'k_s (specular)', min: 0, max: 1, step: 0.01, value: S.ks }, (v) => (S.ks = v));
      ui.slider(panel, { label: 'k_d (diffuse)', min: 0, max: 1, step: 0.01, value: S.kd }, (v) => (S.kd = v));
      ui.slider(panel, { label: 'k_a (ambient)', min: 0, max: 0.5, step: 0.01, value: S.ka }, (v) => (S.ka = v));
      const az = ui.slider(panel, { label: 'Light azimuth', min: -180, max: 180, step: 1, value: S.light, unit: '°' }, (v) => (S.light = v));
      ui.slider(panel, { label: 'Light elevation', min: -80, max: 80, step: 1, value: S.elev, unit: '°' }, (v) => (S.elev = v));
      ui.checkbox(panel, 'Animate light', S.animate, (v) => (S.animate = v));
      ui.checkbox(panel, 'Wireframe overlay', S.wire, (v) => (S.wire = v));
      ui.html(panel, '<span style="font-size:13px;color:var(--muted)">Drag any view to orbit (all three share one camera), wheel to zoom.</span>');

      // move a slider's thumb and label without firing its handler (used by the animation)
      const show = (sl, v) => { sl.el.querySelector('input').value = v; sl.el.querySelector('output').textContent = Math.round(v) + '°'; };
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.SCISSOR_TEST);
      let lastT = 0;
      const stop = L.loop((t) => {
        L.resize(canvas, gl);
        if (S.animate) { S.light = ((S.light + (t - lastT) * 30 + 180) % 360) - 180; show(az, S.light); }
        lastT = t;
        const W = canvas.width, H = canvas.height, w = Math.floor(W / 3);
        const eye = cam.eye();
        const V = m4.lookAt(eye, [0, 0, 0], [0, 1, 0]);
        const P = m4.perspective(40, w / H, 0.1, 50);
        const a = L.rad(S.light), e = L.rad(S.elev);
        const lightW = [4 * Math.cos(e) * Math.sin(a), 4 * Math.sin(e), 4 * Math.cos(e) * Math.cos(a), 1];
        const lightE = m4.apply(V, lightW);
        progs.forEach((p, i) => {
          gl.viewport(i * w, 0, w, H); gl.scissor(i * w, 0, w, H);
          gl.clearColor(0.043 + i * 0.01, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.useProgram(p.program);
          gl.uniformMatrix4fv(p.uniform('uModelView'), false, V);
          gl.uniformMatrix4fv(p.uniform('uProjection'), false, P);
          gl.uniformMatrix3fv(p.uniform('uNormalMatrix'), false, m4.normalMatrix(V));
          gl.uniform4fv(p.uniform('uLightPos'), lightE);
          gl.uniform1f(p.uniform('uKa'), S.ka); gl.uniform1f(p.uniform('uKd'), S.kd); gl.uniform1f(p.uniform('uKs'), S.ks); gl.uniform1f(p.uniform('uAlpha'), S.alpha);
          gl.uniform3f(p.uniform('uMatColor'), 0.85, 0.35, 0.25);
          gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); // keep the wireframe in front of the faces
          gl.bindVertexArray(geo.vaos[i]); gl.drawArrays(gl.TRIANGLES, 0, geo.count);
          gl.disable(gl.POLYGON_OFFSET_FILL);
          if (S.wire) {
            gl.useProgram(wire.program);
            gl.uniformMatrix4fv(wire.uniform('uModelView'), false, V);
            gl.uniformMatrix4fv(wire.uniform('uProjection'), false, P);
            gl.bindVertexArray(geo.vaos[3]); gl.drawArrays(gl.LINES, 0, geo.edgeCount);
          }
        });
        gl.bindVertexArray(null);
      });

      return () => {
        stop(); cam.dispose(); labels.remove(); canvas.style.aspectRatio = oldAspect;
        geo.bufs.forEach((b) => b && gl.deleteBuffer(b)); geo.vaos.forEach((v) => gl.deleteVertexArray(v));
        progs.forEach((p) => gl.deleteProgram(p.program)); gl.deleteProgram(wire.program);
      };
    },
  });
})();
