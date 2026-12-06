/* Graphics Lab demo (Ch. 7): multitexturing with two texture units and several combine modes. */
(function () {
  'use strict';
  const L = window.LabCore;
  const { m4, ui } = L;

  const VS = `#version 300 es
in vec4 aPosition;
in vec3 aNormal;
in vec2 aTexCoord;
uniform mat4 uModelView, uProjection;
uniform mat3 uNormalMatrix;
out vec2 vTexCoord;
out vec3 vPos;
out vec3 vN;
void main() {
  vec4 p = uModelView * aPosition;
  vPos = p.xyz; vN = uNormalMatrix * aNormal; vTexCoord = aTexCoord;
  gl_Position = uProjection * p;
}`;
  const FS = `#version 300 es
precision highp float;
in vec2 vTexCoord;
in vec3 vPos;
in vec3 vN;
uniform sampler2D uTex0;   // reads texture unit 0 (uniform1i(loc, 0))
uniform sampler2D uTex1;   // reads texture unit 1 (uniform1i(loc, 1))
uniform bool uUse0, uUse1;
uniform vec2 uScale;       // uv scale for each layer
uniform int uMode;         // 0 multiply, 1 add, 2 mix, 3 lit texture
uniform float uMix;
uniform vec4 uLightPos;
out vec4 fColor;
void main() {
  vec4 off = (uMode == 1) ? vec4(0.0, 0.0, 0.0, 1.0) : vec4(1.0);   // a switched-off layer is neutral
  vec4 c0 = uUse0 ? texture(uTex0, vTexCoord * uScale.x) : off;
  vec4 c1 = uUse1 ? texture(uTex1, vTexCoord * uScale.y) : off;
  if (uMode == 0) fColor = c0 * c1;
  else if (uMode == 1) fColor = vec4(min(c0.rgb + c1.rgb, 1.0), 1.0);
  else if (uMode == 2) fColor = mix(c0, c1, uMix);
  else {
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    vec3 l = normalize(uLightPos.xyz - vPos), v = normalize(-vPos);
    vec3 r = 2.0 * dot(l, n) * n - l;
    float d = max(dot(l, n), 0.0);
    float s = d > 0.0 ? pow(max(dot(r, v), 0.0), 40.0) : 0.0;
    fColor = vec4((0.15 + 0.85 * d) * c0.rgb * c1.rgb + 0.5 * s, 1.0);  // (ambient + diffuse) x texture + specular
  }
}`;

  const GLSL_LINE = [
    'fColor = texture(uTex0, st0) * texture(uTex1, st1);          // modulate',
    'fColor = vec4(min(c0.rgb + c1.rgb, 1.0), 1.0);                // add (then clamp)',
    'fColor = mix(texture(uTex0, st0), texture(uTex1, st1), t);  // (1-t)c0 + t c1',
    'fColor = vec4((ka + kd*max(dot(l,n),0.0)) * c0.rgb * c1.rgb + ks*spec, 1.0); // lit',
  ];

  // two extra procedural images for the second layer (original, generated here)
  function lightMap(size = 256) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    const grd = g.createRadialGradient(size * 0.5, size * 0.5, size * 0.05, size * 0.5, size * 0.5, size * 0.7);
    grd.addColorStop(0, '#fffbe6'); grd.addColorStop(0.5, '#a89f8a'); grd.addColorStop(1, '#1a1a22');
    g.fillStyle = grd; g.fillRect(0, 0, size, size); return c;
  }
  function grime(size = 256) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, size, size);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(70,55,40,${0.05 + rnd() * 0.12})`; g.beginPath(); g.arc(rnd() * size, rnd() * size, 4 + rnd() * 26, 0, 2 * Math.PI); g.fill(); }
    return c;
  }

  L.register({
    id: 'multitex',
    title: 'Multitexturing with Two Texture Units',
    chapter: 7,
    topics: ['texture', 'shaders', 'lighting'],
    supplemental: false,
    summary: 'Bind two textures to units 0 and 1, sample both in one fragment shader, and combine them by multiply, add, mix or lighting.',
    explain: String.raw`<h2>What you are seeing</h2>
<p>One object, two textures. Texture A is bound to texture unit 0 and texture B to unit 1. The fragment shader declares two <code>sampler2D</code> uniforms; a sampler's value is the <b>unit number</b>, not the texture object, so the application sets them with <code>gl.uniform1i(locA, 0)</code> and <code>gl.uniform1i(locB, 1)</code>. The panel below the canvas shows the setup code and the GLSL line that combines the two colors.</p>
<h2>The math</h2>
<p>With $c_0 = $ <code>texture(uTex0, st)</code> and $c_1 = $ <code>texture(uTex1, st)</code>, each component in $[0,1]$:</p>
<ul><li>Multiply (modulate): $c = c_0 c_1$, which can only darken, ideal for light maps and grime.</li>
<li>Add: $c = \min(c_0 + c_1, 1)$, which can only brighten and saturates to white.</li>
<li>Mix: $c = (1-t)c_0 + t\,c_1$, a linear blend.</li>
<li>Lit texture: $c = (k_a + k_d\max(l\cdot n,0))\,c_0c_1 + k_s\max(r\cdot v,0)^{\alpha}$, the texture replaces the material's diffuse color while the highlight stays white.</li></ul>
<h2>Try this</h2><ul>
<li>Choose bricks + light map with Multiply: the light map darkens the bricks like baked lighting.</li>
<li>Switch to Add and notice how quickly bright areas saturate to white.</li>
<li>Change the uv scale of layer B only: each layer can have its own texture coordinates.</li>
<li>Use "lit texture" on the sphere and orbit: the texture is modulated by the Phong diffuse term.</li></ul>
<h2>Exam connection</h2>
<p>Know the WebGL 2 calls: <code>gl.activeTexture(gl.TEXTURE1)</code> selects the unit that the next <code>bindTexture</code> affects; samplers are set with <code>uniform1i</code> to the unit index. Be ready to write the one-line GLSL combine for modulate or mix, and to explain that texturing happens in fragment processing, after rasterization.</p>`,

    mount(stage) {
      const { canvas, panel, info } = stage;
      const gl = L.context(canvas);
      const cam = L.orbit(canvas, { yaw: 30, pitch: 18, dist: 3.4 });
      const prog = L.program(gl, VS, FS);
      const bufs = [], vaos = [];
      function makeMesh(mesh) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        bufs.push(L.attribute(gl, prog, 'aPosition', mesh.positions, 3), L.attribute(gl, prog, 'aNormal', mesh.normals, 3), L.attribute(gl, prog, 'aTexCoord', mesh.uvs, 2));
        gl.bindVertexArray(null); vaos.push(vao); return { vao, count: mesh.count };
      }
      const meshes = { quad: makeMesh(L.meshes.plane(2, 2)), cube: makeMesh(L.meshes.cube(1.4)), sphere: makeMesh(L.meshes.sphere(1, 32, 48)) };
      const sources = { bricks: () => L.images.bricks(256), checker: () => L.images.checker(256, 8), uvGrid: () => L.images.uvGrid(256), stripes: () => L.images.stripes(256, 16), light: () => lightMap(256), grime: () => grime(256) };
      const S = { obj: 'cube', a: 'bricks', b: 'light', use0: true, use1: true, mode: 0, mix: 0.5, s0: 1, s1: 1 };
      const tex = [null, null];
      function setTex(i, kind) { if (tex[i]) gl.deleteTexture(tex[i]); tex[i] = L.texture(gl, sources[kind]()); }
      setTex(0, S.a); setTex(1, S.b);

      const names = [['bricks', 'Bricks'], ['checker', 'Checkerboard'], ['uvGrid', 'uv grid'], ['stripes', 'Stripes'], ['light', 'Light map (radial)'], ['grime', 'Grime / dirt']];
      ui.select(panel, 'Object', [['quad', 'Quad'], ['cube', 'Cube'], ['sphere', 'Sphere']], S.obj, (v) => (S.obj = v));
      ui.html(panel, '<strong>Layer A: TEXTURE0</strong>');
      ui.select(panel, 'Image A', names, S.a, (v) => { S.a = v; setTex(0, v); showCode(); });
      ui.checkbox(panel, 'Use layer A', S.use0, (v) => { S.use0 = v; showCode(); });
      ui.slider(panel, { label: 'uv scale A', min: 0.5, max: 4, step: 0.1, value: S.s0 }, (v) => (S.s0 = v));
      ui.html(panel, '<strong>Layer B: TEXTURE1</strong>');
      ui.select(panel, 'Image B', names, S.b, (v) => { S.b = v; setTex(1, v); showCode(); });
      ui.checkbox(panel, 'Use layer B', S.use1, (v) => { S.use1 = v; showCode(); });
      ui.slider(panel, { label: 'uv scale B', min: 0.5, max: 4, step: 0.1, value: S.s1 }, (v) => (S.s1 = v));
      ui.html(panel, '<strong>Combine</strong>');
      ui.select(panel, 'Mode', [['0', 'Multiply (modulate)'], ['1', 'Add'], ['2', 'Mix'], ['3', 'Lit texture (Phong x texture)']], '0', (v) => { S.mode = +v; showCode(); });
      ui.slider(panel, { label: 'Mix factor t', min: 0, max: 1, step: 0.01, value: S.mix }, (v) => { S.mix = v; showCode(); });

      function showCode() {
        info.innerHTML = `<pre class="code" data-lang="javascript" style="font-size:12px">// setup (once per frame or whenever bindings change)
gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA); // ${S.a}
gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB); // ${S.b}
gl.uniform1i(gl.getUniformLocation(program, "uTex0"), 0);
gl.uniform1i(gl.getUniformLocation(program, "uTex1"), 1);${S.mode === 2 ? `\ngl.uniform1f(tLoc, ${S.mix.toFixed(2)});` : ''}

// fragment shader (GLSL ES 3.00)${!S.use0 || !S.use1 ? `\n// layer ${!S.use0 ? 'A' : 'B'} off: replaced by ${S.mode === 1 ? '0 (neutral for add)' : '1 (neutral for multiply)'}` : ''}
${GLSL_LINE[S.mode]}</pre>`;
      }
      showCode();

      gl.enable(gl.DEPTH_TEST);
      const stop = L.loop(() => {
        const aspect = L.resize(canvas, gl);
        gl.clearColor(0.043, 0.055, 0.1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const V = m4.lookAt(cam.eye(), [0, 0, 0], [0, 1, 0]);
        gl.useProgram(prog.program);
        gl.uniformMatrix4fv(prog.uniform('uModelView'), false, V);
        gl.uniformMatrix4fv(prog.uniform('uProjection'), false, m4.perspective(45, aspect, 0.1, 50));
        gl.uniformMatrix3fv(prog.uniform('uNormalMatrix'), false, m4.normalMatrix(V));
        gl.uniform4fv(prog.uniform('uLightPos'), m4.apply(V, [3, 4, 5, 1]));
        // texture unit 0 and texture unit 1
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]);
        gl.uniform1i(prog.uniform('uTex0'), 0);
        gl.uniform1i(prog.uniform('uTex1'), 1);
        gl.uniform1i(prog.uniform('uUse0'), S.use0 ? 1 : 0); gl.uniform1i(prog.uniform('uUse1'), S.use1 ? 1 : 0);
        gl.uniform2f(prog.uniform('uScale'), S.s0, S.s1);
        gl.uniform1i(prog.uniform('uMode'), S.mode); gl.uniform1f(prog.uniform('uMix'), S.mix);
        const m = meshes[S.obj]; gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.count); gl.bindVertexArray(null);
        gl.activeTexture(gl.TEXTURE0);
      });

      return () => {
        stop(); cam.dispose();
        tex.forEach((t) => t && gl.deleteTexture(t));
        bufs.forEach((b) => b && gl.deleteBuffer(b)); vaos.forEach((v) => gl.deleteVertexArray(v));
        gl.deleteProgram(prog.program);
      };
    },
  });
})();
