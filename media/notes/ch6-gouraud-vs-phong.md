# Gouraud vs Phong shading and the missing highlight

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Gouraud vs Phong shading

This explainer is about one exam favorite: why Gouraud shading can lose a specular highlight that Phong shading finds. We will look at what each method interpolates and work through a small numeric example.

## 2. What each method interpolates

Recall the three methods. Flat shading computes one color per face. Gouraud computes a color at each vertex using a vertex normal, which is the average of the neighboring face normals, and then the rasterizer interpolates those colors. Phong shading interpolates the normals across the face and computes a color at every fragment. The difference between the middle and the right panel is the whole story: blending colors versus blending normals.

## 3. A numeric experiment

Take one edge from vertex A to vertex B. The vertex normals are tilted twenty degrees to either side, and the viewer is placed so that, at the midpoint of the edge, the halfway vector equals the interpolated normal. The shininess is one hundred. At each vertex the angle between n and h is about twenty degrees, so n dot h is about zero point nine four, and zero point nine four to the hundredth is about two thousandths. Both vertex specular values are essentially zero. Gouraud blends those two vertex colors. Any blend of two near-zero values is near zero. The midpoint is dark: no highlight. Phong shading blends the normals instead. Halfway along, the normalized average of n A and n B points straight up, it equals h, so n dot h is one and the specular factor is one: full highlight. Same geometry, same light, completely different picture.

## 4. The missing highlight

This graph shows the same thing across a whole polygon. The purple curve is what per-fragment lighting computes: a sharp peak in the interior. The orange line is Gouraud: a straight blend of the two dim vertex values. Interpolating colors can never produce a value larger than the largest vertex value, so an interior maximum is impossible. The practice exam asks why the highlight goes missing, and the answer is that Gouraud interpolates vertex colors.

## 5. When does the difference matter?

The difference is not always visible. If each triangle covers only a few pixels, the vertices are close together, and per-vertex and per-fragment results look nearly identical. Dull materials with a small exponent have broad highlights that survive interpolation. The difference becomes dramatic with large triangles and sharp, high-shininess highlights, and it shows up as highlights that pop or crawl when lights or the camera move.

## 6. Check yourself

Two statements. First, Gouraud shading can produce a brighter color inside a triangle than at any of its vertices. Second, Phong shading requires renormalizing the interpolated normal. Pause. The answer is false, true. A linear blend of vertex colors stays between the smallest and the largest vertex value, so Gouraud can never create an interior maximum; that is exactly the missing highlight. And interpolated unit vectors are shorter than one, so Phong shading must normalize them before using them in dot products.

