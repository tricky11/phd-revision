---
id: ml-05
subject: ml
order: 5
title: "Support vector machines and kernels"
minutes: 30
summary: "Maximum margin, hinge loss, support vectors, the dual, and the kernel trick."
---

## Maximum-margin classification

For labels $y_i\in\{\pm1\}$ and a linear classifier $\mathrm{sign}(w^\top x+b)$, the **margin** of a separating hyperplane is the distance to the closest point. Scaling so the closest points satisfy $y_i(w^\top x_i+b)=1$, the margin is $1/\|w\|$ on each side (total width $2/\|w\|$). **Hard-margin SVM**:
$$\min_{w,b}\ \tfrac12\|w\|^2\quad\text{s.t.}\quad y_i(w^\top x_i+b)\ge1.$$
Maximising the margin means minimising $\|w\|$, and a large margin gives better generalisation (it is a form of regularisation).

**Soft margin** allows violations with slack $\xi_i\ge0$: $\min\tfrac12\|w\|^2+C\sum_i\xi_i$ s.t. $y_i(w^\top x_i+b)\ge1-\xi_i$. Equivalently it minimises the **hinge loss** $\max(0,1-y_if(x_i))$ plus $\|w\|^2$ regularisation. Large $C$ penalises errors heavily (low bias, high variance); small $C$ gives a wider margin and more regularisation.

```quiz
type: mcq
q: In the hard-margin SVM the width of the margin (distance between the two supporting hyperplanes) is
opt: $\|w\|$
opt: $1/\|w\|$
opt*: $2/\|w\|$
opt: $2\|w\|$
exp: The hyperplanes $w\cdot x+b=+1$ and $-1$ are $2/\|w\|$ apart, so maximising the margin means minimising $\|w\|$.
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

The dual is: maximise $\sum_i\alpha_i-\frac12\sum_{i,j}\alpha_i\alpha_jy_iy_j\,x_i^\top x_j$ subject to $0\le\alpha_i\le C$ and $\sum_i\alpha_iy_i=0$. The solution is $w=\sum_i\alpha_iy_ix_i$, and **only points with $\alpha_i>0$ matter**: the **support vectors**, lying on or inside the margin. The prediction $\mathrm{sign}\big(\sum_i\alpha_iy_i\,x_i^\top x+b\big)$ depends on the data only through inner products.

**Kernel trick**: replace $x_i^\top x_j$ with $k(x_i,x_j)=\varphi(x_i)^\top\varphi(x_j)$ and you get a linear classifier in a (possibly infinite-dimensional) feature space without computing $\varphi$. Examples: polynomial $(x^\top z+1)^d$; RBF $\exp(-\gamma\|x-z\|^2)$. A valid (Mercer) kernel has a positive semi-definite Gram matrix.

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
back: $\min\ \tfrac12\|w\|^2+C\sum_i\xi_i$; hinge $=\max(0,\,1-y\,f(x))$.
front: Support vectors
back: Points with $\alpha_i>0$ lying on or inside the margin; $w=\sum_i\alpha_i y_i x_i$.
front: Kernel trick
back: Replace $x^\top z$ with $k(x,z)=\phi(x)^\top\phi(z)$; needs a PSD Gram matrix (Mercer).
front: Common kernels
back: Polynomial $(x^\top z+1)^d$; RBF $\exp(-\gamma\|x-z\|^2)$.
```
