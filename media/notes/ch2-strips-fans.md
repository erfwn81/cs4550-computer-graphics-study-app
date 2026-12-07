# Strips versus fans: counting triangles

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Three ways to read the same list

Here are the three filled modes, each fed six vertices. TRIANGLES reads independent groups of three, so only two triangles. TRIANGLE STRIP and TRIANGLE FAN both reuse vertices, and both turn the same six vertices into four triangles. The difference is which earlier vertices get reused. In a strip, the new vertex pairs with the two before it. In a fan, the new vertex pairs with the one before it and with the very first vertex. Let us build each rule slowly.

## 2. The strip rule

The strip rule: triangle number k uses vertices k, k plus one and k plus two. In other words, each new vertex combines with the previous two. With six vertices: zero one two, one two three, two three four, three four five. The last triangle must end at vertex n minus one, so it starts at n minus three. Counting k from zero to n minus three gives n minus two triangles. Six vertices, four triangles. Consecutive triangles share an edge, and the vertices alternate between the two sides of the strip, which is why a strip has that zigzag look. For a square drawn as a strip, list the corners in zigzag order: bottom left, top left, bottom right, top right. WebGL quietly swaps the first two vertices of every odd triangle so they all face the same way, but the vertex sets are as shown.

## 3. The fan rule

The fan rule: triangle k uses vertex zero, vertex k plus one, and vertex k plus two. Vertex zero is shared by every triangle. With six vertices: zero one two, zero two three, zero three four, zero four five. The count is the same, n minus two, for the same reason: the first triangle needs three vertices and each new vertex adds one triangle. Vertex zero is the hub, and the others must be listed in order around it. That makes fans perfect for convex polygons, discs, and the caps of cones and spheres. A rectangle drawn as a fan simply lists its four corners in boundary order, which is the Practice Exam 1 solution.

## 4. One square, three ways

Call the corners of a square A at the bottom left, B at the bottom right, C at the top right and D at the top left. With TRIANGLES you list two full triangles, A B C and A C D: six vertices, which is the Week 3 quiz answer. With a fan you list the corners around the boundary, A B C D: the triangles are A B C and A C D. With a strip the order must zigzag, A B D C: the triangles are A B D and B D C, which also cover the square. If you feed the strip the boundary order A B C D, the second triangle is B C D, and the two triangles overlap instead of covering the square. That is a common bug.

## 5. Why it matters: a grid

Why care about the difference? Take a grid of ten by ten quads, two hundred triangles, like a patch of terrain. With independent triangles you send three vertices per triangle, six hundred in total. With one strip per row, a row of ten quads is twenty triangles, and a strip of twenty triangles needs twenty two vertices. Ten rows need two hundred twenty. Every vertex you send is one run of the vertex shader and some bytes of bandwidth, so strips do roughly a third of the work. Indexed drawing with drawElements can do even better by storing each of the one hundred twenty one distinct grid vertices only once.

## 6. Sphere: strips and fans together

Putting it together: to approximate a sphere with flat triangles, use lines of latitude and longitude. Between two neighbouring latitude circles, the quads form a band, and a band is exactly one triangle strip. At the poles all the longitude lines meet in one point, so every triangle shares the pole vertex, which is exactly a fan. Strips for the bands, fans for the poles: that is the Exam 1 answer. And the counting rules to remember: strips and fans give n minus two triangles, plain triangles give n over three rounded down.

