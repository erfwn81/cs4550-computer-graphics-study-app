# Reading matrix products right to left

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Reading a matrix product

This explainer is about the one habit that decides most transformation questions: reading matrix products in the right direction. We use column vectors, written to the right of the matrix. If we apply A to p, then B to the result, then C, we write C of B of A p. Because matrix multiplication is associative, we can drop the parentheses and precompute M equals C B A. So the matrix closest to the point acts first. Read from right to left, the way the point experiences it. The week six quiz asked: in p prime equals A B C p, which transformation is applied first? The answer is C. Not A, and it certainly does matter.

## 2. Same matrices, different order

Take T, a translation by three in x, and S, a scaling by two in x and y, and the point one, one. T S p: S is nearest the point, so scale first: one, one becomes two, two. Then translate: five, two. S T p: translate first: four, one. Then scale: eight, two. The translation got doubled along with everything else, because scaling is about the origin and the point was already pushed away from it.

## 3. Where the difference lives

Multiply the matrices and the difference is visible in one entry. In T S, the scaling sits on the diagonal and the translation column stays three. In S T, the scaling multiplies the translation column too, and three becomes six. The upper left block is identical in both. So the order affects where the object ends up, even when the shape is the same. This is why the exam question, what is a translation followed by a scaling applied to P, has the answer S T P. T is written next to P because T acts first. The distractor T S P describes the opposite order.

## 4. In code: last specified, first applied

In MV dot js and in most graphics systems, the current transformation matrix is changed by post multiplication: the new matrix is appended on the right. So when the code says translate, then rotate, then scale, the matrix built is T R S, and the vertex meets S first. The rule in the textbook: the transformation specified last is the one applied first. It looks backwards at first, but it lets the code read exactly like the formula. A useful way to think about it: the code builds the formula from left to right, and the vertex walks through it from right to left. This particular sequence is an instance transformation: scale the prototype, orient it, then place it.

## 5. Practice Exam 1: 45° about y, then 45° about z

Here is the Practice Exam 1 problem. A cube centered at the origin is rotated forty five degrees about y and then forty five degrees about z. Find the matrix. First decide the order. The y rotation happens first, so it goes on the right: R equals R z of forty five times R y of forty five. Now multiply, using cosine equals sine equals one over root two. Row one of R z is one over root two, minus one over root two, zero. Against the first column of R y, which is one over root two, zero, minus one over root two, we get one half. Against the second column, zero, one, zero, we get minus one over root two. Against the third column, one over root two, zero, one over root two, we get one half. Row three of R z is zero, zero, one, so it just copies row three of R y: minus one over root two, zero, one over root two. Row two works the same way as row one and gives one half, one over root two, one half. That is the instructor solution. Doing it in the other order, R y times R z, gives a different matrix.

## 6. When can you swap the order?

Sometimes the order does not matter. Two translations commute, because adding displacements does not care about order. Two scalings commute, because diagonal matrices commute; this was the Practice Exam 1 answer. Two rotations about the same axis commute, because the angles simply add. A uniform scaling commutes with a rotation, since uniform scaling treats every direction the same. But translation does not commute with scaling, rotation or shear, and two rotations about different axes in 3D do not commute either. Try it with a book: turn it ninety degrees about one axis and then another, and compare with the opposite order.

## 7. Order in one slide

To summarize: with column vectors, read matrix products from right to left, because the matrix nearest the point acts first. Translate then scale is S T P. The instance transformation T R S scales first and translates last, and rotation about a fixed point is T of p f, R, T of minus p f, with the move to the origin happening first. In code that post multiplies, the transformation specified last is applied first. When in doubt, push one simple point through the matrices step by step, as we did with one, one.

