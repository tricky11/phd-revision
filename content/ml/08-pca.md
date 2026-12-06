---
id: ml-08
subject: ml
order: 8
title: "Principal component analysis"
minutes: 30
summary: "The first principal component as the leading eigenvector of the covariance matrix, the connection with the singular value decomposition, and variance explained."
---

## 8.1 Setting

Data in $d$ dimensions frequently vary mainly along a few directions. *Principal component analysis* (PCA) identifies those directions, so that each point can be described by $k\ll d$ coordinates with minimal loss of information.

**Notation.**
- The data matrix $X\in\mathbb R^{n\times d}$ has $i$-th row $x_i^\top$ and is *centred*: each column has mean zero.
- The sample covariance matrix is $S=\frac1nX^\top X$. It is a $d\times d$ symmetric matrix whose entry $S_{jl}$ is the covariance of features $j$ and $l$. (Dividing by $n-1$ instead of $n$ does not change the directions.)

**Lemma 8.1 (variance along a direction).** For a unit vector $w$, the coordinates $w^\top x_i$ of the points along $w$ have mean zero and variance

$$
\frac1n\sum_{i=1}^n(w^\top x_i)^2=\frac1n\,w^\top X^\top Xw=w^\top Sw.
$$

## 8.2 Derivation of the principal components

**Definition 8.2.** The *first principal component* is the unit vector $w$ that maximises $w^\top Sw$. The constraint $\|w\|=1$ is essential: without it the variance could be made arbitrarily large by scaling $w$.

**Theorem 8.3.** The first principal component is an eigenvector of $S$ with the largest eigenvalue, and the variance along it equals that eigenvalue.

*Proof.* Form the Lagrangian $w^\top Sw-\lambda(w^\top w-1)$. Its gradient $2Sw-2\lambda w$ vanishes exactly when

$$
Sw=\lambda w,
$$

so a constrained maximiser is an eigenvector of $S$. For such $w$ the variance is $w^\top Sw=\lambda\,w^\top w=\lambda$. The maximum is therefore attained at an eigenvector with the largest eigenvalue. $\square$

**Subsequent components.** Order the eigenvalues as $\lambda_1\ge\lambda_2\ge\dots\ge\lambda_d\ge0$. The $j$-th principal component is the eigenvector for $\lambda_j$. Because $S$ is symmetric, the components are mutually orthogonal.

**Proposition 8.4 (optimal reconstruction).** Projecting onto the top $k$ components gives the best rank-$k$ linear approximation of the data in squared error. The minimal reconstruction error is $n\sum_{i=k+1}^d\lambda_i$, that is, $n$ times the sum of the discarded eigenvalues.

**Definition 8.5.** The *proportion of variance explained* by the first $k$ components is

$$
\frac{\sum_{i=1}^k\lambda_i}{\sum_{i=1}^d\lambda_i}.
$$

**Example 8.6.** The matrix $S=\begin{pmatrix}2&1\\1&2\end{pmatrix}$ has eigenvalues $3$ and $1$, with eigenvectors $\tfrac{1}{\sqrt2}(1,1)$ and $\tfrac1{\sqrt2}(1,-1)$. The two features are positively correlated, so the first component is their normalised sum. It explains $3/4$ of the variance.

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

## 8.3 Computation by the singular value decomposition

Write the singular value decomposition of the centred data as $X=U\Sigma V^\top$, where
- $U$ ($n\times d$) and $V$ ($d\times d$) have orthonormal columns;
- $\Sigma=\mathrm{diag}(\sigma_1,\dots,\sigma_d)$ contains the singular values. In this section $\Sigma$ denotes this matrix, not a covariance.

**Proposition 8.7.** The principal directions are the columns of $V$, and the eigenvalues of $S$ are $\lambda_i=\sigma_i^2/n$. The principal-component scores are $XV=U\Sigma$.

*Proof.* $X^\top X=V\Sigma U^\top U\Sigma V^\top=V\Sigma^2V^\top$, which is an eigen-decomposition of $X^\top X=nS$. $\square$

The SVD route is numerically more stable than forming $X^\top X$ and diagonalising it.

## 8.4 Practical considerations

- *Centring* is required; without it the first component points towards the mean.
- *Scaling.* Features measured in different units should be standardised, since otherwise those with large variance dominate.
- *Scope.* PCA is linear and unsupervised. It finds directions of high variance, which need not be the directions most predictive of a target.
- *Applications in finance.* The first three principal components of yield-curve changes are conventionally interpreted as *level*, *slope* and *curvature*. PCA of a covariance matrix of asset returns typically yields a market factor followed by a few sector factors.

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
