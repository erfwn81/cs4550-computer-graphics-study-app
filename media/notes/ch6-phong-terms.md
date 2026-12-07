# The Phong model term by term

Speaker notes and lecture transcript. CS4550 Computer Graphics Study Hub.

## 1. The Phong model, term by term

In this explainer we build the Phong reflection model slowly, one term at a time, and evaluate it on a single example so that every symbol has a number attached. By the end you should be able to evaluate any Phong question on an exam without hesitation.

## 2. Set the scene

Our example: a floor point with normal zero, one, zero. The light is up and to the left, so l is minus zero point six, zero point eight, zero. The viewer is up and to the right, so v is zero point eight, zero point six, zero. All three are unit vectors that start at the surface point, and the picture is drawn to scale. The material has k a zero point two, k d zero point seven, k s zero point five and shininess twenty. All light intensities are one. We will add up three terms.

## 3. Term 1: ambient

The ambient term needs no vectors at all. It is k a times L a, so zero point two times one, which is zero point two. Because no vector appears, every point of every surface with this material gets the same zero point two. On its own it would draw a flat silhouette. Its job is to keep surfaces that face away from the light from going completely black.

## 4. Term 2: diffuse

The diffuse term follows Lambert’s cosine law. First the dot product of l and n: minus zero point six times zero, plus zero point eight times one, plus zero. That is zero point eight, the cosine of about thirty seven degrees. Multiply by k d and L d: zero point seven times zero point eight gives zero point five six. Notice that v never appeared. Wherever the viewer stands, this point has the same diffuse brightness. If the light were below the surface, the dot product would be negative, and the max with zero turns it into zero: no direct light.

## 5. Term 3: specular

The specular term needs the mirror direction r. r is two times l dot n times n, minus l. Two times zero point eight times zero, one, zero is zero, one point six, zero. Subtract l, which means adding zero point six to x, and get zero point six, zero point eight, zero. The sideways part flipped sign, the normal part stayed: a mirror. r dot v is zero point six times zero point eight plus zero point eight times zero point six, which is zero point nine six. The viewer is only about sixteen degrees from the mirror direction. Raise it to the shininess, twenty: zero point nine six to the twentieth is about zero point four four two. Times k s, zero point five, gives about zero point two two one. Even sixteen degrees off the mirror direction, the exponent has already cut the highlight by more than half.

## 6. Add it up

Now we add the three terms. Zero point two plus zero point five six plus zero point two two one is about zero point nine eight one. That is just under one, so no clamping is needed, but a slightly shinier setup would saturate. Suppose the light is a point source at distance two with attenuation coefficients a equal one, b zero and c zero point two five. The denominator is one plus zero plus zero point two five times four, which is two, so the factor is one half. Apply it to diffuse and specular only: zero point two plus half of zero point seven eight one, about zero point five nine zero. The ambient part is never attenuated.

## 7. What each term depends on

Keep this table in your head. Ambient uses only the coefficients and depends on nothing geometric. Diffuse uses l dot n and does not depend on the viewer. Specular uses r dot v to the alpha in Phong, or n dot h to the beta in Blinn-Phong, and it is the only term that depends on the viewer. Every term is evaluated per color channel, and attenuation touches only diffuse and specular.

