---
id: ml-08
subject: ml
order: 8
title: "Principal component analysis"
minutes: 30
summary: "Derive the first principal component as the top eigenvector of the covariance, connect it to the SVD, and use variance explained."
---

## Derivation

**Goal.** Data in $d$ dimensions often vary mostly along a few directions. PCA finds those directions so we can describe each point with $k\ll d$ numbers while losing as little as possible.

**Setup.** Centre the data so each column of $X\in\mathbb R^{n\times d}$ has mean zero; row $i$ is the point $x_i^\top$. The sample covariance matrix is $S=\frac1nX^\top X$, a $d\times d$ symmetric matrix with $S_{jl}$ the covariance of features $j$ and $l$. (Some texts divide by $n-1$; it does not change the directions.)

**Variance along a direction.** For a unit vector $w$, each point's coordinate along $w$ is $w^\top x_i$. These have mean zero, so their variance is

$$
\frac1n\sum_{i=1}^n(w^\top x_i)^2=\frac1n\,w^\top X^\top Xw=w^\top Sw.
$$

**First principal component.** Maximise $w^\top Sw$ subject to $\|w\|=1$. The constraint matters, because without it we could make the variance as large as we like by scaling $w$.
- Form the Lagrangian $w^\top Sw-\lambda(w^\top w-1)$.
- Its gradient is $2Sw-2\lambda w$, which is zero when $Sw=\lambda w$. So $w$ must be an **eigenvector** of $S$.
- For such a $w$, the variance is $w^\top Sw=\lambda\,w^\top w=\lambda$, the eigenvalue.
- To maximise the variance, choose the eigenvector with the **largest eigenvalue**.

**Further components.** The next components are the next eigenvectors, in decreasing order of eigenvalue $\lambda_1\ge\lambda_2\ge\dots\ge\lambda_d\ge0$. They are mutually orthogonal because $S$ is symmetric.

**Reconstruction.** Keeping the top $k$ components gives the best rank-$k$ linear approximation of the data: it minimises the squared reconstruction error, and that error equals $n$ times the sum of the discarded eigenvalues, $n\sum_{i=k+1}^d\lambda_i$.

**Variance explained** by the first $k$ components is $\sum_{i=1}^k\lambda_i\big/\sum_{i=1}^d\lambda_i$.

*Example:* $S=\begin{pmatrix}2&1\\1&2\end{pmatrix}$ has eigenvalues 3 and 1, with eigenvectors $\tfrac{1}{\sqrt2}(1,1)$ and $\tfrac1{\sqrt2}(1,-1)$. The two features move together, so the first component is their normalised sum and explains $3/4$ of the variance.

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

Write the SVD of the centred data as $X=U\Sigma V^\top$:
- $U$ ($n\times d$) and $V$ ($d\times d$) have orthonormal columns.
- $\Sigma=\mathrm{diag}(\sigma_1,\dots,\sigma_d)$ holds the singular values. In this section $\Sigma$ means the singular-value matrix, not a covariance.

Then $X^\top X=V\Sigma U^\top U\Sigma V^\top=V\Sigma^2V^\top$, which is an eigen-decomposition. So the **principal directions are the columns of $V$**, and the eigenvalues of $S$ are $\lambda_i=\sigma_i^2/n$. The principal-component scores are $XV=U\Sigma$. Computing via the SVD is numerically stable and avoids forming $X^\top X$.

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
back: $\sum_{i=1}^k\lambda_i\big/\sum_{i=1}^d\lambda_i$, with eigenvalues sorted $\lambda_1\ge\dots\ge\lambda_d$.
front: PCA caveats
back: Centre, scale features, linear and unsupervised; high variance is not high predictive value.
```
