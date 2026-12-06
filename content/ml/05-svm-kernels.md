---
id: ml-05
subject: ml
order: 5
title: "Support vector machines and kernels"
minutes: 30
summary: "Maximum margin, hinge loss, support vectors, the dual, and the kernel trick."
---

## Maximum-margin classification

**Setting.** Labels are $y_i\in\{-1,+1\}$ and the classifier is $\mathrm{sign}\big(f(x)\big)$ with $f(x)=w^\top x+b$. The decision boundary is the hyperplane $w^\top x+b=0$.

**The idea.** If the data can be separated, many hyperplanes do it. The SVM picks the one that stays as far as possible from the closest training points. This is the most robust choice: small perturbations of the points will not flip their predicted labels.

**Computing the margin.**
1. The distance from a point $x_i$ to the hyperplane is $\lvert w^\top x_i+b\rvert/\|w\|$.
2. Rescaling $w$ and $b$ by the same constant does not move the hyperplane, so we may choose the scale where the closest points satisfy $y_i(w^\top x_i+b)=1$.
3. Their distance is then $1/\|w\|$, and the gap between the two parallel hyperplanes $w^\top x+b=\pm1$ is $2/\|w\|$.

So maximising the margin is the same as minimising $\|w\|$. This gives the **hard-margin SVM**:

$$
\min_{w,b}\ \tfrac12\|w\|^2\quad\text{subject to}\quad y_i(w^\top x_i+b)\ge1\ \text{ for all } i.
$$

It is a convex quadratic programme. A large margin acts as regularisation and generalises better.

**Soft margin.** Real data are rarely separable, so we allow violations. A slack variable $\xi_i\ge0$ measures how far point $i$ falls inside the margin or on the wrong side:

$$
\min_{w,b,\xi}\ \tfrac12\|w\|^2+C\sum_{i=1}^n\xi_i\quad\text{subject to}\quad y_i(w^\top x_i+b)\ge1-\xi_i,\ \ \xi_i\ge0.
$$

At the optimum $\xi_i=\max\big(0,\,1-y_if(x_i)\big)$, which is the **hinge loss**. So the soft-margin SVM is hinge loss plus an $L_2$ penalty on $w$.
- The quantity $y_if(x_i)$ is positive when the prediction is correct, and at least 1 when the point is correct with room to spare.
- **Large $C$** makes violations expensive: a narrow margin, low bias and high variance.
- **Small $C$** gives a wider margin and more regularisation.

```quiz
type: mcq
q: In the hard-margin SVM the width of the margin (distance between the two supporting hyperplanes) is
opt: $\|w\|$
opt: $1/\|w\|$
opt*: $2/\|w\|$
opt: $2\|w\|$
exp: The hyperplanes $w^\top x+b=+1$ and $w^\top x+b=-1$ are $2/\|w\|$ apart, so maximising the margin means minimising $\|w\|$.
diff: 2
tag: margin
```

```quiz
type: mcq
q: In the soft-margin SVM, increasing $C$
opt: Widens the margin and increases regularisation
opt*: Penalises margin violations more, giving a narrower margin and a risk of overfitting
opt: Has no effect
opt: Removes support vectors
exp: $C$ is the price of slack. A large $C$ approaches the hard-margin solution.
diff: 2
tag: soft-margin
```

```quiz
type: fill
q: The SVM loss for a point is the {{h}} loss $\max(0,\,1-{{m}})$, where the second term is the label times the score.
blank: h | hinge
blank: m | y f(x) | y_i f(x_i) | y*f(x) | y·f(x)
exp: Points with margin at least 1 incur no loss.
diff: 1
tag: hinge
```

## Dual form, support vectors and the kernel trick

**The dual.** Attach a Lagrange multiplier $\alpha_i\ge0$ to each constraint $y_i(w^\top x_i+b)\ge1-\xi_i$. Eliminating $w$, $b$ and $\xi$ gives an equivalent problem in the $\alpha_i$ alone:

$$
\max_{\alpha}\ \sum_{i=1}^n\alpha_i-\frac12\sum_{i=1}^n\sum_{j=1}^n\alpha_i\alpha_j\,y_iy_j\,x_i^\top x_j\quad\text{subject to}\quad 0\le\alpha_i\le C,\ \ \sum_{i=1}^n\alpha_iy_i=0.
$$

**Reading the solution.**
- The weights are a weighted sum of training points: $w=\sum_i\alpha_iy_ix_i$.
- $\alpha_i$ is how hard point $i$ pushes on the boundary. Points comfortably on the right side have $\alpha_i=0$ and do not matter at all.
- The points with $\alpha_i>0$ are the **support vectors**, lying on or inside the margin.
- The prediction is $\mathrm{sign}\big(\sum_i\alpha_iy_i\,x_i^\top x+b\big)$.

Both training and prediction touch the data **only through inner products** $x_i^\top x_j$.

**Kernel trick.** Map each point through a feature map $\phi$ into a richer space, for example all degree-2 products of the coordinates. A linear separator there is a curved boundary in the original space. Because only inner products are needed, we can replace $x_i^\top x_j$ by a **kernel** $k(x_i,x_j)=\phi(x_i)^\top\phi(x_j)$ that computes that inner product directly, without ever forming $\phi(x)$.
- **Polynomial kernel** $k(x,z)=(x^\top z+1)^p$: all monomials up to degree $p$.
- **RBF (Gaussian) kernel** $k(x,z)=\exp(-\gamma\|x-z\|^2)$: an infinite-dimensional feature space. It acts like a similarity that decays with distance, and a larger $\gamma$ gives more local, wigglier boundaries.

A function is a valid (Mercer) kernel iff every Gram matrix $K_{ij}=k(x_i,x_j)$ it produces is positive semi-definite. That keeps the dual a convex problem.

```quiz
type: mcq
q: Which points determine the SVM solution?
opt: All training points equally
opt*: The support vectors (points with nonzero dual variable, on or inside the margin)
opt: Only misclassified points
opt: The mean of each class
exp: Points strictly outside the margin have $\alpha = 0$ and can be removed without changing the solution.
diff: 2
tag: support-vectors
```

```quiz
type: explain
q: Explain the kernel trick and why it works for the SVM.
model: The SVM dual and the decision function depend on the data only through inner products between points. If we map points with a feature map $\phi$ into a higher-dimensional space, we only need $\phi(x)^\top\phi(z)$, which a kernel function $k(x,z)$ can compute directly without forming $\phi$. So the SVM learns a linear separator in the feature space (a non-linear boundary in the input space) at the cost of evaluating the kernel. The RBF kernel corresponds to an infinite-dimensional feature space. The kernel must be positive semi-definite (Mercer) for the dual to remain a convex problem.
rubric: Says the algorithm uses only inner products
rubric: Explains replacing the inner product with $k(x,z)=\phi(x)^\top\phi(z)$ without computing $\phi$
rubric: Mentions a standard kernel and the positive semi-definite requirement
diff: 3
tag: kernels
```

```quiz
type: tf
q: With an RBF kernel, a hard-margin SVM can perfectly separate any labelled training set whose points are all distinct.
ans: true
exp: The RBF Gram matrix of distinct points is positive definite (the feature space is infinite-dimensional), so a separating hyperplane exists in feature space. That flexibility is why $\gamma$ and $C$ must be tuned to avoid overfitting.
diff: 3
tag: kernels
```

```cards
front: Hard-margin SVM
back: $\min\ \tfrac12\|w\|^2$ s.t. $y_i(w^\top x_i+b)\ge1$; margin $2/\|w\|$.
front: Soft margin / hinge loss
back: $\min\ \tfrac12\|w\|^2+C\sum_i\xi_i$; hinge loss $\max\big(0,\,1-y\,f(x)\big)$.
front: Support vectors
back: Points with $\alpha_i>0$ lying on or inside the margin; $w=\sum_i\alpha_i y_i x_i$.
front: Kernel trick
back: Replace $x^\top z$ with $k(x,z)=\phi(x)^\top\phi(z)$; needs a PSD Gram matrix (Mercer).
front: Common kernels
back: Polynomial $(x^\top z+1)^p$; RBF $\exp(-\gamma\|x-z\|^2)$.
```
