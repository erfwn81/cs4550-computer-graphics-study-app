# Chapter 6: Lighting and Shading

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Lighting and Shading

This lecture covers chapter six, lighting and shading, which is the core of weeks nine and ten and a large part of the final exam. Until now every triangle we drew had a color we picked by hand, so a sphere looked like a flat disk. Today we teach the computer how light interacts with surfaces, so that objects get bright sides, dark sides and shiny highlights. We will build the Phong reflection model one term at a time, look at its faster cousin, the Blinn-Phong model, and then decide where to evaluate it: once per triangle, once per vertex, or once per fragment. We finish with complete WebGL 2 shaders.

## 2. Roadmap

Here is the plan. We start with what physically happens when light hits a surface, and why we settle for a local approximation. Then we describe four kinds of light sources. The heart of the chapter is the Phong reflection model with its ambient, diffuse and specular terms, followed by the modified version that uses a halfway vector. Next we compute the vectors the model needs: normals for planes and spheres, and the mirror reflection direction. Then comes polygonal shading, where we compare flat, Gouraud and Phong shading, including the famous missing highlight problem. Finally we put everything into vertex and fragment shaders, with the normal matrix and eye coordinates.

## 3. Why shading matters

Why bother? Look at a photograph of a ball. It is not one uniform color. The side toward the lamp is bright, the far side is dark, and there is a small bright spot where the lamp is mirrored toward the camera. Those gradations are what your brain interprets as a round, three-dimensional shape. Without them, the orthographic image of a sphere is just a filled circle. To produce the gradations we need three ingredients. First, a description of the light sources: where they are and what color they are. Second, the material: how much red, green and blue a surface reflects and how shiny it is. Third, the geometry at each point, mostly the normal vector, which says which way the surface faces.

## 4. Light and matter: three kinds of surfaces

When light hits a surface, part of it is absorbed and the rest leaves again. Which wavelengths are absorbed decides the color: a red object under white light absorbs most of the green and blue. The way the reflected light leaves the surface puts materials into three groups. Specular surfaces are smooth and shiny. Most of the reflected light leaves close to the mirror direction, and a perfect mirror sends it in exactly one direction, where the angle of reflection equals the angle of incidence. Diffuse surfaces, like matte paint or chalk, are rough and scatter light equally in all directions, so they look equally bright from anywhere. Translucent surfaces, like glass and water, let some light pass through and bend it by refraction.

## 5. Local vs global illumination

Real light bounces from surface to surface forever. The limit of all those bounces is described by an integral equation called the rendering equation. It would give the correct brightness everywhere, but it cannot be solved exactly for general scenes, and numerical solutions are far too slow for interactive graphics. So we make a big simplification. A local model computes the color of a point from that point alone: its material, its normal, the light sources and the viewer. It never asks whether another object blocks the light or reflects into it. That is exactly what the pipeline wants, because every triangle can be shaded independently and in parallel. The price is that shadows, reflections of other objects and color bleeding are global effects that a local model cannot produce.

## 6. Light sources

A completely general light source, like a frosted bulb, emits different amounts of light from every point of its surface, in every direction, at every wavelength. To find what reaches a surface point we would have to integrate over the whole source. That integral is what makes general sources hard, and the week nine quiz asks you exactly that: are general light sources easy to work with? No. Instead, we use four simple source types that are cheap to evaluate and good enough for most scenes.

## 7. Four source types

Here they are. A point source sits at one position and emits equally in all directions. A spotlight is a point source whose light is restricted to a cone. A distant source is so far away that its rays arrive parallel, like sunlight. And ambient light is a uniform background level that is the same at every point and has no direction. Because human vision has three kinds of color receptors, every source is described by three intensities: red, green and blue. Every lighting formula you will see is evaluated three separate times, once per channel, and the channels never mix. When I write one scalar formula, read it as do this for red, then for green, then for blue.

## 8. Ambient light and point sources

Two of the four sources need a closer look before the formulas. Ambient light stands in for all the light that has bounced around a room many times. We pretend it reaches every point equally from every direction. One trap: ambient light is not independent of the light sources. It is the bounced light of those sources, so a red lamp in a white room gives a reddish ambient term, and if you switch the lamp off the ambient term disappears too. The week nine quiz tests exactly this. A point source spreads its energy over a sphere whose area grows with the square of the distance, so the light received falls off as one over d squared. That is the inverse square law from practice exam two. Pure inverse square lighting looks harsh in graphics, so we use a softer factor: one over a plus b d plus c d squared, with constant, linear and quadratic coefficients. With a and b zero and c one, it is the physical law. This factor multiplies only the diffuse and specular terms. Ambient light has no position, so distance means nothing for it. Quadratic, diffuse, specular is the week nine answer.

## 9. Spotlights: cutoff and falloff

A spotlight is a point source at the apex p s that only lights directions inside a cone around its axis l s. The half-angle of the cone is the cutoff theta. For a surface point, let s be the unit vector from the apex to the point, and phi the angle between s and the axis. If phi is bigger than theta, the point gets nothing. Inside the cone, real spotlights are brightest in the middle, so we multiply by cosine of phi raised to an exponent e. A larger e gives a tighter, more focused beam. Two practical notes. Cosine of phi is just the dot product of s and l s, which is cheap. And to test inside or outside, compare cosines instead of angles: inside means s dot l s is at least cosine theta.

## 10. Distant lights: w = 0

When a source is very far away, like the sun, the direction from any nearby surface point to the source is practically the same. The rays arrive parallel. So instead of a position we store a direction. Homogeneous coordinates handle this beautifully, exactly as in chapter four: a point has w equal to one, and a vector has w equal to zero. In WebGL, vec4 of one, two, three, one is a point light at one, two, three, while vec4 of one, two, three, zero is a light infinitely far away in the direction one, two, three. Distant lights are cheaper to render, because the light vector l never has to be recomputed from vertex to vertex. Practice exam two claims the opposite, that near sources are more efficient. That statement is false.

## 11. The Phong reflection model

Now the main event. The Phong reflection model was introduced by Bui Tuong Phong and later modified by Jim Blinn. It is not physically exact, but it is efficient and close enough to produce convincing images of plastic, metal and matte materials. It is also called the Phong lighting model or the Phong illumination model, which the week nine quiz confirms are the same thing.

## 12. The four vectors

Everything in the Phong model is computed from four unit vectors at the surface point p, and getting their directions right is the most important skill in this chapter. n is the normal, pointing out of the surface. l points from the surface toward the light. v points from the surface toward the viewer. And r is the direction a perfectly mirrored ray would take: the reflection of l about n. Notice that all four start at the surface point and point away from it. The angle of incidence theta, between l and n, equals the angle of reflection, between n and r, and l, n and r lie in one plane. The angle between r and v is called phi. As we move across a curved surface, all four vectors can change.

## 13. Ambient and diffuse terms

The light carries separate ambient, diffuse and specular colors, L a, L d and L s, and the material has matching coefficients k a, k d and k s between zero and one. The ambient term is simply k a times L a: no vectors at all, so it adds the same amount everywhere. The diffuse term follows Lambert’s cosine law, shown on the right. A beam of width w lights a strip of width w when it hits head-on. Tilt it sixty degrees from the normal and the same light covers two w, so each bit of surface gets half as much. In general the received light is proportional to cosine theta, which for unit vectors is l dot n. A rough surface scatters that equally everywhere, so the viewer direction does not appear. We take the max with zero because a light below the horizon would give a negative value, and negative light makes no sense.

## 14. Specular term and shininess

Ambient plus diffuse looks like chalk. Shiny things also show highlights, which are blurry images of the light. The highlight is strongest when you look straight along the mirror direction r, and it fades as your view vector v moves away from r. Phong modeled this with the cosine of phi, which is r dot v, raised to a power alpha called the shininess. The strength of the highlight is therefore determined by the angle between the reflected light vector and the view vector, a question that appeared on both the week nine and the week ten quiz. Because r dot v is at most one, a large alpha makes the factor drop very quickly, so large alpha means a small, sharp highlight, like metal, and small alpha means a broad one. In short, alpha controls the size of the highlight. And unlike diffuse, the specular term depends on where the viewer is.

## 15. The complete Phong model

Let us assemble the pieces. The full model is the ambient term, plus one over a plus b d plus c d squared times the sum of the diffuse and specular terms. Diffuse uses l dot n with the diffuse light color. Specular uses r dot v to the alpha with the specular light color. This exact pairing is what practice exam two question seventeen asks you to recognize. Everything is done per color channel. The product k a L a really means three separate products: red times red, green times green, blue times blue. That is why a channel that is zero in either the light or the material is zero in the result. If there are several lights, compute each one and add, because light is additive. Finally clamp each channel to the range zero to one, since a framebuffer cannot store brighter than full intensity.

## 16. Worked example: evaluate Phong

Here is a numeric evaluation, the kind that shows up on exams. Ambient coefficient zero point two, diffuse zero point six, specular zero point five, all light intensities one, l dot n zero point eight, r dot v zero point nine, and shininess ten. Ambient is k a times L a, so zero point two. Diffuse is k d times L d times l dot n: zero point six times zero point eight, which is zero point four eight. Specular: zero point nine to the tenth power is about zero point three four nine. Notice how much the exponent shrinks a cosine that looked close to one. Times zero point five gives about zero point one seven four. Add them: about zero point eight five four. Now put the light at distance ten with a equal one, b zero point one and c zero point zero one. The denominator is one plus one plus one, which is three. Divide only diffuse plus specular, zero point six five four, by three, and add the untouched ambient: about zero point four one eight.

## 17. Worked example: colors channel by channel

Now with color, because the quizzes ask which primary colors end up in the image. The material is an orange plastic: ambient zero point six, zero point three, zero; diffuse zero point eight, zero point four, zero; white specular; shininess twenty. At our point, l dot n is zero point five and r dot v is zero point nine seven. Under a white light with a dim gray ambient of zero point one, the ambient product is zero point zero six, zero point zero three, zero. The diffuse term is the diffuse color times one half: zero point four, zero point two, zero. Zero point nine seven to the twentieth is about zero point five four four, and the white specular adds that to every channel. The sum is one point zero zero four, zero point seven seven four, zero point five four four. Red exceeds one, so it is clamped. Under a pure green light every product with a zero light channel vanishes. Only green survives: zero, zero point seven seven four, zero. The orange object looks green. And the extreme case: a pure red surface under a pure green light reflects zero times one in every channel for its diffuse term. It looks black. Multiply channel by channel, never add the colors.

## 18. Check yourself

Pause and decide true or false for each statement. Statement one says ambient light does not depend on the color of the light sources. Statement two says a larger shininess exponent gives a smaller highlight. Take a few seconds. The answer is false, true. Statement one is false: ambient light is the bounced light of the sources, so a red source produces a reddish ambient term, and it disappears when that source is turned off. Statement two is true: r dot v is at most one, so raising it to a higher power makes it fall off faster away from the mirror direction, and the bright spot shrinks. If you picked true, true, you probably thought of ambient light as a fixed background constant. It is a constant over space, but it still comes from the lights.

## 19. Blinn-Phong: the halfway vector

The specular term needs r, which must be recomputed at every point. Blinn proposed a shortcut. Take the unit vector halfway between l and v: h equals l plus v, divided by its length. Now think: if the viewer stands exactly on the mirror direction, the bisector of l and v is the normal itself, so h equals n. As the viewer moves away, h tilts away from n. So the angle psi between n and h measures distance from the highlight, just like phi did. When all vectors lie in a plane, psi is exactly half of phi. Blinn-Phong replaces r dot v to the alpha with n dot h to the beta. Only the specular term changes, which week nine tests, and a smaller psi makes the point look shinier. Because psi is smaller than phi, choose beta larger, roughly four times alpha, for a similar highlight.

## 20. Worked example: l, r and h from points

Now compute the vectors from points. The surface point is one, zero, zero, with normal zero, one, zero, a light at four, four, zero and the eye at one, five, zero. l goes from the point to the light: three, four, zero, whose length is five, so l is zero point six, zero point eight, zero. v goes from the point to the eye: zero, five, zero, so v is zero, one, zero. l dot n is zero point eight, so r is two times zero point eight times n, minus l, which gives minus zero point six, zero point eight, zero. Then r dot v is zero point eight. With Phong and shininess twenty, zero point eight to the twentieth is about zero point zero one one five. Almost no highlight. Now Blinn-Phong. l plus v is zero point six, one point eight, zero, with length root three point six. So h is about zero point three one six, zero point nine four nine, zero. The angle psi is about eighteen point four degrees, half of phi. With beta twenty the factor is zero point three four nine, thirty times bigger than Phong. With beta eighty it is zero point zero one four eight, close to Phong again.

## 21. Computing normals

The model needs a normal at every point. For a triangle with vertices p zero, p one, p two, the two edge vectors lie in the plane, so their cross product is perpendicular to it. Normalize it to get a unit normal. Order matters: with the vertices listed counter-clockwise as seen from outside, p one minus p zero cross p two minus p zero points outward. Swap them and the normal points inward, and the face is lit from the wrong side. For curved surfaces, an implicit surface f equals zero has the gradient as its normal. For the unit sphere, f is x squared plus y squared plus z squared minus one, whose gradient is two p. So the unit normal at a point p of the unit sphere centered at the origin is p itself. That fact is tested on practice exam two and the week ten quiz. The parametric form gives the same answer.

## 22. The reflection vector

Where does the reflection formula come from? Look at the left picture. The projection of l onto the normal is l dot n times n. Stepping from the tip of l to that projection is a horizontal step, l dot n times n minus l. A mirror image is reached by taking the same step once more. So r equals l plus two times that step, which simplifies to two times l dot n times n, minus l. Memorize it; distractors on the quizzes swap l and n. GLSL has a built-in function, reflect of I and N, that returns I minus two times N dot I times N. But careful: I is the incident direction, pointing toward the surface, the way the light travels. Our l points away from the surface. So the Phong r is reflect of minus l and n. Writing reflect of L and N gives minus r, and the highlight disappears.

## 23. Polygonal shading

Our objects are made of flat triangles, usually approximating curved surfaces. The lighting model tells us what to compute; now we decide how often to compute it. There are three classic answers, flat, Gouraud and Phong shading, and comparing them is one of the most tested topics of the final.

## 24. Flat vs Gouraud vs Phong shading

This picture shows one cross-section of a curved surface approximated by four flat segments. On the left, flat shading: one normal per face, one lighting computation per face, one color per face. It is the cheapest, and it is exact when the normal, the light vector and the view vector are all constant, which happens for a flat polygon with a distant light and a distant viewer. In the middle, Gouraud or smooth shading: we put a normal at each vertex, light the vertices, and let the rasterizer blend the resulting colors across the triangle. On the right, Phong shading: we interpolate the normals themselves across each face, shown as the small blue arrows, and evaluate the full lighting model at every fragment. More evaluations means smoother results and more cost. Do not confuse the Phong reflection model, which is the formula, with Phong shading, which is where the formula is evaluated.

## 25. Flat shading and Mach bands

Why is flat shading so disappointing on curved objects? Each facet gets one constant shade, so the image is a staircase of intensities, the black line in this graph. But our visual system does not report intensities faithfully. Because of lateral inhibition, the way the receptors in the retina are wired together, we see the bright side of every edge as even brighter and the dark side as even darker. That is the orange curve, with its overshoots and undershoots at each step. These perceived stripes are called Mach bands. They make every facet edge stand out, even when the actual difference in shade between neighboring polygons is small. There is little we can do about our eyes, so the cure is a shading method that avoids sharp intensity steps at polygon edges in the first place.

## 26. Gouraud: averaged vertex normals

Gouraud shading removes most of those steps by making neighboring triangles agree at their shared vertices. Mathematically a vertex where several flat faces meet has no single normal. Gouraud defined one anyway: the normalized average of the normals of all faces that share the vertex, shown here in green between the two face normals. Both triangles use that same normal at the shared vertex, so they compute the same color there, and the interpolated colors join without a jump. To find which faces meet at a vertex you need a mesh data structure; a plain list of triangles does not contain that information. The week ten quiz phrases this as smooth shading requiring interpolation of normals to vertices: you must build vertex normals first, or there is nothing smooth to interpolate.

## 27. The missing highlight

Here is Gouraud shading’s most serious weakness, straight from practice exam two. Imagine a large triangle where the highlight should appear in the middle, but at each vertex the viewer is far from the mirror direction. All the vertex colors are dim. Gouraud interpolates those vertex colors, and blending dim colors can only give dim colors, so the orange line stays flat and the highlight is simply missing. The cause is that Gouraud interpolates vertex colors. Phong shading interpolates the normals instead and runs the lighting model at each interior fragment, where n dot h really is close to one, so it finds the peak, the purple curve. This is also why Phong shading is the best choice for specular effects, while flat shading is the most efficient.

## 28. Check yourself

Two questions in the style of practice exam two. First, Phong shading is based on interpolating what: vertex positions, colors, halfway vectors, or normals? Second, which shading model is the most efficient and which is best for specular effects? Pause now. For the first, the answer is normal vectors. Colors would be Gouraud. Positions are interpolated in every method, so they do not distinguish anything. For the second, flat shading is the most efficient, with one lighting evaluation per polygon, and Phong shading is best for specular effects, because it evaluates the model at every fragment. A common wrong pick is Gouraud as most efficient. Gouraud is cheaper than Phong shading, but it still lights three vertices per triangle, while flat shading lights once.

## 29. A sphere by recursive subdivision

To test shading on a curved surface, we build a sphere out of triangles. Start with a regular tetrahedron, four equilateral triangles with their vertices on the unit sphere. Split each triangle into four by connecting the midpoints of its sides. The midpoints lie on chords, inside the sphere, so we normalize each one to push it back onto the sphere. Then repeat. Every level multiplies the triangle count by four, so after n levels we have four times four to the n triangles: four, sixteen, sixty four, two hundred fifty six, and so on. The sphere is the perfect test object because we know its true normal: the vertex position itself. In the week ten quiz, the triangle function that pushes the vertices as normals uses the true normal, while the cross product version gives one flat normal per triangle and looks faceted.

## 30. Lighting in WebGL

With programmable shaders nothing about lighting is built in. We choose the parameters, send them to the GPU, and write the formula ourselves, either in the vertex shader or in the fragment shader. Let us see the application side first and then both shader versions.

## 31. Application: products and uniforms

On the application side we describe the light and the material with vec4 colors. Here the light position has w equal to zero, so it is a distant light. The shader never needs the light color and the material color separately, only their product, so we multiply them once in JavaScript with mult, which works component by component, and send the product as a uniform. The same is done for the ambient and specular products. Uniforms are values that are the same for every vertex of a draw call: the three products, the shininess, the light position, and the matrices. Normals are different for every vertex, so they are an attribute. They get their own vertex buffer, bound to a variable called a Normal, exactly like positions. Remember the rule from the week nine quiz: the material properties should match the terms of the light model.

## 32. Per-vertex lighting: the vertex shader core

This is the heart of the per-vertex shader. First we move the vertex into eye coordinates with the model-view matrix. In that frame the camera sits at the origin, which makes two vectors easy. L, toward a point light whose position is given in eye coordinates, is the light position minus pos. For a distant light we would just normalize the light direction. E, toward the eye, is the origin minus pos, so minus pos. H is the halfway vector. The normal is transformed by the normal matrix and renormalized. Then K d is the Lambert factor and K s the Blinn-Phong factor. If the light is behind the surface, meaning dot L N is negative, we remove the specular term, otherwise a highlight could appear on an unlit side. The color is the sum of the three product-weighted terms. The fragment shader just copies the interpolated vColor, so this is Gouraud shading.

## 33. The normal matrix

Why a separate normal matrix? For rotations, the model-view matrix moves normals correctly, and that is what the textbook’s rotating cube uses. But look at a non-uniform scale by two in x. The surface on the left runs along one, one. After scaling it runs along two, one. Transforming the normal with the same matrix gives the red vector, which is no longer perpendicular to the surface. The fix comes from keeping dot products zero. A tangent t satisfies n transpose t equals zero. After the change we need N n transpose times M t to be zero, which holds when N transpose times M is the identity. So N is the inverse transpose of M, where M is the upper-left three by three of the model-view matrix. That gives the green vector. For a pure rotation, the inverse transpose is the rotation itself, so the model-view suffices.

## 34. Per-vertex vs per-fragment

Now compare the two places where lighting can run. In the top row, the vertex shader evaluates the model and outputs a color. The rasterizer interpolates colors and the fragment shader just writes them out. Whether the lighting ran in the application or in the vertex shader makes no visual difference: the rasterizer interpolates the same vertex colors. In the bottom row, the vertex shader outputs three vectors instead: the normal N, the light vector L and the eye vector E. The rasterizer interpolates those vectors for each fragment, and the fragment shader normalizes them and evaluates the model. That is Phong shading, or per-fragment lighting. It costs more, because there are many more fragments than vertices, but it finds highlights inside large triangles.

## 35. Per-fragment lighting: fragment shader

Here is the fragment shader of the per-fragment version. It receives the interpolated vectors vN, vL and vE, declared with in. The first thing it does is normalize them again. That is essential: linear interpolation of unit vectors produces shorter vectors. Halfway between one, zero, zero and zero, one, zero is zero point five, zero point five, zero, whose length is only about zero point seven. Without renormalizing, the middle of every triangle would be too dark. After that, the code is the same Blinn-Phong model as before: halfway vector, Lambert factor, specular factor, the light behind the surface test, and the sum of the three terms. The output goes to our declared out variable f Color, as required in GLSL ES three hundred. The uniform declarations are omitted here to fit the slide.

## 36. Check yourself

This one follows the style of practice exam two question seven. A sphere of radius three at the origin, a viewer at zero, zero, ten, and the brightest diffuse point is observed at three, zero, zero. Where can the light be? Think before I answer. The diffuse term is largest where l dot n equals one, which means the normal points straight at the light. The normal at three, zero, zero is one, zero, zero, so the light must be on the positive x axis, and outside the sphere: x, zero, zero with x greater than three. The viewer is a distractor. Diffuse reflection does not depend on the viewer at all; the viewer only affects where the specular highlight appears. If you picked zero, zero, z, you were thinking of the highlight, not the diffuse maximum.

## 37. Beyond Phong

Two short extensions. Shaders do not have to be realistic. For a cartoon look, threshold the diffuse factor: if l dot n is above one half use a bright color, otherwise a darker one. The boundary still follows the shape and the light. Where v dot n is near zero, the surface is edge-on to the viewer, so painting those fragments black draws a silhouette outline. On the other end, global illumination. A local model shades a row of spheres identically, even though the front sphere should shadow the others and shiny spheres should reflect each other. Ray tracing follows rays from the eye, tests for shadows and follows reflections, and it is best for highly specular scenes. Radiosity balances light energy between all surfaces and is best for perfectly diffuse scenes. Both are hard to fit into the pipeline.

## 38. Common mistakes

Here are the traps that cost the most points. First, direction: l points from the surface toward the light, and the same for v toward the viewer. Only the GLSL reflect function wants the opposite. Second, the diffuse term has no v in it, so moving the viewer does not change diffuse shading, while the specular highlight moves with you. Third, the shininess exponent works backwards from intuition: a bigger exponent means a smaller, sharper highlight. Fourth, Blinn-Phong uses the halfway vector only in the specular term; a statement putting it in the diffuse term is false. Fifth, Gouraud shading interpolates colors and Phong shading interpolates normals, and that difference explains the missing highlight. Sixth, distance attenuation multiplies diffuse and specular, never ambient. Also remember to renormalize interpolated normals and to use the normal matrix for non-uniform scaling.

## 39. Exam tips

A few strategies for the quizzes and the final. Many questions give two statements and ask whether they are true or false, respectively. Decide each statement on its own, write T or F next to it, and only then look at the options, because the answer order is shuffled. For numeric Phong questions, compute ambient, diffuse and specular separately, apply the exponent before multiplying by k s, and apply attenuation only to diffuse and specular. For color questions, multiply the light color and material color channel by channel and see which channels survive. For sphere questions, remember that the normal at p is p, and that the brightest diffuse point faces the light, whatever the viewer does. And for subdivision questions, count four times four to the n triangles.

## 40. Summary

To summarize. We use a local lighting model that looks only at the material, the normal, the lights and the viewer. The Phong model adds an ambient term, a diffuse term following Lambert’s cosine law, and a specular term whose size is controlled by the shininess exponent, all evaluated per color channel, with attenuation on diffuse and specular. The reflection vector is two l dot n times n minus l, and Blinn-Phong replaces r dot v by n dot h with the halfway vector. Flat shading lights once per polygon, Gouraud lights the vertices and interpolates colors, and Phong shading interpolates normals and lights every fragment. In WebGL we work in eye coordinates, transform normals with the normal matrix, and renormalize interpolated vectors in the fragment shader. Next chapter: texture mapping.

