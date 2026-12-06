/* Graphics Lab demo (Ch. 7): alpha blending, blend functions, draw order and depthMask. */
(function () {
  'use strict';
  const L = window.LabCore;
  const { m4, v3, ui } = L;
  const MONO = 'font-family:var(--mono);font-size:12.5px;line-height:1.55;white-space:pre-wrap;margin:0';

  const VS = `#version 300 es
in vec4 aPosition;
in vec3 aNormal;
uniform mat4 uModelView, uProjection;
uniform mat3 uNormalMatrix;
out vec3 vN;
void main() { vN = uNormalMatrix * aNormal; gl_Position = uProjection * uModelView * aPosition; }`;
  const FS = `#version 300 es
precision highp float;
in vec3 vN;
uniform vec4 uColor;   // RGBA; alpha is the opacity used by the blend function
uniform bool uLit;
out vec4 fColor;
void main() {
  if (uLit) { float d = max(dot(normalize(vN), normalize(vec3(0.4, 0.7, 1.0))), 0.0); fColor = vec4(uColor.rgb * (0.3 + 0.7 * d), 1.0); }
  else fColor = uColor;
}`;
  const CROSS_VS = `#version 300 es
in vec2 aPosition;
uniform vec2 uScale;
void main() { gl_Position = vec4(aPosition * uScale, 0.0, 1.0); }`;
  const CROSS_FS = `#version 300 es
precision mediump float;
out vec4 fColor;
void main() { fColor = vec4(1.0); }`;

  const FUNCS = [
    ['SRC_ALPHA,ONE_MINUS_SRC_ALPHA', 'SRC_ALPHA, ONE_MINUS_SRC_ALPHA (standard "over")'],
    ['ONE,ONE', 'ONE, ONE (additive)'],
    ['SRC_ALPHA,ONE', 'SRC_ALPHA, ONE (weighted additive)'],
    ['DST_COLOR,ZERO', 'DST_COLOR, ZERO (multiply / filter)'],
    ['ONE,ZERO', 'ONE, ZERO (replace: same as no blending)'],
  ];
  // blend factor (RGBA) for a factor name, given source and destination colors
  function factor(name, cs, cd) {
    switch (name) {
      case 'ONE': return [1, 1, 1, 1];
      case 'ZERO': return [0, 0, 0, 0];
      case 'SRC_ALPHA': return [cs[3], cs[3], cs[3], cs[3]];
      case 'ONE_MINUS_SRC_ALPHA': return [1 - cs[3], 1 - cs[3], 1 - cs[3], 1 - cs[3]];
      case 'DST_COLOR': return cd.slice();
      default: return [1, 1, 1, 1];
    }
  }

  L.register({
    id: 'blending',
    title: 'Alpha Blending and Transparency',
    chapter: 7,
    topics: ['buffers', 'hsr', 'texture'],
    supplemental: false,
    summary: 'Translucent quads over an opaque cube: blend functions, draw order and depthMask, with the blending equation evaluated at the center pixel.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>An opaque cube behind three translucent colored quads. Blending happens after the fragment shader, when a fragment is written into the color buffer: the incoming <b>source</b> color $C_s$ (with alpha $\alpha_s$) is combined with the <b>destination</b> color $C_d$ already stored in the framebuffer. The white cross marks the center pixel; the readout lists, for each quad in the order it was drawn, the color before, the predicted result of the blending equation and the value actually read back with <code>gl.readPixels</code>.</p>
<h2>The math</h2>
<p>WebGL computes $C = S\,C_s + D\,C_d$ per component, where the factors $S$ and $D$ are chosen with <code>gl.blendFunc(S, D)</code>. The usual transparency setting <code>blendFunc(SRC_ALPHA, ONE_MINUS_SRC_ALPHA)</code> gives</p>
<p>$$C = \alpha_s C_s + (1-\alpha_s)\,C_d.$$</p>
<p>This operation is <b>not commutative</b>: drawing red over green gives a different color from green over red. That is why translucent surfaces must be drawn <b>after</b> all opaque ones and sorted <b>back to front</b>. The z-buffer adds a second problem: if a translucent surface writes depth, a translucent surface drawn later but lying behind it fails the depth test and disappears. The common recipe is: draw opaque objects with depth writes on, then call <code>gl.depthMask(false)</code> (keep the depth <i>test</i>, stop depth <i>writes</i>) and draw the translucent objects back to front.</p>
<p>Additive blending (<code>ONE, ONE</code>) is order independent because addition commutes, which is why it is popular for glows and particles, but it can only brighten.</p>
<h2>Try this</h2><ul>
<li>With the standard function, switch between back-to-front and front-to-back and compare the readout: same three quads, different final color.</li>
<li>Choose front-to-back with depthMask on (unchecked box): the nearest quad writes depth, so the quads behind it are rejected where they overlap. Check "depthMask(false)" to stop that.</li>
<li>Choose <code>ONE, ONE</code>: the order no longer matters (look at the numbers), but colors quickly saturate.</li>
<li>Set every alpha to 1: the standard function becomes plain replacement and only the nearest quad is visible at the center (when drawn last).</li></ul>
<h2>Exam connection</h2>
<p>Expect to evaluate $C = \alpha_s C_s + (1-\alpha_s)C_d$ for given numbers, to explain why draw order matters for blending, why opaque objects are drawn first, and what <code>gl.depthMask(false)</code> changes. Know the calls <code>gl.enable(gl.BLEND)</code> and <code>gl.blendFunc</code>.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = L.context(canvas, { alpha: false }); // no destination alpha: the page never shows through
      let dirty = true;
      const cam = L.orbit(canvas, { yaw: 20, pitch: 12, dist: 4.5 }, () => (dirty = true));
      const prog = L.program(gl, VS, FS);
      const cross = L.program(gl, CROSS_VS, CROSS_FS);
      const bufs = [], vaos = [];
      function makeMesh(mesh) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        bufs.push(L.attribute(gl, prog, 'aPosition', mesh.positions, 3), L.attribute(gl, prog, 'aNormal', mesh.normals, 3));
        gl.bindVertexArray(null); vaos.push(vao); return { vao, count: mesh.count };
      }
      const cubeMesh = makeMesh(L.meshes.cube(1.2)), quadMesh = makeMesh(L.meshes.plane(1.8, 1.8));
      const crossVao = gl.createVertexArray(); gl.bindVertexArray(crossVao);
      bufs.push(L.attribute(gl, cross, 'aPosition', [-1, 0, 1, 0, 0, -1, 0, 1], 2)); gl.bindVertexArray(null); vaos.push(crossVao);

      const quads = [
        { name: 'red', color: [0.95, 0.15, 0.15], alpha: 0.5, pos: [-0.2, 0.15, 0.5] },
        { name: 'green', color: [0.1, 0.85, 0.25], alpha: 0.5, pos: [0.2, -0.15, 0.0] },
        { name: 'blue', color: [0.2, 0.35, 1.0], alpha: 0.5, pos: [0.0, 0.2, -0.5] },
      ];
      const S = { blend: true, func: FUNCS[0][0], order: 'b2f', noDepthWrite: true, cube: true };
      const set = (k) => (v) => { S[k] = v; dirty = true; };

      ui.checkbox(panel, 'gl.enable(gl.BLEND)', S.blend, set('blend'));
      ui.select(panel, 'gl.blendFunc(S, D)', FUNCS, S.func, set('func'));
      ui.select(panel, 'Draw order of the translucent quads', [['b2f', 'Back to front (correct)'], ['f2b', 'Front to back'], ['fixed', 'Fixed: red, green, blue']], S.order, set('order'));
      ui.checkbox(panel, 'gl.depthMask(false) for translucent pass', S.noDepthWrite, set('noDepthWrite'));
      ui.checkbox(panel, 'Draw opaque cube', S.cube, set('cube'));
      quads.forEach((q) => ui.slider(panel, { label: `α ${q.name} (z = ${q.pos[2]})`, min: 0, max: 1, step: 0.01, value: q.alpha }, (v) => { q.alpha = v; dirty = true; }));
      ui.html(panel, '<span style="font-size:13px;color:var(--muted)">Drag to orbit, wheel to zoom. The white cross is the pixel analysed below.</span>');

      gl.enable(gl.DEPTH_TEST);
      let lastSize = '';
      const stop = L.loop(() => {
        const aspect = L.resize(canvas, gl);
        const size = canvas.width + 'x' + canvas.height; if (size !== lastSize) { lastSize = size; dirty = true; }
        if (!dirty) return; // redraw only when something changed (each frame reads pixels back)
        dirty = false;
        const eye = cam.eye();
        const V = m4.lookAt(eye, [0, 0, 0], [0, 1, 0]), P = m4.perspective(45, aspect, 0.1, 50);
        const cx = Math.floor(canvas.width / 2), cy = Math.floor(canvas.height / 2);
        const px = new Uint8Array(4);
        const read = () => { gl.readPixels(cx, cy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [px[0] / 255, px[1] / 255, px[2] / 255, 1]; };

        gl.disable(gl.BLEND); gl.depthMask(true);
        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(prog.program);
        gl.uniformMatrix4fv(prog.uniform('uProjection'), false, P);
        const drawMesh = (mesh, model, color, lit) => {
          const mv = m4.mul(V, model);
          gl.uniformMatrix4fv(prog.uniform('uModelView'), false, mv);
          gl.uniformMatrix3fv(prog.uniform('uNormalMatrix'), false, m4.normalMatrix(mv));
          gl.uniform4fv(prog.uniform('uColor'), color); gl.uniform1i(prog.uniform('uLit'), lit ? 1 : 0);
          gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        };
        // 1) opaque pass
        if (S.cube) drawMesh(cubeMesh, m4.mul(m4.translate(0, 0, -2.0), m4.rotateY(30), m4.rotateX(20)), [0.85, 0.75, 0.55, 1], true);
        const rows = [];
        let cd = read();
        rows.push(`background${S.cube ? ' + opaque cube' : ''}: C_d = ${fc(cd)}`);

        // 2) translucent pass, sorted by eye-space depth (more negative z = farther)
        const withZ = quads.map((q) => ({ q, z: m4.apply(V, [...q.pos, 1])[2] }));
        if (S.order === 'b2f') withZ.sort((a, b) => a.z - b.z); else if (S.order === 'f2b') withZ.sort((a, b) => b.z - a.z);
        const [sf, df] = S.func.split(',');
        if (S.blend) { gl.enable(gl.BLEND); gl.blendFunc(gl[sf], gl[df]); }
        gl.depthMask(!S.noDepthWrite);
        for (const { q } of withZ) {
          const cs = [...q.color, q.alpha];
          drawMesh(quadMesh, m4.translate(...q.pos), cs, false);
          const after = read();
          // does the center ray (eye -> origin) pass through this quad?
          const dir = v3.norm(v3.scale(eye, -1)), t = (q.pos[2] - eye[2]) / dir[2], hit = v3.add(eye, v3.scale(dir, t));
          const covers = Math.abs(hit[0] - q.pos[0]) <= 0.9 && Math.abs(hit[1] - q.pos[1]) <= 0.9;
          const Sf = S.blend ? factor(sf, cs, cd) : [1, 1, 1, 1], Df = S.blend ? factor(df, cs, cd) : [0, 0, 0, 0];
          const pred = [0, 1, 2].map((i) => Math.min(1, Sf[i] * cs[i] + Df[i] * cd[i]));
          const changed = [0, 1, 2].some((i) => Math.abs(after[i] - cd[i]) > 1.5 / 255);
          const predChanges = [0, 1, 2].some((i) => Math.abs(pred[i] - cd[i]) > 1.5 / 255);
          let line = `${q.name.padEnd(5)} C_s = ${fc(cs.slice(0, 3))}, α = ${q.alpha.toFixed(2)}\n`;
          if (!covers) line += '      does not cover the center pixel';
          else if (!changed && predChanges) line += '      REJECTED by the depth test (something nearer already wrote depth)';
          else if (S.blend && S.func === 'SRC_ALPHA,ONE_MINUS_SRC_ALPHA')
            line += `      C = αC_s + (1-α)C_d\n        = ${q.alpha.toFixed(2)}·${fc(cs)} + ${(1 - q.alpha).toFixed(2)}·${fc(cd)}\n        = ${fc(pred)}   read back ${fc(after)}`;
          else line += `      C = S·C_s + D·C_d with S = ${S.blend ? sf : 'ONE (blending off)'}, D = ${S.blend ? df : 'ZERO'}\n        = ${fc(pred)}   read back ${fc(after)}`;
          rows.push(line);
          cd = after;
        }
        gl.depthMask(true); gl.disable(gl.BLEND);
        // crosshair (not part of the analysis: drawn after the last read)
        gl.disable(gl.DEPTH_TEST); gl.useProgram(cross.program);
        gl.uniform2f(cross.uniform('uScale'), 14 / canvas.width, 14 / canvas.height);
        gl.bindVertexArray(crossVao); gl.drawArrays(gl.LINES, 0, 4); gl.bindVertexArray(null); gl.enable(gl.DEPTH_TEST);

        info.innerHTML = `<pre style="${MONO}">Center pixel, in drawing order (${S.order === 'b2f' ? 'back to front' : S.order === 'f2b' ? 'front to back' : 'fixed order'}):
${rows.join('\n')}</pre><pre class="code" data-lang="javascript" style="font-size:12px">// opaque objects first, depth writes on
gl.depthMask(true);  drawCube();
// translucent objects
${S.blend ? `gl.enable(gl.BLEND);\ngl.blendFunc(gl.${sf}, gl.${df});` : 'gl.disable(gl.BLEND);'}
gl.depthMask(${!S.noDepthWrite});
${withZ.map(({ q }) => `drawQuad(${q.name});`).join(' ')}
gl.depthMask(true);</pre>`;
      });
      function fc(c) { return '(' + [0, 1, 2].map((i) => c[i].toFixed(3)).join(', ') + ')'; }

      return () => {
        stop(); cam.dispose();
        bufs.forEach((b) => b && gl.deleteBuffer(b)); vaos.forEach((v) => gl.deleteVertexArray(v));
        gl.deleteProgram(prog.program); gl.deleteProgram(cross.program);
      };
    },
  });
})();
