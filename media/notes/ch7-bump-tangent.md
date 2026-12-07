# Bump and normal mapping in tangent space

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Lighting only sees normals

The diffuse and specular terms of the lighting model never look at positions directly. They look at the normal, the light vector and the view vector. So if two surfaces have the same normals, they are shaded the same. The rough surface above has rapidly changing normals. If we hand those normals to the smooth surface below, the smooth surface will be lit as if it were rough. That is the entire trick of bump mapping.

## 2. How much to tilt

Now let us make the amount of tilt precise. How much should each normal tilt? Displace the surface along its normal by a small height d. Differentiating and dropping tiny terms gives the original normal plus the slopes of d times cross products with n. Both extra vectors lie in the tangent plane. Check on the flat plane z equals zero. The tangents are the x and y axes, and the displaced surface is a height field whose true normal is minus d u, minus d v, one. Uphill slopes tilt the normal backward, away from the climb. This is also how to fix the sign: the d v term comes out as p u cross n.

## 3. A frame that rides on the surface

To reuse one bump pattern on any surface we express it in a local frame. The tangent t follows the texture s direction along the surface, the normal n points out, and the binormal b is n cross t. In this tangent space the flat normal is always zero, zero, one, and a bump is simply a tilt of that vector. The application sends the normal and tangent; the vertex shader computes b with cross, and converts the light and view vectors into tangent space with three dot products each.

## 4. Building a normal map from heights

Where does a normal map come from? Let us build one from a height image, as the textbook does. The textbook example starts with a height image: zero everywhere except a raised square in the middle with height one. For each texel it takes differences with the next texel in each direction for the first two components, uses one for the third, and normalizes. Just outside one edge of the square, the height jumps from zero to one in the next texel, so the first difference is minus one. The vector minus one, zero, one, normalized, is minus point seven zero seven, zero, point seven zero seven: a forty five degree tilt. Encoding with two fifty five times n plus one over two gives about thirty seven, one twenty eight, two eighteen. Everywhere flat stays one twenty eight, one twenty eight, two fifty five. The edges of the square become bright or dark lines that move as the light rotates.

## 5. Per-fragment lighting with the map

In the fragment shader, read the stored color, decode it with two times the color minus one, normalize it, and use it in the diffuse term with the tangent space light vector. Because the normal comes from a texture, it changes inside every triangle, which is why this must be done per fragment and why it needs programmable shaders. Add a specular term by also using the tangent space view vector.

## 6. Bump mapping in one slide

To sum up: bump mapping perturbs normals, not positions. The tilt is given by the slopes of the displacement function and lies in the tangent plane. We work in tangent space, made of the tangent, the binormal n cross t, and the normal, and store perturbed normals in normal maps as colors. The computation runs in the fragment shader, and because the geometry is unchanged, silhouettes stay smooth.

