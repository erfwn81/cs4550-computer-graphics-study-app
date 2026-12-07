# Environment mapping with cube maps

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. The idea

A mirror shows whatever lies along the reflected view ray. A ray tracer would follow that ray into the scene, which is accurate but slow. Environment mapping makes a bold simplification. Photograph the surroundings once, from the center of the object, and store the pictures. Then, for each fragment, compute only the reflected direction and look up the stored picture in that direction. The position along the ray is ignored, which is why the environment must be far away.

## 2. Six cameras, six faces

To build the pictures, put six cameras at the object center, each with a ninety degree field of view, looking along plus x, minus x, plus y, minus y, plus z and minus z. Together they see every direction exactly once. The six images become the faces of a cube map. In the top view on the right, the eye sees a point on the ball, the view vector reflects about the normal, and the reflected ray continues until it meets the plus X wall. That wall color is what the mirror shows at this point.

## 3. Uploading the six faces

In WebGL the cube map is one texture object bound to TEXTURE_CUBE_MAP, filled by six texImage2D calls, one per face target. In the textbook example, each face is a single texel of one color, red, green, blue, cyan, magenta and yellow, so a mirrored cube rotating inside shows those colors. Real applications upload six photographs, all square and the same size. The sampler connection is the same as before: activeTexture, bindTexture, and uniform one i with the unit number.

## 4. Reflect, then pick the face

Let us run the whole lookup for one fragment, the same numbers as in the main lecture. Here is the full computation for one fragment. The view vector is point six, zero, minus point eight, the normal is zero, point six, point eight, and their dot product is minus point six four. Reflect: R equals I minus two times the dot product times N, which is I plus one point two eight N, giving point six, point seven six eight, point two two four. The largest magnitude is the y component, point seven six eight, and it is positive, so the plus Y face. The hardware then divides the two remaining components by point seven six eight and maps them from minus one to one into zero to one to find the texel on that face. You only need the face for exams.

## 5. Frames and limits

Two practical details. The reflection vector is usually computed in eye coordinates, but the environment map is defined in world coordinates. With a fixed camera they agree; with a moving camera you must rotate R back to world coordinates. And remember the limitations: the environment is assumed far away, there is no self reflection and no reflection between objects, and every reflective object needs its own map. If the surroundings move, re render the six faces every frame into a cube map texture through a framebuffer object.

