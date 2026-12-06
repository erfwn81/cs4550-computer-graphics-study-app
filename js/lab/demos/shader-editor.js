/* Graphics Lab demo: live GLSL ES 3.00 shader editor (Chapters 2 and 6).
   Edit the vertex and fragment shader, compile, and see compile/link errors from the info log.
   The last program that compiled keeps running while the current text has errors. */
(function () {
  'use strict';
  const { m4, ui } = LabCore;

  // fixed attribute locations, bound before linking so every program sees the same VAO layout
  const ATTRIBS = { aPosition: 0, aNormal: 1, aUV: 2, aColor: 3 };

  const VS_COLOR = `#version 300 es
in vec3 aPosition;
in vec3 aColor;
uniform mat4 uModelView;
uniform mat4 uProjection;
out vec3 vColor;

void main() {
  vColor = aColor;
  gl_Position = uProjection * uModelView * vec4(aPosition, 1.0);
}`;
  const PRESETS = {
    color: {
      name: 'Per-vertex color (cube)', geo: 'cube', vs: VS_COLOR,
      fs: `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 fColor;

void main() {
  fColor = vec4(vColor, 1.0);
}`,
    },
    solid: {
      name: 'Solid color', geo: 'cube',
      vs: `#version 300 es
in vec3 aPosition;
uniform mat4 uModelView;
uniform mat4 uProjection;

void main() {
  gl_Position = uProjection * uModelView * vec4(aPosition, 1.0);
}`,
      fs: `#version 300 es
precision mediump float;
uniform vec4 uColor;  // declared but never set by the demo, so it would be (0,0,0,0)
out vec4 fColor;

void main() {
  fColor = vec4(1.0, 0.55, 0.1, 1.0);
}`,
    },
    uv: {
      name: 'UV gradient (texture coordinates)', geo: 'cube',
      vs: `#version 300 es
in vec3 aPosition;
in vec2 aUV;
uniform mat4 uModelView;
uniform mat4 uProjection;
out vec2 vUV;

void main() {
  vUV = aUV;
  gl_Position = uProjection * uModelView * vec4(aPosition, 1.0);
}`,
      fs: `#version 300 es
precision mediump float;
in vec2 vUV;
uniform float uTime;
out vec4 fColor;

void main() {
  // u -> red, v -> green; a moving 8x8 checker on top
  float check = mod(floor(vUV.x * 8.0) + floor(vUV.y * 8.0 + uTime), 2.0);
  fColor = vec4(vUV, 0.25 + 0.25 * check, 1.0);
}`,
    },
    diffuse: {
      name: 'Diffuse (Lambert) lighting', geo: 'cube',
      vs: `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
uniform mat4 uModelView;
uniform mat4 uProjection;
out vec3 vN;   // normal in eye coordinates

void main() {
  // mat3(uModelView) is fine here: rotation + translation only
  vN = mat3(uModelView) * aNormal;
  gl_Position = uProjection * uModelView * vec4(aPosition, 1.0);
}`,
      fs: `#version 300 es
precision mediump float;
in vec3 vN;
out vec4 fColor;

const vec3 L  = normalize(vec3(1.0, 1.0, 2.0)); // light direction (eye coords)
const vec3 kd = vec3(0.3, 0.6, 1.0);            // diffuse color
const vec3 ka = vec3(0.08);                     // ambient term

void main() {
  vec3 N = normalize(vN);
  float diff = max(dot(N, L), 0.0);
  fColor = vec4(ka + kd * diff, 1.0);
}`,
    },
    time: {
      name: 'Full-screen quad with uTime', geo: 'quad',
      vs: `#version 300 es
in vec3 aPosition;   // quad corners in [-1,1]
out vec2 vPos;

void main() {
  vPos = aPosition.xy;
  gl_Position = vec4(aPosition.xy, 0.0, 1.0);  // already clip coords
}`,
      fs: `#version 300 es
precision mediump float;
uniform float uTime;
uniform vec2 uResolution;
out vec4 fColor;

void main() {
  // pixel -> centered coords, aspect corrected
  vec2 p = (2.0 * gl_FragCoord.xy - uResolution) / uResolution.y;
  float r = length(p);
  float rings = 0.5 + 0.5 * sin(20.0 * r - 3.0 * uTime);
  vec3 col = mix(vec3(0.1, 0.2, 0.5), vec3(1.0, 0.8, 0.3), rings);
  fColor = vec4(col * smoothstep(1.4, 0.2, r), 1.0);
}`,
    },
    error: {
      name: 'Broken shader (see the error log)', geo: 'cube', vs: VS_COLOR,
      fs: `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 fColor;

void main() {
  vec3 c = vColor * 0.5   // error 1: missing semicolon
  fColor = vec4(c, 1.0);
  fColor.a = alpha;       // error 2: undeclared identifier
}`,
    },
  };

  LabCore.register({
    id: 'shader-editor',
    title: 'Live GLSL shader editor',
    chapter: 6,
    topics: ['shaders', 'webgl', 'lighting'],
    supplemental: false,
    summary: 'Edit a vertex and a fragment shader (GLSL ES 3.00), compile them live, and read the compiler\'s error log; presets cover color, texture coordinates and diffuse lighting.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>The two text boxes hold the source of a vertex shader and a fragment shader. <b>Compile</b> runs the same steps every WebGL program uses: <code>gl.shaderSource</code>, <code>gl.compileShader</code> for both shaders, then <code>gl.attachShader</code>, <code>gl.linkProgram</code>. If a step fails, the text from <code>gl.getShaderInfoLog</code> or <code>gl.getProgramInfoLog</code> is shown under the editor, with the offending source line, and the last working program keeps drawing.</p>
<p>Available inputs:</p>
<ul>
<li>Attributes: <code>in vec3 aPosition</code>, <code>in vec3 aNormal</code>, <code>in vec2 aUV</code>, <code>in vec3 aColor</code> (bound to locations 0 to 3).</li>
<li>Uniforms: <code>float uTime</code> (seconds), <code>vec2 uResolution</code> (drawing-buffer size in pixels), <code>mat4 uModelView</code> (a rotating cube 3.2 units in front of the camera), <code>mat4 uProjection</code> (<code>perspective(45, aspect, 0.1, 100)</code>).</li>
<li>Geometry: a unit cube (36 vertices, 6 faces) or a full-screen quad.</li>
</ul>
<h2>The math</h2>
<p>The vertex shader must write the clip-space position <code>gl_Position</code> $= P\cdot MV\cdot p$. Any <code>out</code> variable it writes is interpolated across the triangle and arrives in the fragment shader as the <code>in</code> variable with the same name and type. The fragment shader writes the color to its own <code>out vec4</code> (here <code>fColor</code>). In GLSL ES 3.00 the fragment shader must declare a default float precision, for example <code>precision mediump float;</code>.</p>
<p>Diffuse (Lambert) term: $I_d = k_d L_d \max(\mathbf{l}\cdot\mathbf{n}, 0)$ with unit vectors $\mathbf l$ toward the light and normal $\mathbf n$ in the same (eye) frame.</p>
<h2>Try this</h2>
<ul>
<li>In the per-vertex color preset, change <code>vColor</code> to <code>1.0 - vColor</code> in the fragment shader.</li>
<li>Diffuse preset: set <code>L</code> to <code>vec3(0,0,1)</code>; then move the normalization into the vertex shader only and compare.</li>
<li>Delete <code>precision mediump float;</code> from a fragment shader and read the error.</li>
<li>Rename the <code>out</code> in the vertex shader but not the <code>in</code> in the fragment shader: compilation succeeds but <b>linking</b> fails.</li>
<li>Full-screen quad: replace <code>sin(20.0 * r - 3.0 * uTime)</code> with a function of <code>p.x</code> and <code>p.y</code>.</li>
</ul>
<h2>Exam connection</h2>
<p>Know the GLSL ES 3.00 syntax (<code>#version 300 es</code> on the first line, <code>in</code>/<code>out</code>, <code>uniform</code>, a user-declared fragment output) versus the older ES 1.00 syntax (<code>attribute</code>, <code>varying</code>, <code>gl_FragColor</code>); the difference between attributes (per vertex), uniforms (per draw call) and varyings (interpolated); and the compile, attach, link, use sequence including where error logs come from.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = LabCore.context(canvas);
      gl.enable(gl.DEPTH_TEST);

      // ---------------- geometry: cube and full-screen quad with all four attributes
      function makeVao(mesh, colors) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const bufs = [];
        const put = (loc, data, size) => { const b = gl.createBuffer(); bufs.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(loc); };
        put(ATTRIBS.aPosition, mesh.positions, 3); put(ATTRIBS.aNormal, mesh.normals, 3); put(ATTRIBS.aUV, mesh.uvs, 2); put(ATTRIBS.aColor, colors, 3);
        gl.bindVertexArray(null);
        return { vao, bufs, count: mesh.count };
      }
      const cubeMesh = LabCore.meshes.cube(1);
      const cube = makeVao(cubeMesh, cubeMesh.positions.map((v) => v + 0.5)); // color = position mapped to [0,1]^3
      const quadMesh = LabCore.meshes.plane(2, 2);
      const quad = makeVao(quadMesh, new Float32Array([0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0]));

      // ---------------- compile & link with readable errors
      function compileShader(type, src) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(s) || 'unknown error'; gl.deleteShader(s); return { error: annotate(log, src) }; }
        return { shader: s };
      }
      // add the source line after every "ERROR: 0:<line>:" message
      function annotate(log, src) {
        const lines = src.split('\n');
        return log.trim().split('\n').map((l) => { const m = /ERROR:\s*\d+:(\d+):/.exec(l); return m && lines[+m[1] - 1] != null ? `${l}\n    ${m[1]} | ${lines[+m[1] - 1].trim()}` : l; }).join('\n');
      }
      function build(vsSrc, fsSrc) {
        const v = compileShader(gl.VERTEX_SHADER, vsSrc), f = compileShader(gl.FRAGMENT_SHADER, fsSrc);
        const errs = [];
        if (v.error) errs.push('Vertex shader:\n' + v.error);
        if (f.error) errs.push('Fragment shader:\n' + f.error);
        if (errs.length) { if (v.shader) gl.deleteShader(v.shader); if (f.shader) gl.deleteShader(f.shader); return { error: errs.join('\n\n') }; }
        const p = gl.createProgram(); gl.attachShader(p, v.shader); gl.attachShader(p, f.shader);
        for (const [n, loc] of Object.entries(ATTRIBS)) gl.bindAttribLocation(p, loc, n);
        gl.linkProgram(p); gl.deleteShader(v.shader); gl.deleteShader(f.shader); // flagged for deletion; freed with the program
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const log = gl.getProgramInfoLog(p); gl.deleteProgram(p); return { error: 'Link:\n' + (log || 'unknown error').trim() }; }
        // list active uniforms and attributes for the info panel
        const uni = [], att = [];
        for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) uni.push(gl.getActiveUniform(p, i).name);
        for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) att.push(gl.getActiveAttrib(p, i).name);
        const loc = {}; ['uTime', 'uResolution', 'uModelView', 'uProjection'].forEach((n) => (loc[n] = gl.getUniformLocation(p, n)));
        return { program: p, loc, uni, att };
      }

      const st = { preset: 'color', geo: 'cube', auto: true, paused: false, time: 0, cur: null, status: '' };

      // ---------------- UI
      const styleEl = document.createElement('style');
      styleEl.textContent = '.se-ta{white-space:pre;overflow:auto;tab-size:2;min-height:190px!important;resize:vertical}.se-ok{color:var(--good);font-size:13px}';
      panel.appendChild(styleEl);
      ui.select(panel, 'Preset', Object.entries(PRESETS).map(([k, p]) => [k, p.name]), st.preset, (v) => loadPreset(v));
      const geoSel = ui.select(panel, 'Geometry', [['cube', 'Cube (36 vertices)'], ['quad', 'Full-screen quad (6 vertices)']], st.geo, (v) => { st.geo = v; });
      const mkTA = (label) => { const l = ui.html(panel, `<div style="font-size:14px;margin-bottom:4px">${label}</div><textarea class="se-ta" spellcheck="false" wrap="off" aria-label="${label}"></textarea>`); return l.querySelector('textarea'); };
      const vsTA = mkTA('Vertex shader'), fsTA = mkTA('Fragment shader');
      const row = ui.html(panel, ''); row.className = 'row'; row.style.gap = '8px'; row.style.alignItems = 'center';
      const compileBtn = ui.button(row, 'Compile (Ctrl+Enter)', () => compile()); compileBtn.classList.remove('small');
      ui.checkbox(panel, 'Auto-compile after a pause in typing', true, (v) => { st.auto = v; });
      ui.checkbox(panel, 'Pause time (uTime)', false, (v) => { st.paused = v; });
      const status = ui.html(panel, '');

      function loadPreset(k) {
        const p = PRESETS[k]; st.preset = k; vsTA.value = p.vs; fsTA.value = p.fs; st.geo = p.geo;
        geoSel.el.querySelector('select').value = p.geo; compile();
      }
      function compile() {
        const r = build(vsTA.value, fsTA.value);
        if (r.error) {
          status.innerHTML = `<div class="lab-err"></div><div class="meta" style="font-size:12.5px">${st.cur ? 'Still showing the last program that compiled.' : 'Nothing to draw yet.'}</div>`;
          status.querySelector('.lab-err').textContent = r.error; // textContent: the log may contain < and >
          return false;
        }
        if (st.cur) gl.deleteProgram(st.cur.program);
        st.cur = r;
        status.innerHTML = `<div class="se-ok">Compiled and linked at ${new Date().toLocaleTimeString()}.</div><div class="meta" style="font-size:12.5px">Active attributes: ${r.att.join(', ') || 'none'}<br>Active uniforms: ${r.uni.join(', ') || 'none'}</div>`;
        return true;
      }

      // auto-compile 700 ms after the last keystroke; Tab inserts two spaces; Ctrl/Cmd+Enter compiles
      let timer = 0;
      const onInput = () => { clearTimeout(timer); if (st.auto) timer = setTimeout(compile, 700); };
      const onKey = (e) => {
        e.stopPropagation();
        if (e.key === 'Tab') { e.preventDefault(); const t = e.target, s = t.selectionStart; t.setRangeText('  ', s, t.selectionEnd, 'end'); onInput(); }
        else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); clearTimeout(timer); compile(); }
      };
      [vsTA, fsTA].forEach((t) => { t.addEventListener('input', onInput); t.addEventListener('keydown', onKey); });

      // ---------------- render loop
      let last = 0, lastInfo = -1;
      function frame(t) {
        const dt = t - last; last = t; if (!st.paused) st.time += dt;
        const aspect = LabCore.resize(canvas, gl);
        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const MV = m4.mul(m4.translate(0, 0, -3.2), m4.rotateY(st.time * 40), m4.rotateX(st.time * 25));
        const P = m4.perspective(45, aspect, 0.1, 100);
        const c = st.cur;
        if (c) {
          gl.useProgram(c.program);
          if (c.loc.uTime) gl.uniform1f(c.loc.uTime, st.time);
          if (c.loc.uResolution) gl.uniform2f(c.loc.uResolution, canvas.width, canvas.height);
          if (c.loc.uModelView) gl.uniformMatrix4fv(c.loc.uModelView, false, MV);
          if (c.loc.uProjection) gl.uniformMatrix4fv(c.loc.uProjection, false, P);
          const g = st.geo === 'quad' ? quad : cube;
          gl.bindVertexArray(g.vao); gl.drawArrays(gl.TRIANGLES, 0, g.count); gl.bindVertexArray(null);
        }
        // refresh the uniform readout a few times per second
        if (Math.floor(t * 4) !== lastInfo) {
          lastInfo = Math.floor(t * 4);
          info.innerHTML = `<div style="font-family:ui-monospace,monospace;font-size:12.5px">uTime = ${st.time.toFixed(2)} &nbsp; uResolution = (${canvas.width}, ${canvas.height}) &nbsp; draw: gl.drawArrays(gl.TRIANGLES, 0, ${(st.geo === 'quad' ? quad : cube).count})</div>
            <div class="row" style="gap:16px;flex-wrap:wrap">${ui.matrix(MV, 'uModelView')}${ui.matrix(P, 'uProjection')}</div>`;
        }
      }
      const stop = LabCore.loop(frame);
      loadPreset(st.preset);

      return () => {
        stop(); clearTimeout(timer);
        [cube, quad].forEach((g) => { g.bufs.forEach((b) => gl.deleteBuffer(b)); gl.deleteVertexArray(g.vao); });
        if (st.cur) gl.deleteProgram(st.cur.program);
      };
    },
  });
})();
