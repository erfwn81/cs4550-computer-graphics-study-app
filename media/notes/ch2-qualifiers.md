# Shader qualifiers: in, out and uniform

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Who writes, who reads

Every qualifier answers the question: who writes this value, who reads it, and how often does it change? The application writes per vertex attributes into buffers; the vertex shader reads them as in variables. The vertex shader writes out variables; the rasterizer interpolates them; the fragment shader reads the results as in variables, with the same name. The fragment shader writes its color to its own out variable. Uniforms, the orange bar along the top, are written by the application and can be read by either shader; they stay the same for the whole draw call.

## 2. The decision rule

Here is a decision rule that answers almost every qualifier question. If the value is the same for every vertex in the draw call, like a rotation angle, a time, or a single color for the whole object, it is a uniform. Exam 1 asked exactly how to send a value that is the same for every vertex. If it differs per vertex and comes from a buffer, like a position or a per vertex color, it is an in variable of the vertex shader. Also an Exam 1 question. If the vertex shader computes it per vertex and the fragments need a blended version, it is out in the vertex shader and in in the fragment shader. The rasterizer computes the weighted values in between. And the fragment color itself is a declared out vec4, conventionally named f Color, in GLSL ES three hundred.

## 3. Interpolation in action

What does interpolation actually compute? Take a line whose first vertex is red and second vertex is blue, and a fragment a quarter of the way along. The interpolated color is one minus t times the first color plus t times the second, with t equal to zero point two five. That is zero point seven five times red plus zero point two five times blue: zero point seven five, zero, zero point two five, a reddish purple. Across a triangle the rasterizer does the same with three weights. If the color is a uniform instead, every fragment gets the identical value, so effectively no interpolation takes place. That is the Week 3 quiz question comparing a uniform shader with an in variable shader.

## 4. Sending a uniform

The fragment shader declares uniform vec4 u Color and copies it to the output. On the JavaScript side, after useProgram, getUniformLocation finds the uniform by name, and one of the uniform functions sets its value. uniform four f takes four separate floats; uniform four f v takes an array. The number and letters in the name tell you the type: one f is a single float, three f v is an array of three floats, Matrix four f v is a four by four matrix. Inside a shader you can read a uniform but never assign to it; that is a Week 3 quiz statement. To change it, the application calls the uniform function again before the next draw, which is how a spinning square gets a new angle every frame.

## 5. Qualifier traps

Five traps to avoid. First, swapping in and out in the vertex shader: data from the application come in, data for the rasterizer go out. Second, the vertex shader out and the fragment shader in must have the same name and type, or linking fails. Third, assigning to a uniform inside a shader is a compile error. Fourth, vertex colors are attributes, not uniforms. Fifth, do not mix old and new syntax: attribute, varying and gl FragColor belong to GLSL ES one point oh and are not accepted in a shader that starts with hash version three hundred es.

