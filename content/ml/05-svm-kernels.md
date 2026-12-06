---
id: ml-05
subject: ml
order: 5
title: "Support vector machines and kernels"
minutes: 30
summary: "The maximum-margin classifier, soft margins and the hinge loss, the dual problem and support vectors, and the kernel trick."
---

## 5.1 Maximum-margin classification

**Setting.** Labels are $y_i\in\{-1,+1\}$. The classifier is $\mathrm{sign}\big(f(x)\big)$ with $f(x)=w^\top x+b$, and its decision boundary is the hyperplane $w^\top x+b=0$.

When the data are linearly separable, infinitely many hyperplanes separate them. The support vector machine (SVM) selects the hyperplane farthest from the nearest training points. Under this choice, small perturbations of the points do not change their predicted labels.

**Derivation of the margin.**
1. The distance from $x_i$ to the hyperplane is $\lvert w^\top x_i+b\rvert/\|w\|$.
2. Multiplying $w$ and $b$ by a common positive constant leaves the hyperplane unchanged. The scale can therefore be fixed so that the nearest points satisfy $y_i(w^\top x_i+b)=1$.
3. Under this normalisation the nearest points lie at distance $1/\|w\|$. The *margin*, the gap between the parallel hyperplanes $w^\top x+b=\pm1$, equals $2/\|w\|$.

Maximising the margin is thus equivalent to minimising $\|w\|$.

**Definition 5.1.** The *hard-margin SVM* solves

$$
\min_{w,b}\ \tfrac12\|w\|^2\quad\text{subject to}\quad y_i(w^\top x_i+b)\ge1\ \text{ for all } i.
$$

This is a convex quadratic programme. A large margin acts as a form of regularisation.

## 5.2 Soft margins and the hinge loss

Real data are seldom separable, so margin violations are permitted at a cost. The slack variable $\xi_i\ge0$ measures how far point $i$ lies inside the margin or on the wrong side of the boundary.

**Definition 5.2.** The *soft-margin SVM* solves

$$
\min_{w,b,\xi}\ \tfrac12\|w\|^2+C\sum_{i=1}^n\xi_i\quad\text{subject to}\quad y_i(w^\top x_i+b)\ge1-\xi_i,\ \ \xi_i\ge0.
$$

**Proposition 5.3.** At the optimum, $\xi_i=\max\big(0,\,1-y_if(x_i)\big)$, the *hinge loss* of point $i$. The soft-margin SVM is therefore equivalent to minimising hinge loss plus an $L_2$ penalty on $w$.

**Remarks.**
- The quantity $y_if(x_i)$ is positive exactly when the prediction is correct. It is at least $1$ when the point is correct and outside the margin, in which case the hinge loss is zero.
- A *large* $C$ makes violations expensive and produces a narrow margin: low bias, high variance.
- A *small* $C$ produces a wider margin and stronger regularisation.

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

## 5.3 The dual problem and support vectors

Attach a Lagrange multiplier $\alpha_i\ge0$ to each constraint $y_i(w^\top x_i+b)\ge1-\xi_i$. Eliminating $w$, $b$ and $\xi$ yields an equivalent problem in the $\alpha_i$ alone.

**Theorem 5.4 (SVM dual).** The soft-margin SVM is equivalent to

$$
\max_{\alpha}\ \sum_{i=1}^n\alpha_i-\frac12\sum_{i=1}^n\sum_{j=1}^n\alpha_i\alpha_j\,y_iy_j\,x_i^\top x_j\quad\text{subject to}\quad 0\le\alpha_i\le C,\ \ \sum_{i=1}^n\alpha_iy_i=0.
$$

**Interpretation of the solution.**
- The weight vector is a weighted sum of training points: $w=\sum_i\alpha_iy_ix_i$.
- $\alpha_i$ measures how strongly point $i$ constrains the boundary. Points strictly outside the margin have $\alpha_i=0$ and do not affect the solution.
- Predictions take the form $\mathrm{sign}\big(\sum_i\alpha_iy_i\,x_i^\top x+b\big)$.

**Definition 5.5.** The training points with $\alpha_i>0$ are the *support vectors*. They lie on or inside the margin, and the solution depends on them alone.

Both training and prediction depend on the data only through inner products $x_i^\top x_j$.

## 5.4 The kernel trick

Let $\phi$ be a feature map into a richer space, for example the space of all degree-2 products of the coordinates. A linear separator in that space corresponds to a curved boundary in the original space.

**Definition 5.6.** A *kernel* is a function $k(x,z)=\phi(x)^\top\phi(z)$. Since the dual requires only inner products, replacing $x_i^\top x_j$ by $k(x_i,x_j)$ trains a linear SVM in the feature space without ever computing $\phi(x)$. This substitution is the *kernel trick*.

**Standard kernels.**
- *Polynomial kernel* $k(x,z)=(x^\top z+1)^p$. Its feature space consists of all monomials up to degree $p$.
- *RBF (Gaussian) kernel* $k(x,z)=\exp(-\gamma\|x-z\|^2)$. Its feature space is infinite-dimensional. The kernel behaves as a similarity that decays with distance, and a larger $\gamma$ produces more local, more irregular boundaries.

**Theorem 5.7 (Mercer's condition).** A symmetric function $k$ is a valid kernel if and only if every Gram matrix $K_{ij}=k(x_i,x_j)$ it produces is positive semi-definite. This condition keeps the dual a convex problem.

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
