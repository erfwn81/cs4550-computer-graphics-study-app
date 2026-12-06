# CS4550 Computer Graphics: curriculum coverage checklist

This checklist maps every chapter of the course textbook (Angel & Shreiner, *Interactive Computer Graphics with WebGL*, Chapters 1-7) to:

* **Professor emphasis**: which real assessments tested the topic (weekly Canvas quizzes, Exam 1 of Oct 8, Practice Exam 1, Practice Exam 2).
* **Site coverage**: the existing notes deck in `js/data/notes.js`, the number of questions in the data files, the planned lecture page (`#/lectures/chN`) and the planned lab demo (`#/lab/<id>`).

Status legend: **Covered** = notes plus real and generated practice; **Thin** = mentioned in notes or a few generated items only; **Gap** = no real or generated practice yet; **Text only** = in the textbook but never tested and low priority.

Question counts come from loading `js/data/quizzes.js`, `exams.js`, `generated.js`, `finals.js` and `final.js` with Node. Topic-level counts use each question's `topic` key exactly. Subtopic counts in the chapter tables are keyword matches on question text, options and code (approximate, shown as `real / generated`).

## 1. Course schedule (verified against the quizzes)

| Weeks | Planned | What the quizzes actually covered | Verdict |
|---|---|---|---|
| 1-2 | Ch. 1 | Week 1: applications, framebuffer, rasterization vs shading, CPU/GPU, first WebGL facts. Week 2: pinhole camera, focal length, display technologies, synthetic camera, clipping, double buffering, plus `gl.bindBuffer` (Ch. 2). | Agrees; Ch. 2 starts in Week 2. |
| 2-4 | Ch. 2 | Week 3: shaders and qualifiers, primitives (strip/fan), default view volume, viewport. Week 4: color models (2.5), gasket program (2.8), pipeline order, 3-D gasket hidden-surface removal (2.10.3). | Agrees. |
| 4-5 | Ch. 3 | Week 4: requestAnimFrame, double buffering, input devices, setTimeout. Week 5: menus, keyboard codes, mouse to clip coordinates, picking. | Agrees. |
| 5-6 | Ch. 4 | Week 5 Q5, Q9-Q11: affine maps, convex hull, affine sums, frames. Week 6: transformations, rotating cube, drawElements, column-major matrices. | Agrees; Ch. 4 starts mid Week 5. |
| 7 | Exam 1 | Real midterm Oct 8 (31 items, Ch. 1-4); Practice Exam 1 before it. No Week 7 quiz. | Agrees. |
| 8-9 | Ch. 5 | Week 8: classical views, camera as rigid body, lookAt, perspective vs frustum, normalization. Week 9 Q1, Q2, Q9: z-buffer, mesh display and polygon offset (5.8-5.9). | Agrees; the end of Ch. 5 shares Week 9 with Ch. 6. |
| 9-10 | Ch. 6 | Week 9: light sources, Phong, Blinn-Phong, attenuation. Week 10 Q3-Q5: sphere normals, flat/Phong shading. | Agrees. |
| 10-14 | Ch. 7 | Week 10 Q1, Q2, Q6-Q11: buffers (7.1), pipelines merging, readPixels, mapping methods. Week 11: texture coordinates, texImage2D, mipmaps, moire, cube maps. No quiz printouts for Weeks 12-13. Week 14: bump mapping (7.8). | Agrees, with one correction: **Ch. 7 starts in Week 10**, overlapping the end of Ch. 6. |

Corrected schedule: Ch. 1 Weeks 1-2; Ch. 2 Weeks 2-4; Ch. 3 Weeks 4-5; Ch. 4 Weeks 5-6; Exam 1 Week 7; Ch. 5 Weeks 8-9; Ch. 6 Weeks 9-10; Ch. 7 Weeks 10-14 (texture from Week 10, environment maps Week 11, bump mapping Week 14).

## 2. Question counts per topic key

| Topic | Weekly quizzes | Real exams (Exam 1, PE1, PE2) | Generated sets (midterm A-B, finals A-G) | New final drills | Total | Notes deck |
|---|---|---|---|---|---|---|
| intro | 11 | 4 | 7 | 0 | 22 | intro |
| pipeline | 5 | 7 | 8 | 1 | 21 | intro |
| webgl | 7 | 6 | 11 | 6 | 30 | webgl |
| shaders | 7 | 10 | 11 | 5 | 33 | shaders |
| primitives | 4 | 7 | 7 | 1 | 19 | webgl |
| interaction | 11 | 6 | 11 | 2 | 30 | interaction |
| geometry | 6 | 4 | 10 | 2 | 22 | geometry |
| transforms | 9 | 20 | 25 | 4 | 58 | transforms |
| viewing | 8 | 6 | 16 | 4 | 34 | webgl, viewing |
| projection | 6 | 1 | 22 | 7 | 36 | projection |
| hsr | 4 | 2 | 16 | 3 | 25 | hsr |
| lighting | 9 | 7 | 35 | 15 | 66 | lighting |
| shading | 2 | 3 | 17 | 6 | 28 | shading |
| buffers | 7 | 0 | 5 | 3 | 15 | interaction, texture |
| texture | 14 | 9 | 30 | 10 | 63 | texture |
| envmap | 3 | 0 | 11 | 3 | 17 | envbump |
| bump | 6 | 4 | 8 | 3 | 21 | envbump |
| **Total** | **119** | **96** | **250** | **75** | **540** | |

The `cheatsheet` notes deck (orders, counting, matrix recognition, instructor-key items, lighting formulas, traps) spans all topics. The final-exam center (`window.FINAL` in `js/data/final.js`) adds a 16-section study guide, 61 formulas, 79 API entries and 60 true/false traps.

## 3. Chapter-by-chapter checklist

Columns: **Emphasis** (evidence from real assessments), **Notes** (deck id), **Qs** (approximate keyword matches, real / generated), **Lecture** (planned `#/lectures/chN` page and suggested section), **Lab** (planned demo id), **Status**.

### Chapter 1: Graphics Systems and Models (Weeks 1-2, midterm)

| Section | Topics and subtopics | Emphasis | Notes | Qs | Lecture | Lab | Status |
|---|---|---|---|---|---|---|---|
| 1.1 Applications | display of information, design, simulation and animation, user interfaces; games vs movies (time vs realism) | Week 1 Q1, Q8, Q9 | intro | 3 / 0 | ch1 | - | Covered |
| 1.2.1 Pixels and the framebuffer | pixel, raster, framebuffer, resolution, depth; rasterization definition | Week 1 Q2; Exam 1 Q6, Q7; PE1 Q24 | intro | 15 / 15 (with 7.1) | ch1 | raster | Covered |
| 1.2.2 CPU and GPU | GPU cores, GPUs not always faster, shaders on the GPU | Week 1 Q1 (II), Q5, Q7 | intro | 3 / 1 | ch1 | pipeline | Covered |
| 1.2.3 Output devices | CRT, shadow mask, flat panels (LED, LCD, plasma use a 2-D grid), refresh | Week 2 Q3 | intro | 2 / 2 | ch1 | raster | Covered |
| 1.2.4 Input devices | overview (details in Ch. 3) | - | interaction | see 3.4 | ch1 | input | Covered |
| 1.3 Images: physical and synthetic | objects and viewers, light and images, imaging models, ray tracing, global illumination | - | intro | 1 / 2 | ch1 | - | Text only |
| 1.4.1 Pinhole camera | similar triangles, projection (x/z, y/z), focal length, angle of view | Week 2 Q2, Q6 | intro | 3 / 2 | ch1 | camera | Covered |
| 1.4.2 Human visual system | rods, cones, tristimulus color | - | intro (Displays & color) | 0 / 0 | ch1 | color | Text only |
| 1.5 Synthetic-camera model | center of projection, projection plane, clipping window; camera location = lens center | Week 2 Q1 (II), Q9 | intro | 2 / 4 | ch1 | camera | Covered |
| 1.6 Programmer's interface | pen-plotter model, 3-D APIs (objects, viewer, lights, materials), modeling-rendering paradigm | - | intro | 0 / 0 | ch1 | - | Text only |
| 1.7 Graphics architectures | display processors, pipeline architecture, vertex processing, clipping and primitive assembly, rasterization, fragment processing | Week 1 Q11; Week 3 Q11; Week 4 Q3; Exam 1 Q9, Q16; PE1 Q21; PE2 Q23, Q24 | intro | 10 / 8 | ch1 | pipeline | Covered |
| 1.7 Immediate vs retained mode | which is faster, bus usage | Week 2 Q8; Exam 1 Q17; PE1 Q11 | intro | 5 / 2 | ch1 | pipeline | Covered |
| 1.8 Programmable pipelines | vertex and fragment shaders (2 programmable stages) | Week 3 Q11 | intro, shaders | 2 / 2 | ch1 | pipeline | Covered |
| 1.9 Performance characteristics | front end vs back end, fill rate | - | - | 0 / 0 | ch1 | - | Text only |
| 1.10 OpenGL versions and WebGL | OpenGL ES, WebGL 1 vs 2, browsers and HTML5 | Week 1 Q5 (I) | intro | 1 / 1 | ch1 | - | Covered |

### Chapter 2: Graphics Programming (Weeks 2-4, midterm)

| Section | Topics and subtopics | Emphasis | Notes | Qs | Lecture | Lab | Status |
|---|---|---|---|---|---|---|---|
| 2.1-2.2 Sierpinski gasket, 2-D programming | random point algorithm, `push`, arrays of points | Week 4 Q2; PE1 Q22 | webgl | 2 / 2 | ch2 | gasket | Covered |
| 2.3 WebGL API | function groups, pipeline and state machine vs data flow, OpenGL vs WebGL, coordinate systems | Week 3 Q4 (II) | webgl | 2 / 3 | ch2 | coords | Covered |
| 2.4.1-2.4.3 Polygons, triangulation | simple, convex, planar polygons; why triangles | Exam 1 Q23 | webgl | 2 / 1 | ch2 | primitives | Covered |
| 2.4.2 Primitive types | POINTS, LINES, LINE_STRIP, LINE_LOOP, TRIANGLES, STRIP, FAN; counts; sphere = strips + fans | Week 3 Q5, Q6; Exam 1 Q13; PE1 Q1, Q2; PE2 Q28-Q30 | webgl | 8 / 6 | ch2 | primitives | Covered |
| 2.4.4 Text | stroke vs raster text | - | - | 0 / 0 | ch2 | - | Text only |
| 2.4.5 Vertex attributes | color, normal, texture coordinate per vertex | PE2 Q24 | shaders | 2 / 3 | ch2 | primitives | Covered |
| 2.5 Color | RGB additive, CMY subtractive, color tables (indexed color), setting colors | Week 4 Q1 | intro | 1 / 1 | ch2 | color | Thin |
| 2.6 Viewing | orthographic default view, 2-D viewing, default view volume | Week 3 Q3; Exam 1 Q24 | webgl | 4 / 3 | ch2 | coords | Covered |
| 2.7 Control functions | HTML canvas, aspect ratio, viewports, `window.onload` | Week 1 Q4 (II); Week 3 Q10; Week 4 Q10; Exam 1 Q2; PE1 Q7, Q8, Q20 | webgl | 7 / 17 | ch2 | coords | Covered |
| 2.8 Gasket program | sending data to the GPU (createBuffer, bindBuffer, bufferData), vertex attribute setup, initShaders, render | Week 2 Q7, Q10; Exam 1 Q20, Q27; PE2 Q27 | webgl | 8 / 11 | ch2 | gasket, shader-editor | Covered |
| 2.8.3-2.8.4 Vertex and fragment shaders | `#version 300 es`, in/out/uniform, precision, naming convention | Week 1 Q6; Week 3 Q1, Q2, Q7-Q9; Exam 1 Q4, Q10, Q11, Q22, Q26; PE1 Q15-Q17, Q19; PE2 Q21, Q22, Q31 | shaders | 23 / 39 | ch2 | shader-editor | Covered |
| 2.9 Polygons and recursion | subdivision of triangles | Week 4 Q12 | webgl | 1 / 1 | ch2 | gasket | Covered |
| 2.10 3-D gasket | 3-D points, polygons in 3-D, hidden-surface removal (depth test) | Week 4 Q11, Q12 | webgl, hsr | 2 / 4 | ch2 | gasket, zbuffer | Covered |

### Chapter 3: Interaction and Animation (Weeks 4-5, midterm)

| Section | Topics and subtopics | Emphasis | Notes | Qs | Lecture | Lab | Status |
|---|---|---|---|---|---|---|---|
| 3.1 Animation | rotating square, display process, double buffering, timers, requestAnimationFrame | Week 2 Q4; Week 4 Q5, Q8, Q9; Week 5 Q1; PE1 Q10; Exam 1 Q31 | interaction | 11 / 3 | ch3 | input | Covered |
| 3.2-3.3 Interaction, input devices | physical vs logical view | Exam 1 Q18 (1) | interaction | 3 / 2 | ch3 | input | Covered |
| 3.4.1-3.4.4 Physical devices | keyboard codes, mouse, trackball, data tablet (absolute), touch screens, joystick, spaceball | Week 4 Q6, Q7 | interaction | 2 / 0 | ch3 | input | Thin |
| 3.4.5-3.4.6 Logical devices, input modes | request, sample, event mode; event mode scales | Exam 1 Q18; PE1 Q18 | interaction | 3 / 2 | ch3 | input | Covered |
| 3.4.7 Clients and servers | browser as client | - | - | 0 / 0 | ch3 | - | Text only |
| 3.5 Event-driven input | listeners, buttons, menus (select/option), key codes, sliders | Week 5 Q2, Q6; Exam 1 Q30, Q31 | interaction | 5 / 3 | ch3 | input | Covered |
| 3.6 Position input | window to clip coordinates, y flip, bufferSubData | Week 5 Q3, Q7, Q8; PE1 Q3 | interaction | 3 / 5 | ch3 | input, coords | Covered |
| 3.7 Window events | resize, reshape and aspect ratio | - | - | 0 / 1 | ch3 | coords | Gap |
| 3.8 Gesture and touch | touch events, multi-touch | - | - | 0 / 0 | ch3 | input | Gap (low) |
| 3.9 Picking | color picking with readPixels, bounding boxes | Week 5 Q4 | interaction | 1 / 2 | ch3 | input | Covered |
| 3.10-3.11 Building models interactively, design | polygon program, interface design | - | - | 0 / 0 | ch3 | input | Text only |

### Chapter 4: Geometric Objects and Transformations (Weeks 5-6, midterm and final)

| Section | Topics and subtopics | Emphasis | Notes | Qs | Lecture | Lab | Status |
|---|---|---|---|---|---|---|---|
| 4.1 Scalars, points, vectors | coordinate-free geometry, vector and affine spaces, lines, affine sums, convexity, dot and cross products, planes | Week 5 Q9, Q10; Week 6 Q5; Exam 1 Q8; PE1 Q6 | geometry | 7 / 7 | ch4 | coords | Covered |
| 4.2 3-D primitives | curves, surfaces, volumes; why triangles | - | geometry | 0 / 1 | ch4 | primitives | Thin |
| 4.3 Coordinate systems and frames | basis vs frame, representations, change of coordinate systems and frames, homogeneous coordinates | Week 5 Q11; Week 6 Q6; Exam 1 Q5; PE1 Q5, Q23; PE2 Q12 | geometry | 10 / 4 | ch4 | coords | Covered (change-of-frame computations Thin) |
| 4.4 Frames in WebGL | object, world, eye, clip, NDC, window | Exam 1 Q1 | viewing | 7 / 16 | ch4 / ch5 | coords | Covered |
| 4.5 Matrix and vector types | MV.js, row vs column major, flatten | Week 6 Q11 | transforms | 4 / 9 | ch4 | transforms | Covered |
| 4.6 Colored cube | faces, inward/outward faces (right-hand rule), data structures, color interpolation, drawElements, primitive restart | Week 6 Q3, Q4, Q7, Q9, Q10; PE2 Q26 | geometry, transforms | 9 / 10 | ch4 | transforms | Covered (primitive restart Gap) |
| 4.7 Affine transformations | preserve lines; linear + translation | Week 5 Q5; Week 6 Q6 | transforms | 3 / 4 | ch4 | transforms | Covered |
| 4.8-4.9 Translation, rotation, scaling, shear (homogeneous) | matrices, inverses, reflection as negative scale, shear by cot | Week 6 Q1, Q2; Exam 1 Q12, Q21, Q28; PE1 Q12, Q13, Q26; PE2 Q32, Q35 | transforms | 25 / 20 | ch4 | transforms | Covered |
| 4.10 Concatenation | order of composition, rotation about a fixed point, general rotation, instance transformation, rotation about an arbitrary axis | Week 6 Q12; Exam 1 Q15, Q29; PE1 Q4, Q14, Q25 | transforms | 11 / 15 | ch4 | composite | Covered (arbitrary axis Gap) |
| 4.11 Transformation matrices in WebGL | current transformation matrices, MV.js functions, order | Week 8 Q6 | transforms | 4 / 6 | ch4 | composite | Covered |
| 4.12 Spinning the cube | uniform matrices, theta uniform | Week 6 Q4, Q7 | transforms | 3 / 2 | ch4 | transforms | Covered |
| 4.13 Smooth rotations | incremental rotation | - | - | 0 / 0 | ch4 | - | Gap (low) |
| 4.15 3-D interfaces | areas of the screen, virtual trackball, quaternions | - | - | 0 / 0 | ch4 | - | Gap (textbook only) |
| Rigid body vs affine properties | distances and angles preserved, commuting | Exam 1 Q19, Q25; PE2 Q33; Week 8 Q2 | transforms | 5 / 5 | ch4 | transforms | Covered |

### Chapter 5: Viewing (Weeks 8-9, final)

| Section | Topics and subtopics | Emphasis | Notes | Qs | Lecture | Lab | Status |
|---|---|---|---|---|---|---|---|
| 5.1 Classical and computer viewing | orthographic, axonometric (isometric, dimetric, trimetric), oblique, one/two/three-point perspective | Week 8 Q1, Q8 | viewing | 2 / 7 | ch5 | projection | Covered |
| 5.2 Viewing with a computer | positioning the camera vs specifying the projection | - | viewing | - | ch5 | camera | Covered |
| 5.3 Positioning the camera | object to camera frame, two viewing APIs, lookAt (n, u, v), camera as rigid body | Week 8 Q2, Q4, Q5, Q9; PE2 Q6, Q9 | viewing | 5 / 14 | ch5 | camera | Covered |
| 5.4.1-5.4.4 Parallel projections | orthogonal projection, ortho(), projection normalization (T then S), orthogonal projection matrices | Week 8 Q11; PE2 Q8 | projection | 5 / 11 | ch5 | projection | Covered |
| 5.4.5 Oblique projections | shear plus orthographic | - | projection | 0 / 2 | ch5 | projection | Thin |
| 5.4.6 Interactive viewer | moving the camera with sliders | - | - | 0 / 0 | ch5 | camera | Text only |
| 5.5-5.6 Perspective projections | simple perspective, perspective vs frustum | Week 8 Q3, Q7, Q10; PE2 Q10 (II) | projection | 4 / 10 | ch5 | projection | Covered |
| 5.7 Perspective projection matrices | perspective normalization, z non-linearity, NDC, clip coordinates | Exam 1 Q5 (B); PE1 Q23; PE2 Q37 (1) | projection | 7 / 16 | ch5 | projection, zbuffer | Covered |
| 5.8 Hidden-surface removal | object vs image space, z-buffer, painter's algorithm, culling | Week 4 Q11; Week 9 Q2, Q9; Exam 1 Q3 | hsr | 6 / 26 | ch5 | zbuffer | Covered (culling and painter's real 0, generated only) |
| 5.9 Displaying meshes | meshes as surfaces, polygon offset, walking through a scene | Week 9 Q1; PE2 Q11 (I) | hsr | 4 / 3 | ch5 | zbuffer | Covered |
| 5.10-5.11 Projections and shadows, shadow maps | projected shadows with a projection matrix, shadow maps | - | - | 0 / 1 | ch5 | - | Gap (textbook only) |

### Chapter 6: Lighting and Shading (Weeks 9-10, final)

| Section | Topics and subtopics | Emphasis | Notes | Qs | Lecture | Lab | Status |
|---|---|---|---|---|---|---|---|
| 6.1 Light and matter | specular, diffuse, translucent surfaces; rendering equation idea | - | lighting | 0 / 2 | ch6 | lighting | Thin |
| 6.2 Light sources | color sources, ambient, point (inverse square), spotlights, distant sources, area sources | Week 9 Q7, Q10, Q11; PE2 Q9, Q11 (II) | lighting | 5 / 9 | ch6 | lighting | Covered |
| 6.3 Phong lighting model | ambient, diffuse (Lambert), specular (shininess), attenuation, modified (Blinn-Phong) model | Week 9 Q3, Q5, Q6, Q8; Week 10 Q4; PE2 Q7, Q10 (I), Q17, Q18, Q37 (2) | lighting | 14 / 32 | ch6 | lighting | Covered |
| 6.4 Computation of vectors | normals (plane, sphere, parametric), angle of reflection, halfway vector | Week 9 Q4; PE2 Q16, Q25 | lighting | 4 / 6 | ch6 | lighting | Covered |
| 6.5 Polygonal shading | flat, smooth and Gouraud, Phong shading; Mach bands | Week 10 Q5; PE2 Q13-Q15 | shading | 4 / 15 | ch6 | shading | Covered |
| 6.6 Sphere by recursive subdivision | tetrahedron, normalize midpoints, true vs face normals | Week 10 Q3 | shading | 1 / 4 | ch6 | shading | Covered |
| 6.7 Specifying lighting parameters | light and material properties, products | Week 9 Q5 | lighting | 1 / 10 | ch6 | lighting | Covered |
| 6.8 Implementing a lighting model | in the application, efficiency, lighting in the vertex shader, normal matrix | - | lighting | 0 / 5 | ch6 | shading | Thin (normal matrix generated only) |
| 6.9-6.10 Shading the sphere, per-fragment lighting | Gouraud vs per-fragment shaders | Week 10 Q5 (I) | shading | 1 / 9 | ch6 | shading | Covered |
| 6.11 Nonphotorealistic shading | cartoon (toon) shading | - | - | 0 / 0 | ch6 | - | Gap (textbook only) |
| 6.12 Global illumination | ray tracing, radiosity | - | intro | 1 / 2 | ch6 | - | Text only |

### Chapter 7: Texture Mapping (Weeks 10-14, final)

| Section | Topics and subtopics | Emphasis | Notes | Qs | Lecture | Lab | Status |
|---|---|---|---|---|---|---|---|
| 7.1 Buffers | n x m x k buffers, depth and precision, color/depth/stencil, readPixels, GPU memory | Week 10 Q1, Q2, Q8, Q9; PE2 Q27 | texture | 15 / 15 | ch7 | raster | Covered |
| 7.2 Digital images | image arrays, formats, loading images | - | texture | 0 / 2 | ch7 | texture | Thin |
| 7.3 Mapping methods | texture, bump, environment (reflection) mapping; pipeline merge (instructor key: Rasterizer) | Week 10 Q6, Q10, Q11; Week 11 Q3; Week 14 Q6; PE2 Q34, Q38 | texture | 11 / 14 | ch7 | pipeline, texture | Covered |
| 7.4 Two-dimensional texture mapping | texture coordinates, texels, inverse mapping, two-step mapping (cylinder, sphere, box; three second-step methods), parametric equations | Week 11 Q1, Q2; PE2 Q1, Q19, Q20 | texture | 7 / 10 | ch7 | texture | Covered |
| 7.5.1-7.5.2 Texture objects, image array | createTexture, bindTexture, texImage2D parameters | Week 11 Q4 | texture | 1 / 6 | ch7 | texture | Covered |
| 7.5.3 Texture coordinates and samplers | samplers in the fragment shader, vertex shader passes coordinates | Week 11 Q12, Q13; PE2 Q4, Q21, Q22 | texture | 8 / 12 | ch7 | texture, shader-editor | Covered |
| 7.5.4 Texture sampling | magnification/minification, NEAREST/LINEAR, mipmapping, aliasing, moire, wrap modes | Week 11 Q6-Q8; PE2 Q2 | texture | 8 / 20 | ch7 | texture | Covered (wrap modes generated only) |
| 7.5.5 Working with texture coordinates | modulating texture by vertex color, checkerboards | Week 11 Q5 | texture | 2 / 4 | ch7 | texture | Covered |
| 7.5.6 3-D texture mapping | sampler3D, volume data | Week 10 Q11 (distractor only) | - | 1 / 0 | ch7 | - | Gap (low) |
| 7.5.7 Multitexturing | texture units, activeTexture, several samplers | - | - | 0 / 5 | ch7 | multitex | Thin |
| 7.6-7.7 Environment maps, reflection map example | cube maps, six images, face selection, reflect(), samplerCube, limitations, sphere maps | Week 11 Q9-Q11 | envbump | 4 / 11 | ch7 | cubemap | Covered |
| 7.8 Bump mapping | perturbed normals, displacement function, tangent space, normal maps, per-fragment shaders, orange example | Week 10 Q10; Week 14 Q1-Q5; PE2 Q3, Q5, Q36, Q39 | envbump | 10 / 12 | ch7 | bump | Covered (normal maps and tangent space generated only) |
| Blending and compositing (outside this chapter text) | alpha, blendFunc, order dependence | - | - | 0 / 1 (+2 drills) | ch7 (appendix) | blending | Thin, lower emphasis |

## 4. Professor emphasis summary for the final

Based on Practice Exam 2 (the final review, 39 items) and the post-midterm quizzes:

1. **Texture mapping** (PE2: 9 items; Week 10-11: 13 items). Pipeline merge at the Rasterizer, texImage2D, filters and mipmaps, two-step mapping, shader qualifier errors.
2. **Lighting** (PE2: 7; Week 9-10: 9). Phong terms, reflection vector, Blinn-Phong in the specular term, shininess, light location puzzle.
3. **Bump mapping** (PE2: 4; Week 14: 5; Week 10: 1).
4. **Shading** (PE2: 3; Week 10: 2).
5. **Cumulative repeats**: transformations (PE2 Q12, Q32, Q33, Q35), pipeline order (PE2 Q23), primitives (PE2 Q28-Q30), qualifiers (PE2 Q31).
6. **Viewing and projection**: camera basis calculation (PE2 Q6), normalization (PE2 Q8), clip vs NDC (PE2 Q37).

Midterm-only topics with no PE2 items: interaction (Ch. 3) and introductory material (Ch. 1 applications, displays, color).

## 5. Identified gaps (little or no practice yet)

| Gap | Textbook section | Current practice | Suggested fix |
|---|---|---|---|
| Change of frames / change of basis computations | 4.3.2-4.3.5 | no real items, almost no generated | 2-3 worked examples in `#/lectures/ch4`, coords lab exercise |
| Rotation about an arbitrary axis | 4.10.4 | none | lecture example; composite lab preset |
| Primitive restart | 4.6.8 | none | one sentence and one practice item in ch4 |
| Quaternions, virtual trackball, incremental rotation | 4.13, 4.15 | none | short, clearly marked as lower emphasis |
| Oblique projections | 5.4.5 | 2 generated | ch5 example with the shear matrix |
| Projected shadows and shadow maps | 5.10-5.11 | 1 generated | ch5 section, optional |
| Back-face culling and painter's algorithm | 5.8 | 0 real, 19 generated | already drilled; add a zbuffer lab toggle |
| Normal matrix | 6.8 | 0 real, 5 generated (+1 drill) | shading lab: non-uniform scale demo |
| Nonphotorealistic shading | 6.11 | none | one paragraph in ch6 |
| Wrap modes and texture units / multitexturing | 7.5.4, 7.5.7 | 0 real, about 14 generated | texture and multitex labs |
| 3-D textures | 7.5.6 | none | brief mention in ch7 |
| Normal maps and tangent space | 7.8.1-7.8.2 | 0 real, about 11 generated | bump lab with the decode step |
| Window events, gesture and touch | 3.7-3.8 | none | brief mention in ch3 |
| Text, color tables | 2.4.4, 2.5.2 | none | brief mention in ch2 |
| Blending and compositing | not in the course chapter text | 1 generated (+2 drills) | blending lab; mark as lower emphasis |

## 6. Textbook-only or lower-emphasis topics

Never tested in any real assessment and not stressed in the course: 1.3 imaging models (beyond rasterization vs ray tracing), 1.4.2 human visual system, 1.6 programmer's interface and pen-plotter model, 1.9 performance characteristics, 2.4.4 text, 2.5.2 color tables, 3.4.7 clients and servers, 3.7 window events, 3.8 gesture and touch, 3.10-3.11 building models interactively and interface design, 4.13 smooth rotations, 4.15 virtual trackball and quaternions, 5.4.6 interactive viewer, 5.9.3 walking through a scene, 5.10-5.11 shadows, 6.11 nonphotorealistic shading, 6.12 global illumination, 7.2 digital image formats, 7.5.6 3-D textures, blending.

Study these only after the high-priority list in Section 4.
