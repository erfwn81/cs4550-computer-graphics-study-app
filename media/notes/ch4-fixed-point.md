# Rotation about a fixed point and an arbitrary axis

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. The problem: R spins about the origin

The basic rotation, scaling and shear matrices all have the origin as their fixed point. That is fine for an object centered at the origin, but most objects are not. Take a square centered at two, one, zero, with a corner at three, one, zero. Apply R z of ninety degrees directly. The corner goes to minus one, three, zero. The whole square swings around the origin like a door around its hinge and ends up somewhere else. What we actually want is to spin the square in place, about its own center. Then the corner, which is one unit to the right of the center, should end up one unit above it, at two, two, zero.

## 2. Move, rotate, move back

The strategy turns a new problem into one we already know. Step one: translate so that the center lands on the origin, T of minus p f. Step two: rotate about the origin, which we know how to do. Step three: translate back, T of p f. The colored edge in the panels shows the turn. Written as a product, M equals T of p f times R z of theta times T of minus p f. Remember to read right to left: T of minus p f is next to the point, so it happens first. The same sandwich works for scaling or shearing about any fixed point.

## 3. Multiplying it out

We have the formula. Now let us multiply it out to see exactly which entries change. Start on the right: R z times T of minus p f. The rotation block is unchanged. The last column is the rotation applied to minus x f, minus y f: minus c x f plus s y f on top, and minus s x f minus c y f below. Now multiply by T of p f on the left. A translation on the left simply adds x f and y f to the last column. So M has the same rotation block, and a last column of x f minus c x f plus s y f, and y f minus s x f minus c y f. That is the textbook formula. Plug in the center itself and you get the center back, which confirms it is the fixed point.

## 4. Numbers: center (2, 1, 0), 90°

Now plug in numbers, and check the result twice. The center is two, one, zero and the angle is ninety degrees, so cosine is zero and sine is one. The last column becomes two minus zero plus one, which is three, and one minus two minus zero, which is minus one. So M has rotation block zero, minus one, one, zero, and translation part three, minus one, zero. Apply it to the corner three, one, zero. x prime is minus one plus three, which is two. y prime is three minus one, which is two. The corner goes to two, two, zero, exactly what we wanted. And the center maps to itself: minus one plus three is two, and two minus one is one. Always do that last check; it catches most sign errors.

## 5. Same pattern: scaling about a point

The sandwich is not only for rotation. Suppose we want to double a shape about the point one, one, zero, so that point stays put. Build T of p f, times S, times T of minus p f. The diagonal is the scale factors, two, two, one. The last column is p f minus S times p f: one minus two, one minus two, zero, which is minus one, minus one, zero. Test the point two, one, zero. Two times two minus one is three; two times one minus one is one. So it goes to three, one, zero. Relative to the fixed point it was one unit to the right; now it is two units to the right. Exactly a doubling about one, one.

## 6. Rotation about an arbitrary axis

The same idea, used twice, handles any axis. The axis passes through a fixed point p zero with unit direction alpha x, alpha y, alpha z. First move p zero to the origin. Now the axis passes through the origin. Second, rotate about x so the axis drops into the plane y equals zero. The shadow of the axis on the plane x equals zero has length d, the square root of alpha y squared plus alpha z squared, and the cosine of the angle is alpha z over d, the sine alpha y over d. You never need the angle itself, only these ratios. Third, rotate about y so the axis lies along z. This rotation is clockwise, with cosine d and sine minus alpha x. Fourth, the axis is now the z axis, so rotate by theta with R z. Fifth, undo the y rotation, the x rotation and the translation, in that reverse order. The full product is T of p zero, R x of minus theta x, R y of minus theta y, R z of theta, R y of theta y, R x of theta x, T of minus p zero. In practice M V dot js rotate builds it directly from the axis.

## 7. Fixed points in one slide

In summary: the basic rotation, scaling and shear matrices keep the origin fixed. For any other fixed point, sandwich the transformation between T of p f and T of minus p f. The upper three by three block stays the same; only the translation column changes. Always check that the fixed point maps to itself. And for an arbitrary axis, align it with z using two rotations, rotate, then undo the alignment. It is the same pattern every time: move the problem to where it is easy, solve it, and move back.

