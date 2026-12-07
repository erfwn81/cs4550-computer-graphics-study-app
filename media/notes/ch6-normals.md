# Normals and the normal matrix

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Normals and the normal matrix

Every lighting term except ambient needs a correct unit normal. In this explainer we compute normals for triangles and spheres, average them for smooth shading, and then see why transforming them needs a special matrix.

## 2. Face normal by cross product

Take the front face of a pyramid with apex A at zero, one, zero and base corners B and C, listed counter-clockwise as seen from the front. The edge vectors are B minus A, which is minus one, minus one, one, and C minus A, which is one, minus one, one. Their cross product: the x component is minus one times one minus one times minus one, which is zero. The y component is one times one minus minus one times one, which is two. The z component is minus one times minus one minus minus one times one, which is two. So zero, two, two. Divide by root eight to get zero, zero point seven zero seven, zero point seven zero seven. It points up and forward, out of the face, as it should. Swapping B and C would point it inward.

## 3. Vertex normals for smooth shading

For Gouraud or Phong shading, a vertex shared by several faces gets one normal: the normalized average of the face normals. Suppose a vertex is shared by two faces with normals zero, zero point seven zero seven, zero point seven zero seven and zero point seven zero seven, zero point seven zero seven, zero. The sum is zero point seven zero seven, one point four one four, zero point seven zero seven, whose length is root three. Dividing gives about zero point four zero eight, zero point eight one six, zero point four zero eight. For a sphere we can skip all this, because the exact normal at p is p.

## 4. The problem with non-uniform scaling

Now transform the object. On the left, a surface runs along one, one with normal minus one, one over root two. Scale by two in x. The surface now runs along two, one. If we apply the same scaling to the normal, we get minus two, one, the red vector, and its dot product with two, one is minus four plus one, minus three. Not perpendicular. The lighting would use a wrong normal and the shading would be wrong. The green vector is the correct normal. How do we get it?

## 5. Deriving the inverse transpose

We want dot products with tangents to stay zero. A tangent t satisfies n transpose t equals zero, and tangents transform like positions, t prime equals M t. We look for a matrix N for normals. The new dot product is N n transpose times M t, which equals n transpose times N transpose M times t. If N transpose times M is the identity, this is n transpose t, which is zero. So N is the inverse of M, transposed. M here is the upper-left three by three of the model-view matrix. Check with our example. The inverse of the scale two, one is one half, one, and transposing a diagonal matrix changes nothing. N n is proportional to minus one half, one, and its dot product with two, one is minus one plus one, zero. Perpendicular.

## 6. When is the model-view enough?

When can we skip the inverse transpose? For a rotation, the inverse is the transpose, so the inverse transpose is the rotation itself. That is why the textbook’s rotating cube simply multiplies the normal by the model-view matrix. Translations do not affect vectors, because their w is zero. A uniform scale changes only the length, and normalize fixes that. Only non-uniform scaling and shear really need the normal matrix. In MV.js, normal matrix of the model-view with the flag true returns the three by three inverse transpose, which you send with uniform matrix three f v.

