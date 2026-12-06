/* Graphics Lab demo: hidden-surface removal (Chapter 5).
   The scene is rendered into a framebuffer with a depth *texture*, so the real depth buffer can be shown as grayscale. */
(function () {
  'use strict';
  const L = window.LabCore, m4 = L.m4, v3 = L.v3, fmt = L.ui.fmt;

  const SCENE_VS = `#version 300 es
in vec3 aPos; in vec3 aNor; in vec3 aCol;
uniform mat4 uMVP; uniform mat3 uNormal;
out vec3 vN; out vec3 vC;
void main() { vN = uNormal * aNor; vC = aCol; gl_Position = uMVP * vec4(aPos, 1.0); }`;
  const SCENE_FS = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vC;
uniform vec3 uColor; uniform bool uHatch; uniform bool uVCol;
out vec4 outColor;
void main() {
  float d = abs(dot(normalize(vN), normalize(vec3(0.4, 0.8, 0.5))));
  vec3 c = (uVCol ? vC : uColor) * (0.35 + 0.65 * d);
  // back faces (clockwise on screen with frontFace CCW) get diagonal stripes
  if (uHatch && !gl_FrontFacing && mod(gl_FragCoord.x + gl_FragCoord.y, 10.0) < 5.0) c *= 0.35;
  outColor = vec4(c, 1.0);
}`;
  // Full-screen triangle that shows the offscreen color, the raw depth, or linearized depth.
  const SHOW_VS = `#version 300 es
out vec2 vUV;
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUV = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const SHOW_FS = `#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D uColorTex; uniform sampler2D uDepthTex;
uniform int uMode; uniform float uNear, uFar, uD0, uD1;
out vec4 outColor;
void main() {
  if (uMode == 0) { outColor = texture(uColorTex, vUV); return; }
  float zw = texture(uDepthTex, vUV).r;          // window depth in [0, 1] (what the depth buffer stores)
  if (uMode == 1) { outColor = vec4(vec3(zw), 1.0); return; }
  float zn = zw * 2.0 - 1.0;                       // back to NDC
  float d = 2.0 * uNear * uFar / (uFar + uNear - zn * (uFar - uNear)); // eye distance
  float g = clamp((d - uD0) / (uD1 - uD0), 0.0, 1.0); // scaled to the scene's depth range
  outColor = vec4(vec3(g), 1.0);
}`;

  function cubeMesh(c, s, open) {
    const m = L.meshes.cube(1), pos = [], nor = [];
    for (let i = 0; i < m.count; i++) {
      if (open && i >= 12 && i < 18) continue; // drop the +y face: an open box
      for (let k = 0; k < 3; k++) { pos.push(c[k] + m.positions[i * 3 + k] * s[k]); nor.push(m.normals[i * 3 + k]); }
    }
    return { pos, nor };
  }
  function quadMesh(x0, y0, x1, y1, z, flipDiag) {
    const a = [x0, y0, z], b = [x1, y0, z], c = [x1, y1, z], d = [x0, y1, z];
    const pos = flipDiag ? [...a, ...b, ...d, ...b, ...c, ...d] : [...a, ...b, ...c, ...a, ...c, ...d];
    return { pos, nor: Array(18).fill(0).map((_, i) => (i % 3 === 2 ? 1 : 0)) };
  }

  L.register({
    id: 'zbuffer',
    title: 'Hidden-surface removal: z-buffer, culling and z-fighting',
    chapter: 5,
    topics: ['hsr', 'webgl', 'projection'],
    supplemental: false,
    summary: 'Toggle the depth test and back-face culling, try the painter\'s algorithm, look at the depth buffer, and fix z-fighting with polygon offset.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>In the <b>intersecting objects</b> scene, two boxes pass through each other and a slanted green quad cuts through both. A yellow box with no lid shows its inside faces. Back faces (clockwise on screen) are drawn with dark stripes so you can see which faces culling would remove. The <b>z-fighting</b> scene shows two overlapping quads that lie in (almost) the same plane. Choose <em>Show: depth buffer</em> to see the stored depth values as grayscale (black = near, white = far).</p>
<h2>The math</h2>
<p><b>z-buffer algorithm.</b> For every fragment at pixel $(x, y)$ with window depth $z$: if $z &lt; \text{depth}[x][y]$, write the color and set $\text{depth}[x][y] = z$; otherwise discard. It works in image space, handles intersecting polygons, and does not depend on drawing order. It costs one depth value per pixel, and the buffer must be cleared every frame. In WebGL: <code>gl.enable(gl.DEPTH_TEST)</code>, <code>gl.depthFunc(gl.LESS)</code>, and <code>gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)</code>.</p>
<p><b>Painter's algorithm.</b> Sort the polygons back to front and draw them in that order, so nearer ones paint over farther ones. It needs no depth buffer, but it fails for intersecting or cyclically overlapping polygons, which no single order can resolve.</p>
<p><b>Back-face culling.</b> A polygon faces away from the viewer when its normal points away: $n \cdot (eye - p) &lt; 0$. In clip space this becomes a test on the screen-space winding order. With <code>gl.frontFace(gl.CCW)</code>, counter-clockwise triangles are front faces, and <code>gl.cullFace(gl.BACK)</code> discards the clockwise ones before rasterization. For a closed, convex object, this alone removes all hidden faces. In general it roughly halves the work, but it does not replace the z-buffer.</p>
<p><b>Depth precision.</b> With perspective, $z_{ndc} = \frac{f+n}{f-n} - \frac{2fn}{(f-n)d}$, so the stored depth is nearly constant for distant surfaces when $n$ is small. Two surfaces closer together than one depth step fight. <code>gl.polygonOffset(factor, units)</code> adds $\text{factor}\cdot\Delta z_{slope} + \text{units}\cdot r$ to the fragment depth (where $r$ is the smallest resolvable step). Negative values pull a polygon toward the viewer.</p>
<h2>Try this</h2>
<ul>
<li>Turn the depth test off. Objects simply paint in draw order. Choose <em>back to front</em> (painter's): mostly right, except where the boxes and the quad intersect.</li>
<li>Enable culling with <code>cullFace(BACK)</code>: the striped faces inside the open box disappear, and the green quad vanishes when you orbit behind it. Try <code>FRONT</code>, or flip <code>frontFace</code> to <code>CW</code>.</li>
<li>Show the raw depth buffer: almost everything is near white, because perspective depth crowds toward 1. The linearized view spreads it out.</li>
<li>In the z-fighting scene with separation 0, the winner changes from pixel to pixel or from triangle to triangle, depending on your GPU. Enable polygon offset (factor −1, units −1) and the blue quad wins everywhere. Then turn the offset off, set the separation to 0.001 and drag <em>near</em> from 1 down to 0.001: striped z-fighting appears, even though the quads are now apart.</li>
</ul>
<h2>Exam connection</h2>
<p>Expect "which algorithm works in image space and handles intersecting polygons?" (z-buffer), "what is required for the z-buffer?" (enable the depth test and clear the depth buffer each frame), "what does back-face culling test?" (the sign of $n \cdot v$, i.e. the winding order on screen), "why does a small near plane cause artifacts?" (nonlinear depth, so precision is lost far away), and the WebGL calls <code>gl.enable(gl.CULL_FACE)</code>, <code>gl.cullFace</code>, <code>gl.frontFace</code>, <code>gl.depthFunc</code> and <code>gl.polygonOffset</code>.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = L.context(canvas);
      const sceneP = L.program(gl, SCENE_VS, SCENE_FS), showP = L.program(gl, SHOW_VS, SHOW_FS);
      const showVAO = gl.createVertexArray();
      // dynamic VAO for the painter's algorithm (all triangles, pre-transformed to world space and sorted)
      const sortVAO = gl.createVertexArray(), sortBufs = ['aPos', 'aNor', 'aCol'].map((n) => ({ loc: sceneP.attrib(n), buf: gl.createBuffer() }));
      gl.bindVertexArray(sortVAO);
      sortBufs.forEach((b) => { if (b.loc < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.vertexAttribPointer(b.loc, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(b.loc); });
      gl.bindVertexArray(null);

      // ---- static meshes, one VAO each
      const made = [];
      function mesh(m) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const b1 = L.attribute(gl, sceneP, 'aPos', m.pos, 3), b2 = L.attribute(gl, sceneP, 'aNor', m.nor, 3);
        gl.bindVertexArray(null); made.push(vao, b1, b2);
        const c = [0, 1, 2].map((k) => { let lo = 1e9, hi = -1e9; for (let i = k; i < m.pos.length; i += 3) { lo = Math.min(lo, m.pos[i]); hi = Math.max(hi, m.pos[i]); } return (lo + hi) / 2; });
        return { vao, count: m.pos.length / 3, pos: m.pos, nor: m.nor, center: c };
      }
      const OBJ = {
        intersect: [
          { name: 'red box', mesh: mesh(cubeMesh([0, 0, 0], [1.6, 1.2, 1.2])), model: m4.mul(m4.translate(-0.45, 0, 0), m4.rotateY(20)), color: [0.9, 0.32, 0.3] },
          { name: 'blue box', mesh: mesh(cubeMesh([0, 0, 0], [1.2, 1.6, 1.0])), model: m4.mul(m4.translate(0.45, 0.2, 0.15), m4.rotateY(-30)), color: [0.32, 0.52, 1] },
          { name: 'green quad', mesh: mesh(quadMesh(-1.6, -1.6, 1.6, 1.6, 0)), model: m4.mul(m4.translate(0, -0.1, 0), m4.rotateX(-62)), color: [0.35, 0.82, 0.42] },
          { name: 'open box', mesh: mesh(cubeMesh([0, 0, 0], [1, 1, 1], true)), model: m4.mul(m4.translate(2.3, -0.3, -0.9), m4.rotateY(25)), color: [0.95, 0.8, 0.3] },
        ],
        zfight: [
          // both quads lie in the same tilted plane (a floor seen at a grazing angle is the classic z-fighting case)
          { name: 'red quad', mesh: mesh(quadMesh(-2.5, -1.5, 1, 1.5, 0)), model: m4.mul(m4.rotateX(-78), m4.rotateZ(12)), color: [0.9, 0.32, 0.3] },
          { name: 'blue quad', mesh: mesh(quadMesh(-1, -1, 2.5, 2, 0, true)), model: m4.mul(m4.rotateX(-78), m4.rotateZ(12)), color: [0.32, 0.52, 1], offsetMe: true },
        ],
      };

      // ---- offscreen framebuffer: RGBA8 color texture + DEPTH_COMPONENT24 depth texture
      let fbo = null, colTex = null, depTex = null, fw = 0, fh = 0;
      function ensureFBO(w, h) {
        if (fbo && w === fw && h === fh) return;
        if (fbo) { gl.deleteFramebuffer(fbo); gl.deleteTexture(colTex); gl.deleteTexture(depTex); }
        fw = w; fh = h;
        const tex = (internal, format, type) => {
          const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          return t;
        };
        colTex = tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
        depTex = tex(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT);
        fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colTex, 0);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depTex, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) console.warn('zbuffer demo: framebuffer incomplete');
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }

      // ---- label overlay
      const host = canvas.parentElement, oldPos = host.style.position;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const oc = document.createElement('canvas'); oc.style.cssText = 'position:absolute;pointer-events:none'; host.appendChild(oc);
      const ctx = oc.getContext('2d');

      const S = { scene: 'intersect', depth: true, func: 'LESS', cull: false, cullFace: 'BACK', frontFace: 'CCW', order: 'fixed', show: 'color', hatch: true,
        offset: false, factor: -1, units: -1, sep: 0, nearExp: -1, far: 50 };
      let raf = 0; const request = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
      const orb = L.orbit(canvas, { yaw: 35, pitch: 25, dist: 7 }, request);
      const near = () => Math.pow(10, S.nearExp);

      /** Painter's algorithm: every triangle in world space, sorted by the eye-space depth of its centroid. */
      function drawSorted(objs, modelOf, V, PV) {
        const tris = [];
        for (const o of objs) {
          const M = modelOf(o), N = m4.normalMatrix(M), P = o.mesh.pos, Nr = o.mesh.nor;
          for (let t = 0; t < P.length; t += 9) {
            const vs = [0, 1, 2].map((k) => m4.apply(M, [P[t + k * 3], P[t + k * 3 + 1], P[t + k * 3 + 2], 1]).slice(0, 3));
            const ns = [0, 1, 2].map((k) => { const x = Nr[t + k * 3], y = Nr[t + k * 3 + 1], z = Nr[t + k * 3 + 2]; return [N[0] * x + N[3] * y + N[6] * z, N[1] * x + N[4] * y + N[7] * z, N[2] * x + N[5] * y + N[8] * z]; });
            const cen = v3.scale(v3.add(v3.add(vs[0], vs[1]), vs[2]), 1 / 3);
            tris.push({ vs, ns, c: o.color, depth: -m4.apply(V, [...cen, 1])[2] });
          }
        }
        tris.sort((a, b) => (S.order === 'b2f' ? b.depth - a.depth : a.depth - b.depth));
        const pos = [], nor = [], col = [];
        tris.forEach((t) => { t.vs.forEach((v) => pos.push(...v)); t.ns.forEach((n) => nor.push(...n)); for (let k = 0; k < 3; k++) col.push(...t.c); });
        [pos, nor, col].forEach((d, i) => { if (sortBufs[i].loc < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, sortBufs[i].buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); });
        gl.uniform1i(sceneP.uniform('uVCol'), 1);
        gl.uniformMatrix4fv(sceneP.uniform('uMVP'), false, PV);
        gl.uniformMatrix3fv(sceneP.uniform('uNormal'), false, new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]));
        gl.bindVertexArray(sortVAO); gl.drawArrays(gl.TRIANGLES, 0, pos.length / 3);
      }

      function render() {
        L.resize(canvas, gl);
        const W = canvas.width, H = canvas.height, cw = canvas.clientWidth || 640, ch = canvas.clientHeight || 480;
        ensureFBO(W, H);
        const n = near(), f = S.far;
        const eye = orb.eye(), V = m4.lookAt(eye, [0, 0, 0], [0, 1, 0]), PV = m4.mul(m4.perspective(45, W / H, n, f), V);
        let objs = OBJ[S.scene].slice();
        if (S.order === 'rev') objs.reverse();
        const sorted = S.order === 'b2f' || S.order === 'f2b';
        const modelOf = (o) => (S.scene === 'zfight' && o.offsetMe ? m4.mul(o.model, m4.translate(0, 0, S.sep)) : o.model);

        // ---- pass 1: scene into the offscreen framebuffer
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, W, H);
        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clearDepth(S.func === 'GREATER' ? 0 : 1);
        gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (S.depth) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl[S.func]); } else gl.disable(gl.DEPTH_TEST);
        if (S.cull) { gl.enable(gl.CULL_FACE); gl.cullFace(gl[S.cullFace]); } else gl.disable(gl.CULL_FACE);
        gl.frontFace(gl[S.frontFace]);
        gl.useProgram(sceneP.program);
        gl.uniform1i(sceneP.uniform('uHatch'), S.hatch ? 1 : 0);
        if (sorted) drawSorted(objs, modelOf, V, PV);
        else for (const o of objs) {
          const M = modelOf(o);
          if (o.offsetMe && S.offset) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(S.factor, S.units); } else gl.disable(gl.POLYGON_OFFSET_FILL);
          gl.uniform1i(sceneP.uniform('uVCol'), 0);
          gl.uniformMatrix4fv(sceneP.uniform('uMVP'), false, m4.mul(PV, M));
          gl.uniformMatrix3fv(sceneP.uniform('uNormal'), false, m4.normalMatrix(M));
          gl.uniform3fv(sceneP.uniform('uColor'), o.color);
          gl.bindVertexArray(o.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, o.mesh.count);
        }
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);

        // ---- pass 2: show color or depth on screen
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
        gl.useProgram(showP.program); gl.bindVertexArray(showVAO);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, colTex); gl.uniform1i(showP.uniform('uColorTex'), 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, depTex); gl.uniform1i(showP.uniform('uDepthTex'), 1);
        gl.uniform1i(showP.uniform('uMode'), { color: 0, raw: 1, linear: 2 }[S.show]);
        gl.uniform1f(showP.uniform('uNear'), n); gl.uniform1f(showP.uniform('uFar'), f);
        const dc = v3.len(eye); gl.uniform1f(showP.uniform('uD0'), Math.max(n, dc - 4)); gl.uniform1f(showP.uniform('uD1'), Math.min(f, dc + 4));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);

        // ---- labels: draw order
        oc.style.left = canvas.offsetLeft + 'px'; oc.style.top = canvas.offsetTop + 'px'; oc.style.width = cw + 'px'; oc.style.height = ch + 'px';
        if (oc.width !== W || oc.height !== H) { oc.width = W; oc.height = H; }
        ctx.setTransform(W / cw, 0, 0, H / ch, 0, 0); ctx.clearRect(0, 0, cw, ch);
        ctx.font = '600 12px system-ui, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)';
        objs.forEach((o, i) => {
          const c = m4.apply(m4.mul(PV, modelOf(o)), [...o.mesh.center, 1]); if (c[3] <= 0) return;
          const x = (c[0] / c[3] * 0.5 + 0.5) * cw, y = (0.5 - c[1] / c[3] * 0.5) * ch, t = sorted ? o.name : `${i + 1}. ${o.name}`;
          ctx.fillStyle = S.show === 'color' ? '#fff' : '#fde047'; ctx.strokeText(t, x - 30, y); ctx.fillText(t, x - 30, y);
        });
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '12px system-ui, sans-serif';
        const mode = { color: 'color buffer', raw: 'depth buffer (raw window z: black 0, white 1)', linear: 'depth buffer, linearized eye distance (scene range)' }[S.show];
        ctx.strokeText(`Showing: ${mode}`, 10, 18); ctx.fillText(`Showing: ${mode}`, 10, 18);
        const sub = sorted ? `Triangles sorted by depth (${S.order === 'b2f' ? "back to front: painter's" : 'front to back'}). Drag to orbit.` : 'Numbers = draw order. Drag to orbit, scroll to zoom.';
        ctx.strokeText(sub, 10, 34); ctx.fillText(sub, 10, 34);
        code(n, f);
      }

      // ---------------------------------------------------------------- panel
      L.ui.select(panel, 'Scene', [['intersect', 'Intersecting objects'], ['zfight', 'Coplanar quads (z-fighting)']], S.scene, (x) => {
        S.scene = x; zBox.style.display = x === 'zfight' ? 'flex' : 'none';
        if (x === 'zfight') { orb.yaw = 15; orb.pitch = 14; orb.dist = 7; nearS.set(0); } else { orb.yaw = 35; orb.pitch = 25; orb.dist = 7; nearS.set(-1); }
        request();
      });
      L.ui.select(panel, 'Show', [['color', 'Color buffer'], ['raw', 'Depth buffer (raw)'], ['linear', 'Depth buffer (linearized)']], S.show, (x) => { S.show = x; request(); });
      L.ui.html(panel, '<b>Depth test</b>');
      L.ui.checkbox(panel, 'gl.enable(gl.DEPTH_TEST)', true, (c) => { S.depth = c; request(); });
      L.ui.select(panel, 'gl.depthFunc', [['LESS', 'LESS (default)'], ['LEQUAL', 'LEQUAL'], ['GREATER', 'GREATER (clearDepth 0: keeps the farthest)'], ['ALWAYS', 'ALWAYS (same as no test)']], 'LESS', (x) => { S.func = x; request(); });
      L.ui.select(panel, 'Draw order', [['fixed', 'Object list order'], ['rev', 'Reversed object order'], ['b2f', "Painter's: triangles back to front"], ['f2b', 'Triangles front to back']], 'fixed', (x) => { S.order = x; request(); });
      L.ui.html(panel, '<b>Back-face culling</b>');
      L.ui.checkbox(panel, 'gl.enable(gl.CULL_FACE)', false, (c) => { S.cull = c; request(); });
      L.ui.select(panel, 'gl.cullFace', [['BACK', 'BACK'], ['FRONT', 'FRONT'], ['FRONT_AND_BACK', 'FRONT_AND_BACK']], 'BACK', (x) => { S.cullFace = x; request(); });
      L.ui.select(panel, 'gl.frontFace', [['CCW', 'CCW (default)'], ['CW', 'CW']], 'CCW', (x) => { S.frontFace = x; request(); });
      L.ui.checkbox(panel, 'Stripe back faces (gl_FrontFacing == false)', true, (c) => { S.hatch = c; request(); });
      L.ui.html(panel, '<b>Projection range</b>');
      const nearS = L.ui.slider(panel, { label: 'near = 10^x', min: -3, max: 0.5, step: 0.05, value: S.nearExp }, (x) => { S.nearExp = x; nearOut.textContent = `near = ${near() < 0.01 ? near().toExponential(2) : fmt(near(), 3)}`; request(); });
      const nearOut = L.ui.html(panel, ''); nearOut.className = 'meta'; nearOut.textContent = `near = ${fmt(near(), 3)}`;
      L.ui.slider(panel, { label: 'far', min: 5, max: 500, step: 1, value: S.far }, (x) => { S.far = x; request(); });
      const zBox = document.createElement('div'); zBox.style.cssText = 'display:none;flex-direction:column;gap:10px'; panel.appendChild(zBox);
      L.ui.html(zBox, '<b>Z-fighting controls</b> (blue quad)');
      L.ui.slider(zBox, { label: 'separation along z', min: 0, max: 0.05, step: 0.0005, value: 0, digits: 4 }, (x) => { S.sep = x; request(); });
      L.ui.checkbox(zBox, 'gl.enable(gl.POLYGON_OFFSET_FILL)', false, (c) => { S.offset = c; request(); });
      L.ui.slider(zBox, { label: 'factor', min: -4, max: 4, step: 0.25, value: S.factor }, (x) => { S.factor = x; request(); });
      L.ui.slider(zBox, { label: 'units', min: -8, max: 8, step: 0.5, value: S.units }, (x) => { S.units = x; request(); });
      const codeOut = L.ui.html(panel, '');

      function code(n, f) {
        const lines = ['gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);'];
        if (S.func === 'GREATER') lines.unshift('gl.clearDepth(0.0);');
        lines.push(S.depth ? `gl.enable(gl.DEPTH_TEST);\ngl.depthFunc(gl.${S.func});` : 'gl.disable(gl.DEPTH_TEST);');
        lines.push(S.cull ? `gl.enable(gl.CULL_FACE);\ngl.cullFace(gl.${S.cullFace});` : 'gl.disable(gl.CULL_FACE);');
        lines.push(`gl.frontFace(gl.${S.frontFace});`);
        if (S.scene === 'zfight' && S.offset) lines.push(`// blue quad only:\ngl.enable(gl.POLYGON_OFFSET_FILL);\ngl.polygonOffset(${S.factor}, ${S.units});`);
        codeOut.innerHTML = `<pre class="code" style="font-size:12px;white-space:pre-wrap;margin:0">${lines.join('\n')}</pre>`;
        // depth step at the scene center for the current near/far (24-bit buffer)
        const d = v3.len(orb.eye()), dz = (2 * f * n) / ((f - n) * d * d) / 2; // d(window z)/d(distance)
        const step = 1 / (Math.pow(2, 24) - 1);
        info.innerHTML = `<div class="meta" style="font-size:13px">perspective(45°, aspect, near = ${n < 0.01 ? n.toExponential(2) : fmt(n, 3)}, far = ${f}). At the scene center (distance ${fmt(d, 2)}), one step of a 24-bit depth buffer corresponds to about <b>${(step / dz).toExponential(2)}</b> world units, so surfaces closer than that cannot be told apart.${S.scene === 'zfight' ? ` Current separation: ${S.sep.toFixed(4)}.` : ''}</div>`;
      }

      const ro = new ResizeObserver(request); ro.observe(canvas);
      render();
      return () => {
        cancelAnimationFrame(raf); ro.disconnect(); orb.dispose(); oc.remove(); host.style.position = oldPos;
        made.forEach((o) => (o instanceof WebGLVertexArrayObject ? gl.deleteVertexArray(o) : o && gl.deleteBuffer(o)));
        gl.deleteVertexArray(showVAO); gl.deleteVertexArray(sortVAO); sortBufs.forEach((b) => gl.deleteBuffer(b.buf)); gl.deleteProgram(sceneP.program); gl.deleteProgram(showP.program);
        if (fbo) { gl.deleteFramebuffer(fbo); gl.deleteTexture(colTex); gl.deleteTexture(depTex); }
      };
    },
  });
})();
