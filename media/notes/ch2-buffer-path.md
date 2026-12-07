# From a JavaScript array to a shader input

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. The problem

Your vertex positions start life as a JavaScript array of MV dot js vectors, in CPU memory. The vertex shader wants each vertex to arrive in an in variable such as a Position, on the GPU. Between those two ends there are five distinct jobs: turning the array into raw floats, choosing a buffer, copying the floats into it, finding the shader input, and describing how the input should read the buffer. This explainer walks the path one step at a time, because almost every early WebGL bug is a break somewhere along it.

## 2. Step 1: raw floats

Start with three vec2 positions. The call to flatten turns them into a Float32Array of six numbers. Why is this needed? A JavaScript array is an object with a length property, methods like push, and elements that can be anything, even other arrays. The GPU understands only a packed block of 32 bit IEEE floats. Size it: three vertices times two floats times four bytes is twenty four bytes. For the full gasket, five thousand vertices, it is forty thousand bytes. If you build a typed array yourself, for example new Float32Array with a list of numbers, it already is a packed block, and you can pass it to bufferData directly without flatten.

## 3. Step 2: create, bind, fill

createBuffer returns an empty buffer object. bindBuffer makes it the current buffer for the ARRAY BUFFER target. bufferData copies the bytes in. STATIC DRAW tells the driver we will write once and draw many times, so it can place the data in fast memory. Notice that bufferData does not take the buffer as an argument. Like much of WebGL, it acts on whatever is currently bound. That is the state machine at work. So with two buffers, the pattern is always bind A, fill A, then bind B, fill B. If you bind B and then call bufferData with A data, the data go into B.

## 4. Step 3: find and describe the input

After linking, each in variable of the vertex shader has an index. getAttribLocation looks it up by name. Then vertexAttribPointer tells WebGL how that input should read the buffer that is bound right now, and enableVertexAttribArray switches the input on. The first argument is the location we just looked up. Two and gl dot FLOAT: each vertex supplies two components, each a 32 bit float. If the shader declares a vec4, the missing z and w become zero and one. False means do not normalize. Normalizing matters only for integer data, such as bytes that should become zero to one. The last two numbers are the stride and the offset, both in bytes. A stride of zero means the vertices are tightly packed, so WebGL computes the stride from the size. The offset is where in the buffer the first value starts.

## 5. Interleaving: stride and offset

Sometimes one buffer holds several attributes, interleaved: x y z, then r g b a, then the next vertex. Each vertex is seven floats, which is twenty eight bytes. For the position: three floats, stride twenty eight because that is the distance from one vertex position to the next, and offset zero. For the color: four floats, the same stride of twenty eight, and offset twelve, because the color starts after three floats of four bytes each. Both calls are made while this single buffer is bound.

## 6. Where the path breaks

When nothing appears on screen, walk the path and check each link. Did you enable the attribute array? Without it the shader reads one constant value for every vertex. Was the right buffer bound when you called vertexAttribPointer? Did you spell the shader variable exactly? A wrong name, or a variable the compiler removed because it is unused, gives a location of minus one. Does the size match the data, three floats per vertex described as three, not two? Are stride and offset in bytes? And is the count in drawArrays no larger than the number of vertices you actually uploaded? Nearly every blank canvas in the first weeks comes from one of these six.

