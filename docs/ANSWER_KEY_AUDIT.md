# Answer-key audit: weekly quizzes and exams

Scope: every item in `js/data/quizzes.js` and `js/data/exams.js` was re-read against the textbook chapter text (Angel & Shreiner, Ch. 1-7), the Canvas quiz printouts (Weeks 1-6, 8-11, 14), the Practice Exam 1 and Practice Exam 2 printouts, and the question archive. Focus: items with `lowConfidence`, items with a wrong Canvas `pick`, and items whose key does not come from Canvas grading. **No data file was changed**; this document only records findings and recommendations.

## How the keys can be checked

* **Graded quizzes (Weeks 1-6, 8-11).** The printouts keep the score of every question but not the option that was selected. A full score confirms that whatever was selected was correct; a zero confirms only that the selection was wrong. The per-question scores were compared with the `pick` fields:

  | Quiz | Score | Zero-score questions in printout | Items with `pick` in data | Consistent? |
  |---|---|---|---|---|
  | Week 1 | 90/100 | Q1 | Q1 | yes |
  | Week 2 | 80/100 | Q1, Q3 | Q1, Q3 | yes |
  | Week 3 | 100/100 | none | none | yes |
  | Week 4 | 100/110 | Q6 | Q6 | yes |
  | Week 5 | 110/110 | none | none | yes |
  | Week 6 | 120/120 | none | none | yes |
  | Week 8 | 110/110 | none | none | yes |
  | Week 9 | 100/110 | Q1 | Q1 | yes |
  | Week 10 | 90/110 | Q5, Q7 | Q5, **Q6**, Q7 | **no (Q6)** |
  | Week 11 | 110/130 | Q4, Q5 | Q4, Q5 | yes |

* **Week 14 quiz.** The printout is an unsubmitted attempt ("Quiz saved"), so none of its six keys is confirmed by Canvas.
* **Practice Exam 2.** Every question is "Unanswered" with 0 points, so no PE2 key is confirmed by Canvas; all PE2 keys are reasoned from the textbook and the course quizzes. (Free-response Q31 shows the expected answers uniform, out, in.)
* **Exam 1.** The keys come from the question archive, which states that its answers are study explanations, not an official key.
* **Practice Exam 1.** Free-response items use the instructor solutions quoted in the data; multiple-choice items match Exam 1 and the archive.

## Findings

### 1. Week 10 Q6: pipeline merge. Key kept (Rasterizer); `pick` field contradicts the printout

* **Current key:** Rasterizer (index 5). `pick: 0` (Fragment processor) with an explanation saying Canvas marked Fragment processor wrong.
* **Conclusion:** Keep **Rasterizer** (instructor-key decision). However, the printout shows **Question 6: 10 / 10 pts** and a total of 90/110, which is exactly the two zero-score items Q5 and Q7. So the Week 10 Q6 answer was graded correct, and the claim that "Fragment processor was marked wrong" is not supported by the printout. The archive's suggested answer for this item was "Fragment processor"; if that was the option submitted, Canvas accepted it. The printout does not show which option was selected, so this cannot be settled from the files.
* **Evidence:** Week 10 printout scores; textbook Section 7.4 states that the pixel pipeline "merges with fragment processing after rasterization" (Figure 7.12); the course key decisions list Week 10 Q6 = Rasterizer, Practice Exam 2 Q34 = Rasterizer.
* **Recommendation:** Remove `pick: 0` from Week 10 Q6 (it shows a false "you picked" hint). Reword the explanation to: "Course key: Rasterizer. The current textbook text describes the merge at fragment processing after rasterization; on this professor's exams answer Rasterizer." Make the same wording change in the explanations of PE2 Q34 and Week 14 Q6, which repeat the "marked wrong" claim.

### 2. Week 10 Q5: flat vs Phong shading statement pair. Key kept (TT)

* **Current key:** TT; `pick` TF (zero score, consistent).
* **Conclusion:** Keep TT. Statement I is clearly true (flat: once per triangle; Phong shading: once per fragment). Statement II ("Smooth shading requires interpolation of normals to vertices") is awkward English; read as "smooth shading needs a normal at each vertex, obtained by averaging/interpolating the face normals there", it is true (textbook 6.5.2: vertex normals as the normalized average of the adjacent face normals). Canvas rejected TF, which leaves TT, FT, FF; TT is the only one consistent with the textbook.
* **Recommendation:** None. Keep the explanation that names the course reading.

### 3. Week 10 Q7: texture-mapped scenes (low confidence). Key kept (TF)

* **Current key:** TF, `lowConfidence: true`; `pick` FT (zero score, consistent).
* **Conclusion:** Cannot be verified from text; the decision depends on two images that are not in the printout text. FT is ruled out by Canvas. TF is plausible (bowl of fruit from the texture-mapping lecture vs the plain geometric-model scene from the mapping-methods comparison).
* **Recommendation:** Keep TF and the low-confidence flag. Do not reuse this item in generated drills.

### 4. Week 9 Q1: broken mesh lines. Key kept (numerical errors)

* **Current key:** "Because of numerical errors in the GPU"; `pick` = no hidden-surface removal (zero score, consistent).
* **Conclusion:** Correct. Textbook 5.9.2: when edges are drawn after the filled triangles in the same plane, "numerical inaccuracies in the renderer" put parts of the edges behind the fill; polygon offset fixes it. HSR was in use in that example, so "no hidden-surface removal" is wrong, as Canvas confirmed.
* **Recommendation:** None.

### 5. Week 4 Q6: predecessor of touch screens. Key kept (Data Tablet)

* **Current key:** Data Tablet; `pick` Light Pen (zero score, consistent).
* **Conclusion:** Keep. Canvas rejected Light Pen. Of the remaining options (Track Ball, Space Ball, Data Tablet) only the data tablet is an absolute-position, surface-based device; textbook 3.4.3 groups data tablets, touch pads and touch screens together. Note that Sidebar 3.1 says tablet PCs mimic the original use of the light pen, which explains why Light Pen is tempting.
* **Recommendation:** Optionally add that sidebar remark to the explanation so students see why Light Pen was rejected anyway.

### 6. Week 11 Q4: texImage2D parameters. Key kept (FF)

* **Current key:** FF; `pick` FT (zero score, consistent).
* **Conclusion:** Keep (instructor-key decision). Statement I is false: the cube-map example in textbook 7.6-7.7 uses `gl.TEXTURE_CUBE_MAP_POSITIVE_X` and the other faces as the first argument. Statement II is false in WebGL 2, where the internal format (3rd) and the source format (7th) are independent (for example `gl.RGBA8` with `gl.RGBA`). In WebGL 1 the two had to match, which is why TF is the tempting answer.
* **Recommendation:** None.

### 7. Week 11 Q5: crate colors. Key kept (one texture combined with underlying colors)

* **Current key:** one texture map with underlying colors; `pick` two textures with underlying colors (zero score, consistent).
* **Conclusion:** Keep. One wood texture modulated by per-face vertex colors (`fColor = vColor * texture(...)`, textbook 7.5.3, where interpolated vertex colors multiply the texture values).
* **Recommendation:** None.

### 8. Week 2 Q1 and Q3. Keys kept (TT; 3)

* **Q1 (TT, pick FT):** Statement I ("WebGL provides access to the framebuffer through texture maps") follows the Chapter 7 introduction, where the application reaches the framebuffer directly and indirectly, and textures/render-to-texture are the indirect route. Canvas rejected FT; TT kept by decision.
* **Q3 (3, pick 2):** Textbook 1.2.3: LED, LCD and plasma panels all use the generic two-dimensional grid of Figure 1.12; a color CRT does not. Answer 3 is directly supported.
* **Recommendation:** None.

### 9. Week 14 quiz: keys not confirmed by Canvas

* **Q1 Both, Q2 TT, Q3 Green, Q4 fragment shader, Q5 programmable shaders:** consistent with textbook 7.3 (bump mapping works fragment by fragment, in the fragment shader) and 7.8 (real-time bump mapping needs programmable shaders; the orange example). Q1 and Q3 depend on images not present in the text printout.
* **Q6 F (low confidence):** depends on an architecture figure that is not in the printout. F follows the course merge key (Rasterizer) if the figure joins the pixel path at fragment processing.
* **Recommendation:** Add a note in the set subtitle or explanations that the Week 14 keys were not graded on Canvas. Keep Q6's low-confidence flag.

### 10. Practice Exam 2 Q1: two-step mapping (low confidence). Key kept (IV)

* **Current key:** IV, `lowConfidence: true`. No Canvas grading.
* **Conclusion:** Best supported. Textbook 7.4: two-step mapping "can be applied to surfaces defined in either geometric or parametric coordinates" (I false); the intermediate surfaces named are sphere, cylinder and box (II false, no tetrahedra); the second step uses normals or rays from the center, which depend on geometry (III false); the extra step adds work (V false).
* **Recommendation:** Keep the flag; IV is the only statement not contradicted by the text.

### 11. Practice Exam 2 Q19 and Q20: parametric surfaces

* **Q19 (D, low confidence):** Textbook 7.4 prints the cylinder as $x = r\cos 2\pi u$, $y = r\sin 2\pi u$, $z = v/h$, which is option D. Mathematically $z = v\,h$ (option E) spans the height h. The data notes that D/E were partly hidden in the printout and reconstructed. Keep D (follows the book), keep the flag.
* **Q20 (F):** The textbook prints the sphere as $y = r\sin(2\pi u)\cos(2\pi u)$, an obvious misprint for $\cos(2\pi v)$. Option F ($y = r\sin 2\pi u\cos 2\pi v$, $z = r\sin 2\pi u \sin 2\pi v$) is the corrected form and satisfies $x^2+y^2+z^2=r^2$. Keep F; optionally mention the misprint in the explanation in case a student compares with the book.

### 12. Practice Exam 2 Q6: camera basis (options reconstructed)

* **Current key:** A ($n = (-1,-1,-1)/\sqrt3$, $u = (-1,0,1)/\sqrt2$, $v = (-1,2,-1)/\sqrt6$).
* **Conclusion:** The printout shows only the letters A-D (the vectors were images), so the option text in the data was reconstructed. Arithmetic is correct for the convention $n = (at - eye)/|at - eye|$, $u = up \times n$, $v = n \times u$. Under the textbook convention ($n = (eye-at)/|eye-at|$) the basis would be $n = (1,1,1)/\sqrt3$, $u = (1,0,-1)/\sqrt2$, $v = (-1,2,-1)/\sqrt6$, which matches none of the reconstructed options.
* **Recommendation:** Keep A, and add one sentence to the explanation stating both conventions (the study guide in `js/data/final.js` already does this).

### 13. Practice Exam 2 Q21 and Q22: diffusion shader

* **Q21 (2 errors):** The two qualifier errors (`uniform vec2 fTexCoord` should be `in`, `in sampler2D` should be `uniform`) are clear. Under a strict GLSL ES 3.00 compiler, `texture2D` is not available either (the ES 3.00 function is `texture`), so the literal count is higher. The intended answer, matching the corrected shader shown in Q22, is 2. Keep 2; the explanation already mentions the texture2D point.
* **Q22 (3 true):** Statement I ("highp ... will prevent it from working on older mobile hardware") follows textbook 2.8.4 ("mediump guarantees that our shader will run on all implementations"). Strictly, any device that runs a `#version 300 es` shader must support highp in fragment shaders, so a purist could argue 2. Keep 3 as the course reading and consider marking the item `lowConfidence`.

### 14. Other Practice Exam 2 keys (not graded, checked against the text)

| Item | Key | Check |
|---|---|---|
| Q4 sampler provides access to texture object and parameters | True | Textbook 7.5.3 wording. Correct. |
| Q5 / Q39 bump mapping per vertex; sampler in rasterizer | False, False | Textbook 7.3: bump mapping processes each fragment; samplers are used in shaders. Correct. |
| Q7 brightest diffuse point at north pole | (0, 0, z), z > 2 | Diffuse peaks where l is parallel to n. Correct. |
| Q8 projection normalization: translation and scaling | correct | Textbook 5.4.3-5.4.4. |
| Q10 h in diffuse = Blinn-Phong; perspective not affine, not reversible, preserves lines | false, true | Blinn-Phong changes the specular term; projection onto a plane is singular but maps lines to lines. Correct (II is the simple projection, not the invertible normalization matrix). |
| Q11 polygon offset; near lights cheaper | true, false | Textbook 5.9.2; distant sources are cheaper (constant l). Correct. |
| Q13-Q15 shading | normals; vertex colors; Flat, Phong | Textbook 6.5. Correct. |
| Q34 merge point | Rasterizer | Instructor key; see Finding 1 about the explanation text. |
| Q38 GPU speed allows mipmapping; three mappings keep geometry simple | True, True | Textbook 7.5.4 (GPU speed and texture memory allow mipmapping) and 7.3 (all three keep geometric complexity low). Correct; the data explanation calls them "summary" statements, which is slightly off. |

### 15. Exam 1 keys from the archive (not official)

All 31 keys agree with the archive and with the textbook. Items worth a second look, all kept:

* **Q21 (Scaling, Scaling, Scaling):** A to C could also be described as a 180-degree rotation, but only the all-scaling option is consistent across all three pairs (reflections are negative scalings). Keep.
* **Q25 A (shearing from rotation and scaling, True):** Textbook Exercise 4.8 asks to derive the shear from rotations, translation and scaling; a shear equals rotation-scale-rotation. Keep True.
* **Q31 IV (render schedules requestAnimFrame after a delay, True):** The textbook rotating-square render uses `setTimeout(function () { requestAnimFrame(render); }, delay)`. Keep FT.
* **Q14 explanation** says "Your photo shows rasterization, texture selected". The photo is not in the repository, so this cannot be checked. Recommendation: drop that sentence or soften it.

### 16. Practice Exam 1

* **Q10 (4 statements true):** statement 1 ("both requestAnimFrame and setInterval provide a buffer swap") is true only under the course convention (the browser presents the canvas when the callback returns). The explanation already says so. Keep 4.
* **Q3** explanation notes an extra "-1" bug in line 10 of the listing; consistent with the archive. Keep.

## Summary of recommendations

| Priority | Item | Action |
|---|---|---|
| High | Week 10 Q6 | Remove `pick: 0`; reword "marked wrong" (printout shows 10/10). Same wording fix in PE2 Q34 and Week 14 Q6 explanations. Keep the Rasterizer key. |
| Medium | Week 14 (all) | Note that the keys were not graded on Canvas. |
| Medium | PE2 Q22 | Consider `lowConfidence: true` (highp argument). |
| Low | PE2 Q6 | Add both lookAt conventions to the explanation. |
| Low | PE2 Q20 | Mention the textbook misprint in the sphere equation. |
| Low | Week 4 Q6 | Mention the light-pen sidebar in the explanation. |
| Low | Exam 1 Q14 | Remove the unverifiable "your photo shows" sentence. |

No key was found to be wrong. All instructor-key decisions listed for the course (Week 10 Q6 Rasterizer, Week 4 Q6 Data Tablet, Week 9 Q1 numerical errors, Week 10 Q5 TT, Week 10 Q7 TF, Week 11 Q4 FF, Week 11 Q5 one texture with underlying colors, Week 2 Q1 TT, Week 2 Q3 3, PE2 Q34 Rasterizer, Week 14 Q6 F) are consistent with the available evidence, with the one data inconsistency noted in Finding 1.
