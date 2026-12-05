---
id: ml-08
subject: ml
order: 8
title: "Principal component analysis"
minutes: 30
summary: "Derive the first principal component as the top eigenvector of the covariance, connect it to the SVD, and use variance explained."
---

## Derivation

Centre the data so each column of $X\in\mathbb R^{n\times d}$ has mean zero. The sample covariance is $S=\frac1nX^\top X$. The projection of a point onto a unit vector $w$ is $w^\top x$, and the variance of the projected data is $w^\top Sw$.

**First principal component**: maximise $w^\top Sw$ subject to $\|w\|=1$. The Lagrangian $w^\top Sw-\lambda(w^\top w-1)$ has gradient zero when $Sw=\lambda w$. So $w$ is an eigenvector of $S$ and the variance is $w^\top Sw=\lambda$; choose the eigenvector with the **largest eigenvalue**. The next components are the next eigenvectors (orthogonal because $S$ is symmetric). Keeping the top $k$ components gives the best rank-$k$ linear approximation, i.e. it minimises the squared reconstruction error, which equals the sum of the discarded eigenvalues.

**Variance explained** by the first $k$ components is $\sum_{i\le k}\lambda_i/\sum_i\lambda_i$.

```quiz
type: fill
q: The first principal component is the eigenvector of the {{c}} matrix with the {{e}} eigenvalue.
blank: c | covariance | sample covariance
blank: e | largest | largest | maximum | top
exp: Maximising $w^\top Sw$ with $\|w\|=1$ gives $Sw=\lambda w$, with variance $\lambda$.
diff: 1
tag: pca
```

```quiz
type: numeric
q: The covariance matrix has eigenvalues 4 and 1. What fraction of the variance does the first principal component explain?
ans: 0.8
tol: 0.001
exp: $4 / (4 + 1) = 0.8$.
diff: 1
tag: variance-explained
```

```quiz
type: explain
q: Derive why the first principal component is the top eigenvector of the covariance matrix.
model: After centring the data, the variance of the projection onto a unit vector $w$ is $w^\top Sw$ where $S$ is the sample covariance. To find the direction of maximum variance we maximise $w^\top Sw$ subject to $w^\top w=1$. Introduce a Lagrange multiplier $\lambda$; setting the gradient of $w^\top Sw-\lambda(w^\top w-1)$ to zero gives $Sw=\lambda w$, so $w$ must be an eigenvector. Then the variance equals $w^\top Sw=\lambda$, so it is maximised by the eigenvector with the largest eigenvalue. Subsequent components are the next eigenvectors, orthogonal since $S$ is symmetric.
rubric: Writes the objective $w^\top Sw$ with the unit-norm constraint
rubric: Uses a Lagrange multiplier to reach $Sw=\lambda w$
rubric: Concludes variance $=\lambda$ so choose the largest eigenvalue
diff: 3
tag: pca
```

## PCA via the SVD, practical points

If $X=U\Sigma V^\top$ is the SVD of the centred data, then $X^\top X=V\Sigma^2V^\top$: the **principal directions are the columns of $V$** and the eigenvalues of $S$ are $\sigma_i^2/n$. The principal-component scores are $XV=U\Sigma$. Computing via the SVD is numerically stable and avoids forming $X^\top X$.

Practical points: always **centre**; **scale** features if they have different units (otherwise large-variance features dominate); PCA is linear, unsupervised and finds directions of high variance, which are not necessarily the most predictive. In finance the first three components of the yield curve are famously *level, slope and curvature*, and PCA of a return covariance matrix gives a market factor and a few sector factors.

```quiz
type: mcq
q: If $X=U\Sigma V^\top$ is the SVD of the centred data matrix, the principal directions are
opt: Columns of $U$
opt*: Columns of $V$
opt: Diagonal entries of $\Sigma$
opt: Rows of $U$
exp: $V$ holds the right singular vectors, which are the eigenvectors of $X^\top X$. The eigenvalues are $\sigma_i^2/n$.
diff: 2
tag: svd
```

```quiz
type: tf
q: PCA should be applied to unscaled data even when features are in very different units.
ans: false
exp: Features with large numeric variance dominate the components, so standardise (or use the correlation matrix) when units differ.
diff: 1
tag: pca
```

```quiz
type: mcq
q: Which statement about PCA is correct?
opt: It uses the class labels
opt*: Directions of highest variance are not necessarily the most useful for prediction
opt: It is a non-linear method
opt: It maximises the reconstruction error
exp: PCA is unsupervised; a low-variance direction can be the one that separates the classes.
diff: 2
tag: pca
```

```cards
front: PCA objective
back: Maximise $w^\top Sw$ subject to $\|w\|=1$: $Sw=\lambda w$; pick the largest eigenvalue.
front: PCA via SVD
back: Centred $X=U\Sigma V^\top$: principal directions = columns of $V$; eigenvalues $\sigma_i^2/n$; scores = $U\Sigma$.
front: Variance explained
back: $\sum_{i\le k}\lambda_i\big/\sum_i\lambda_i$.
front: PCA caveats
back: Centre, scale features, linear and unsupervised; high variance is not high predictive value.
```
