# Chapter 6 quick review

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Lighting and Shading: quick review

This is a fast review of chapter six for the final. We go through the key formulas, the vector directions, the light sources, the three shading methods, the shader details, and the traps that appear most often in the quizzes and practice exam two.

## 2. The four vectors

Start with the picture. At the surface point p, all four unit vectors point away from the surface. n is the outward normal, l points to the light, v points to the viewer, and r is the mirror reflection of l about n. The angle between l and n equals the angle between n and r. Diffuse uses the angle between l and n. Specular uses the angle phi between r and v.

## 3. Key formulas

The full Phong model: ambient k a L a, plus the attenuation factor one over a plus b d plus c d squared times the diffuse term k d L d max of l dot n and zero, plus the specular term k s L s max of r dot v and zero to the alpha. The reflection vector is two l dot n n minus l. The halfway vector is l plus v over its length, and Blinn-Phong uses n dot h to the beta in the specular term only.

## 4. Light sources in one slide

Light sources. Ambient light is uniform and directionless, but it is still tied to the light sources, so a red light produces a red ambient term. A point source falls off with distance, physically as the inverse square, in graphics with the quadratic attenuation factor applied to diffuse and specular. A spotlight is a point source limited to a cone, with a cutoff angle and a cosine to the e falloff. A distant source has w equal to zero, its light vector is the same everywhere, and it is cheaper than a near source.

## 5. Shading methods

The comparison table you must know cold. Flat shading lights once per polygon, interpolates nothing, is the cheapest, and looks faceted, with Mach bands at the edges. Gouraud lights each vertex using averaged vertex normals and interpolates the colors; it is smooth but can miss a highlight inside a large polygon. Phong shading interpolates the normals and lights every fragment; it is the most expensive and the best for specular highlights. Most efficient: flat. Best for specular: Phong.

## 6. Frequently confused

Frequently confused points. The Phong reflection model is the formula; Phong shading is the decision to evaluate it per fragment with interpolated normals. A larger shininess exponent makes the highlight smaller. The diffuse term has no view vector in it, the specular term does. The GLSL reflect function expects the incident direction pointing toward the surface, so pass minus l. And the halfway vector replaces r dot v in the specular term only, never in the diffuse term.

## 7. Numbers to rehearse

Rehearse a few numbers. With ambient zero point two, diffuse zero point six times zero point eight, and specular zero point five times zero point nine to the tenth, the total is about zero point eight five four. Attenuation with a equal one, b equal one half and c equal one quarter at distance two is one over one plus one plus one, so one third. A red material under a green light gives zero in every channel, so black. And three levels of subdivision give two hundred fifty six triangles.

## 8. Sphere facts

Two sphere facts. For the unit sphere centered at the origin, the normal at a point p is p itself, so the normal at zero, zero, one is zero, zero, one. And because the diffuse term is largest where l dot n equals one, the brightest diffuse point is where the normal points straight at the light, on the line from the center to the light. If a question tells you where the brightest diffuse point is, the light lies on the ray from the center through that point, outside the sphere. The position of the viewer is irrelevant for diffuse light.

## 9. Shader checklist

The shader checklist. Work in eye coordinates: pos is the model-view times the position, and the eye vector is minus pos because the camera sits at the origin. The light vector is the light position minus pos for a point light, or just the light direction for a distant light. Normals use the normal matrix, the inverse transpose of the upper-left three by three of the model-view, which equals the model-view itself for pure rotations. Zero the specular term when the light is behind the surface. And in per-fragment lighting, renormalize the interpolated vectors.

## 10. Typical exam traps

Typical traps from the actual quizzes. General light sources are not easy, because you must integrate over the source. Near lights are not cheaper; distant lights are, because l is constant. The specular term is not independent of the viewer. Gouraud misses highlights because it interpolates vertex colors, true. And when the brightest diffuse point on a sphere is given, the light lies on the ray from the center through that point, outside the sphere, wherever the viewer is.

