# Where the perspective matrix comes from, and why depth is nonlinear

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. Where the perspective matrix comes from

This explainer derives the perspective matrix step by step and then uses the result to explain one of the most practical facts in real-time graphics: depth precision is uneven, and the near plane controls it.

## 2. Start: divide by z using w

Perspective needs a division by z. A matrix cannot divide, but it can put minus z into the w component, and the hardware divides by w afterwards. With the projection plane at z equals minus one, this matrix gives minus x over z and minus y over z, exactly the perspective projection. The problem is the third component: after the divide it is always minus one. Every point loses its depth, the matrix is singular, and the z-buffer would have nothing to compare.

## 3. Fix: give z its own row

Keep the first, second and fourth rows, which do the projection, and put two unknowns, alpha and beta, in the third row. Now z goes to alpha z plus beta, and after dividing by minus z, the new depth is minus alpha minus beta over z. x and y are still projected exactly as before, but the depth survives, and the matrix is no longer singular. We get to choose alpha and beta so that the frustum lands in the canonical cube.

## 4. Solve for alpha and beta

We want the near plane to land at minus one and the far plane at plus one. At z equals minus n, minus beta over z becomes plus beta over n. So minus alpha plus beta over n must equal minus one. At z equals minus f, minus alpha plus beta over f must equal plus one. Subtract the second equation from the first: beta times one over n minus one over f equals minus two. One over n minus one over f is f minus n over f n, so beta equals minus two f n over f minus n. Substitute back: alpha equals beta over n plus one, which is minus two f over f minus n plus one, giving minus f plus n over f minus n. These are exactly the entries in the third row of the WebGL perspective matrix.

## 5. From the 90 degree frustum to any frustum

Our N assumed a frustum with sides at forty five degrees, the planes x equals plus or minus z and y equals plus or minus z. A real frustum may be narrower, wider, or off center. So the textbook first shears it, moving the center of the near rectangle onto the z axis, which makes it symmetric. Then it scales x and y so the sides sit at forty five degrees, without touching z. Finally it applies N. The product N times S times H is the perspective matrix that frustum returns, and with a symmetric frustum the shear disappears, giving the simpler matrix that perspective returns.

## 6. Why depth is nonlinear

Plug alpha and beta back in and the depth after the divide is a constant plus a multiple of one over z. That is a hyperbola. Two consequences. First, it is monotonic: if one point is farther than another, its depth is larger, so the z-buffer still sorts correctly. Second, it is very uneven. The curve shoots up right after the near plane and then flattens. Most of the range from minus one to one is used up close to the camera, and distant objects share a thin slice near plus one. Compare the dashed straight line, which is what orthographic projection gives.

## 7. Numbers: how near controls precision

Let us put numbers on it. With near one and far one hundred, distance two maps to zero point zero one, distance ten to zero point eight one eight, and distance fifty to zero point nine eight. Half the range is spent between distances one and two. With near one tenth, distance one already maps to zero point eight, and distance ten to zero point nine eight two. With near one hundredth, distance one maps to zero point nine eight. The entire visible scene must share the last one percent of the range, and with a fixed number of depth bits, distant surfaces round to the same value and fight. The rule: precision depends on the ratio far over near, and near matters far more than far. Push near out as far as your scene allows before worrying about far.

