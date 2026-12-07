# lookAt and the camera frame

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. lookAt and the camera frame

This explainer builds the lookAt function from scratch. By the end you will be able to compute the camera frame and the view matrix by hand, check your answer, and handle both sign conventions that appear on exams.

## 2. The idea: the world moves, the camera does not

The key mental picture: in eye coordinates the camera never moves. It always sits at the origin, looking down minus z, with plus y up. So when we place a camera somewhere in the world, the view matrix must move the entire world so that the camera ends up in that standard pose. If the camera was moved into place by a transformation C, the view matrix is C inverse. We build it in two steps: first translate so the eye lands on the origin, then rotate so the camera axes line up with x, y and z.

## 3. Step 1: the three axes

A new camera, this time with z as the up direction, as in many CAD and robotics programs. The eye is at two, two, one, looking at zero, zero, one, with up along z. n is eye minus at, which is two, two, zero, with length two root two. So n is one over root two times one, one, zero. It points from the target back toward the eye. u is up cross n. Zero, zero, one cross one, one, zero: the x component is zero times zero minus one times one, minus one; the y component is one times one minus zero times zero, one; the z component is zero. So u is one over root two times minus one, one, zero. v is n cross u. Because both have the factor one over root two, the product has the factor one half. One, one, zero cross minus one, one, zero is zero, zero, two. Times one half: zero, zero, one. The camera's up is the world z axis, as it should be for a level camera. Check: u dot n is minus one plus one over two, which is zero. And u cross v equals one over root two times one, one, zero, which is n. Right-handed, all good.

## 4. Step 2: the matrix

Now the matrix. The translation T of minus eye brings the eye to the origin. Then the rotation R has u, v and n as its rows. Why rows? Multiplying a vector by R computes its dot products with u, v and n, which are exactly its coordinates along the camera axes. The transpose, with u, v, n as columns, would do the opposite: rotate the standard axes onto the camera axes. Multiplying R by T gives the compact form on the right: the same rows, and a last column of minus u dot eye, minus v dot eye and minus n dot eye.

## 5. Step 3: test it on points

Let us fill in the last column and test the matrix. u dot eye is minus two plus two, over root two, which is zero. v dot eye is the z coordinate of the eye, one, so the entry is minus one. n dot eye is two plus two over root two, which is four over root two, two root two, so the entry is minus two root two. The eye maps to the origin, as it must. The at point, zero, zero, one, maps to zero, zero, minus two root two: straight ahead on the negative z axis, at a distance of two root two, which is exactly the distance from the eye to the target. A point two units above the target, zero, zero, three, maps to zero, two, minus two root two. It appears directly above the center of the image, because v is the world z axis. These checks take seconds and catch most sign errors.

## 6. The other convention

Some exam options define n as at minus eye, pointing from the camera toward the target. Keep the same formulas, u equals up cross n and v equals n cross u, and see what happens. n flips sign. u is computed from n, so it flips too. v is n cross u, and the two sign flips cancel, so v is unchanged. With this camera, n prime is one over root two times minus one, minus one, zero, u prime is one over root two times one, minus one, zero, and v prime is still zero, zero, one. When you face a multiple choice question, compute at minus eye and eye minus at, see which sign the options use for n, and then everything else follows.

## 7. What up really does

Finally, the up vector. It does not have to be perpendicular to the viewing direction; lookAt keeps only the part that lies in the image plane, and that becomes v. It only has to avoid being parallel to the viewing direction, because then up cross n is zero. Rotating the up vector around the line of sight rolls the image, while eye and at stay put. That is the spinning pilot from the Week 8 quiz: the pilot stays in place, the bird stays in place, the plane rolls, and the only lookAt parameter that changes is up.

