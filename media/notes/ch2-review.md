# Chapter 2 quick review

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Chapter 2 in ten slides

This is a fast review of Chapter 2, Graphics Programming. We will go through the counting formulas, the order of the buffer calls, shader qualifiers, the pipeline, viewing and color facts, and the traps that most often cost points.

## 2. Counting formulas

Strips and fans both give n minus two triangles. Independent triangles give n over three, rounded down. For lines: disjoint pairs give n over two, a strip gives n minus one, and a loop gives n because of the closing segment. So six vertices make four triangles as a strip, and a square needs six vertices as independent triangles but four as a strip or fan. For the recursive 2D gasket, n subdivisions give three to the n triangles and three to the n plus one vertices. For the 3D tetrahedron version, four to the n tetrahedra, each drawn as four triangles, so twelve times four to the n vertices.

## 3. The buffer calls, in order

Know these in order and know what each one does. createBuffer only makes an empty buffer. bindBuffer makes it current, which is the Week 2 quiz answer. bufferData copies the data into the currently bound buffer; flatten turns MV dot js vectors into a Float32Array first. getAttribLocation returns the index of an in variable in the vertex shader. vertexAttribPointer describes the bound buffer: components per vertex, type, normalized or not, stride and offset in bytes. enableVertexAttribArray turns the input on. Then drawArrays runs the pipeline. To change part of an existing buffer later, use bufferSubData.

## 4. Stride and offset in bytes

Stride and offset are always in bytes, never in floats. Here each vertex stores three position floats and four color floats, interleaved. So one vertex is seven floats, twenty eight bytes: that is the stride for both attributes. The position starts at byte zero, and the color starts after three floats, at byte twelve. Writing seven and three instead of twenty eight and twelve is the classic error.

## 5. Shader qualifiers

In a vertex shader, in means a per vertex attribute coming from a buffer, and out means a value sent on to the rasterizer for interpolation. In a fragment shader, in receives that interpolated value, and out is the color written to the framebuffer. A uniform is set by the application, is the same for every vertex and fragment in a draw call, and cannot be changed inside a shader. A rotation angle sent each frame is a uniform; vertex colors are attributes. The naming convention helps: a for attribute, v for values from the vertex shader, f for fragment outputs, u for uniforms.

## 6. Pipeline and modes

The pipeline order is the single most repeated question: vertex shader, then primitive assembly and clipping, then the rasterizer, then the fragment shader. Only the two shaders are programmable in this course, and WebGL has no default shaders, so both must be supplied. Retained mode, where the vertices are stored on the GPU and drawn from there, is faster and reduces bus traffic compared with immediate mode. And modern WebGL, with its own state in buffers and uniforms, is described as leaning toward a data flow model rather than the classic state machine.

## 7. Viewing and the canvas

The default view is orthographic, with a view volume that is the two by two by two cube centered at the origin, and the camera at the origin looking down negative z. The viewport is a rectangle of the canvas whose x and y give the lower left corner. Mouse positions come from the top left, so to convert to NDC use x equals two x over w minus one, and y equals one minus two y over h. The canvas size is set in the HTML file, and the WebGL 2 context comes from get context webgl2. Window dot onload equals init runs init only after the page has loaded.

## 8. Color facts

Additive color, red green and blue, is used by light emitting devices like displays and projectors. Subtractive color, cyan magenta and yellow, is used for printing. WebGL colors are floats between zero and one, and alpha equal to one means opaque. clearColor only sets the color; gl dot clear with the color buffer bit actually clears. In indexed color each pixel stores a k bit index into a table, so two to the k colors at once out of two to the three m; eight and eight give two hundred fifty six out of about sixteen point seven million. Point size is set by writing gl PointSize in the vertex shader.

## 9. Typical traps

These statements show up as true or false items, and all four of the first ones are false. Immediate mode is the older approach, not the more advanced one. Uniforms are read only inside shaders; only the application changes them. Vertex colors vary per vertex, so they are attributes. WebGL has no input functions and no viewing functions; input comes from browser events and views from transformations. Two coding traps: a fragment shader with no precision statement does not compile, and turning on the depth test without clearing the depth buffer each frame leaves stale depths that hide new geometry.

## 10. Before the quiz

Before a quiz on this chapter, check that you can do five things without notes. Recite the six buffer calls and the pipeline order. Count the primitives for any draw mode and any number of vertices. Choose in, out or uniform from a one sentence description of a variable. Convert between mouse pixels, normalized device coordinates and viewport pixels. And write the two lines that turn on hidden surface removal. If all five are automatic, you have the core of Chapter 2.

