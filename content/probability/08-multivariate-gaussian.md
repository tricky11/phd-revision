---
id: prob-08
subject: probability
order: 8
title: "The multivariate Gaussian"
minutes: 45
summary: "Gaussian random vectors: definition, density and its geometry, affine maps, marginals, the equivalence of uncorrelatedness and independence under joint Gaussianity, conditional distributions with derivation, and sampling via the Cholesky factor."
---

## 8.1 Random vectors

A *random vector* $X=(X_1,\dots,X_d)^\top$ is a column of $d$ random variables. The variable $X_i$ is its $i$-th *component*.

**Definition 8.1.**
- The *mean vector* is $\mu=E[X]\in\mathbb R^d$, with $\mu_i=E[X_i]$.
- The *covariance matrix* is the $d\times d$ matrix

  $$
  \Sigma=E\big[(X-\mu)(X-\mu)^\top\big],\qquad \Sigma_{ij}=\mathrm{Cov}(X_i,X_j).
  $$

  Its diagonal entries $\Sigma_{ii}=\mathrm{Var}(X_i)$ are the variances.

**Proposition 8.2.** $\Sigma$ is symmetric and positive semi-definite, since for every $a\in\mathbb R^d$

$$
a^\top\Sigma a=\mathrm{Var}(a^\top X)\ge 0.
$$

**The bivariate case.** For a pair $(X,Y)$ with standard deviations $\sigma_X,\sigma_Y$ and correlation $\rho$,

$$
\mu=\begin{pmatrix}\mu_X\\ \mu_Y\end{pmatrix},\qquad \Sigma=\begin{pmatrix}\sigma_X^2 & \rho\,\sigma_X\sigma_Y\\ \rho\,\sigma_X\sigma_Y & \sigma_Y^2\end{pmatrix}.
$$

The multivariate Gaussian is the standard model for a random vector whose components are dependent, such as asset returns, measurement errors or regression coefficients. It is determined by $\mu$ and $\Sigma$, and it is closed under affine maps, marginalisation and conditioning. These properties underlie linear regression, principal component analysis, the Kalman filter and mean–variance portfolio theory.

## 8.2 Definition and density

**Definition 8.3.** A random vector $X$ is *(jointly) Gaussian*, written $X\sim N(\mu,\Sigma)$, if every linear combination $a^\top X=\sum_i a_iX_i$ has a univariate normal distribution (a constant counts as a degenerate normal).

**Proposition 8.4 (construction).** Let $Z=(Z_1,\dots,Z_k)^\top$ have independent $N(0,1)$ components, let $A\in\mathbb R^{d\times k}$, and let $\mu\in\mathbb R^d$. Then $X=\mu+AZ\sim N(\mu,AA^\top)$. Conversely, every Gaussian vector can be represented in this form.

**Theorem 8.5 (density).** If $\Sigma$ is positive definite, $X\sim N(\mu,\Sigma)$ has density

$$
f(x)=\frac{1}{(2\pi)^{d/2}(\det\Sigma)^{1/2}}\exp\!\Big(-\tfrac12\,(x-\mu)^\top\Sigma^{-1}(x-\mu)\Big),\qquad x\in\mathbb R^d.
$$

**Structure of the density.**
- *The exponent.* The quadratic form $(x-\mu)^\top\Sigma^{-1}(x-\mu)$ is the squared *Mahalanobis distance* from $x$ to $\mu$: distance measured in standard-deviation units, adjusted for correlation. For $d=1$ it reduces to $(x-\mu)^2/\sigma^2$, recovering the univariate density.
- *The normalising constant.* $(\det\Sigma)^{1/2}$ generalises $\sigma$: greater dispersion gives a lower peak.
- *Level sets.* Points at equal Mahalanobis distance have equal density, so the contours are ellipsoids centred at $\mu$. Their principal axes point along the eigenvectors of $\Sigma$, with semi-axis lengths proportional to the square roots of the eigenvalues.
  - A diagonal $\Sigma$ gives axis-aligned contours.
  - Positive correlation tilts them towards the line $y=x$; negative correlation tilts them the other way.

## 8.3 Fundamental properties

**Theorem 8.6 (affine maps).** For $A\in\mathbb R^{m\times d}$ and $b\in\mathbb R^m$,

$$
AX+b\sim N\big(A\mu+b,\ A\Sigma A^\top\big).
$$

*Proof.*
- Any linear combination of $AX+b$ is a linear combination of $X$ plus a constant, hence normal.
- The mean is $A\mu+b$.
- The covariance is $E\big[A(X-\mu)(X-\mu)^\top A^\top\big]=A\Sigma A^\top$. $\square$

In particular, $\mathrm{Var}(w^\top X)=w^\top\Sigma w$; for instance, this is the variance of a portfolio with weight vector $w$.

**Theorem 8.7 (marginals).** Every sub-vector of a Gaussian vector is Gaussian, with mean and covariance given by the corresponding entries of $\mu$ and $\Sigma$. For example, $X_i\sim N(\mu_i,\Sigma_{ii})$.

*Proof.* Apply Theorem 8.6 with $A$ a coordinate-selection matrix. $\square$

**Theorem 8.8 (independence).** Let $X$ be jointly Gaussian. Two sub-vectors of $X$ are independent if and only if their cross-covariance is zero. In particular, jointly Gaussian random variables are independent if and only if they are uncorrelated.

*Proof sketch.*
- If the cross-covariance vanishes, $\Sigma$ is block-diagonal, and so is $\Sigma^{-1}$.
- The quadratic form then splits into a sum of two terms, one per block, and the density factorises.

For a bivariate normal with $\rho=0$,

$$
f(x,y)=\frac{1}{\sqrt{2\pi}\,\sigma_X}e^{-(x-\mu_X)^2/(2\sigma_X^2)}\cdot\frac{1}{\sqrt{2\pi}\,\sigma_Y}e^{-(y-\mu_Y)^2/(2\sigma_Y^2)}.\qquad\square
$$

The hypothesis of *joint* Gaussianity cannot be dropped; see Section 8.5.

```quiz
type: mcq
q: $X\sim N(\mu,\Sigma)$ and $A$ is a matrix. The covariance of $AX$ is
opt: $A\Sigma$
opt: $\Sigma A^\top A$
opt*: $A\Sigma A^\top$
opt: $A^\top\Sigma A$
exp: $\mathrm{Cov}(AX)=E[A(X-\mu)(X-\mu)^\top A^\top]=A\Sigma A^\top$.
diff: 2
tag: linear-map
```

## 8.4 Conditional distributions

**Theorem 8.9 (bivariate conditional distribution).** If $(X,Y)$ is bivariate normal, then

$$
X\mid Y=y\ \sim\ N\Big(\mu_X+\rho\,\frac{\sigma_X}{\sigma_Y}\,(y-\mu_Y),\ \ \sigma_X^2\,(1-\rho^2)\Big).
$$

*Proof.*
1. Let $\beta=\mathrm{Cov}(X,Y)/\mathrm{Var}(Y)=\rho\,\sigma_X/\sigma_Y$, and define the residual $E=X-\mu_X-\beta(Y-\mu_Y)$.
2. Then $\mathrm{Cov}(E,Y)=\mathrm{Cov}(X,Y)-\beta\,\mathrm{Var}(Y)=0$.
3. The pair $(E,Y)$ is an affine image of $(X,Y)$, hence jointly Gaussian (Theorem 8.6). By Theorem 8.8, $E$ is independent of $Y$.
4. Conditionally on $Y=y$, therefore, $E$ retains its unconditional distribution: normal with mean $0$ and variance $\sigma_X^2-\beta^2\sigma_Y^2=\sigma_X^2(1-\rho^2)$.
5. Since $X=\mu_X+\beta(y-\mu_Y)+E$ on $\{Y=y\}$, the result follows. $\square$

**Interpretation of the conditional mean.** In standardised units,

$$
\frac{E[X\mid Y=y]-\mu_X}{\sigma_X}=\rho\cdot\frac{y-\mu_Y}{\sigma_Y}.
$$

An observation of $Y$ that is $k$ standard deviations above its mean predicts $X$ to be $\rho k$ standard deviations above its mean.
- Since $\lvert\rho\rvert\le 1$, predictions are shrunk towards the mean (*regression to the mean*).
- As a function of $y$, the conditional mean is the *regression line* of $X$ on $Y$, with slope $\mathrm{Cov}(X,Y)/\mathrm{Var}(Y)$.

**Interpretation of the conditional variance.**
- The fraction $\rho^2$ of $\mathrm{Var}(X)$ is explained by $Y$, and the fraction $1-\rho^2$ remains.
- The conditional variance does not depend on the observed value $y$. This is a special feature of the Gaussian family.

**Theorem 8.10 (general conditional distribution).** Partition

$$
X=\begin{pmatrix}X_1\\ X_2\end{pmatrix},\qquad \mu=\begin{pmatrix}\mu_1\\ \mu_2\end{pmatrix},\qquad \Sigma=\begin{pmatrix}\Sigma_{11} & \Sigma_{12}\\ \Sigma_{21} & \Sigma_{22}\end{pmatrix},
$$

with $X_1\in\mathbb R^k$ and $X_2\in\mathbb R^{d-k}$. Here the subscripts $1$ and $2$ index *blocks* of components, not single components:
- $\Sigma_{11}=\mathrm{Cov}(X_1)$ and $\Sigma_{22}=\mathrm{Cov}(X_2)$;
- $\Sigma_{12}=\mathrm{Cov}(X_1,X_2)=E\big[(X_1-\mu_1)(X_2-\mu_2)^\top\big]$ is the cross-covariance, and $\Sigma_{21}=\Sigma_{12}^\top$.

If $\Sigma_{22}$ is invertible, then

$$
X_1\mid X_2=x_2\ \sim\ N\Big(\mu_1+\Sigma_{12}\Sigma_{22}^{-1}(x_2-\mu_2),\ \ \Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}\Big).
$$

The proof is that of Theorem 8.9 with $\beta$ replaced by the matrix $\Sigma_{12}\Sigma_{22}^{-1}$. The conditional covariance $\Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}$ is the *Schur complement* of $\Sigma_{22}$. For $d=2$:
- $\Sigma_{12}\Sigma_{22}^{-1}=\rho\sigma_X\sigma_Y/\sigma_Y^2=\rho\,\sigma_X/\sigma_Y$;
- $\Sigma_{11}-\Sigma_{12}^2/\Sigma_{22}=\sigma_X^2(1-\rho^2)$.

**Example 8.11.** Let $(X,Y)$ have zero means, $\sigma_X=2$, $\sigma_Y=1$ and $\rho=0.5$. Given $Y=2$:

$$
E[X\mid Y=2]=0.5\cdot\frac21\cdot 2=2,\qquad \mathrm{Var}(X\mid Y=2)=4\,(1-0.25)=3.
$$

```quiz
type: numeric
q: $(X,Y)$ is bivariate normal with unit variances and correlation $\rho=0.6$. Find $\mathrm{Var}(X\mid Y)$.
ans: 0.64
tol: 0.001
exp: $\sigma_X^2(1-\rho^2)=1-0.36=0.64$, whatever value $Y$ takes.
diff: 2
tag: conditional
```

```quiz
type: numeric
q: $(X,Y)$ is bivariate normal with means 0, unit variances and correlation $\rho=0.6$. Find $E[X\mid Y=2]$.
ans: 1.2
tol: 0.001
exp: $\mu_X+\rho(\sigma_X/\sigma_Y)(y-\mu_Y)=0.6\cdot1\cdot2=1.2$.
diff: 2
tag: conditional
```

## 8.5 Marginal versus joint Gaussianity

**Example 8.12.** Let $X\sim N(0,1)$, and let $S$ be independent of $X$ with $P(S=1)=P(S=-1)=\tfrac12$. Put $Y=SX$.
- $Y\sim N(0,1)$, by symmetry of the normal distribution.
- $\mathrm{Cov}(X,Y)=E[S]\,E[X^2]=0$.
- $\lvert Y\rvert=\lvert X\rvert$, so $X$ and $Y$ are not independent.

There is no contradiction with Theorem 8.8, because $(X,Y)$ is not jointly Gaussian. For instance, $X+Y=0$ with probability $\tfrac12$, which is impossible for a non-degenerate normal variable. Normal marginals together with zero correlation do not imply independence.

**Example 8.13.** Let $X,Y\sim N(0,1)$ be independent, and let $U=X+Y$ and $V=X-Y$.
- $(U,V)$ is an affine image of the Gaussian vector $(X,Y)$, hence jointly Gaussian.
- $\mathrm{Cov}(U,V)=\mathrm{Var}(X)-\mathrm{Var}(Y)=0$.

By Theorem 8.8, $U$ and $V$ are independent, each $N(0,2)$. Compare Example 7.20, where the same conclusion is reached through the Jacobian.

```quiz
type: mcq
q: $X,Y$ are independent $N(0,1)$. Are $U=X+Y$ and $V=X-Y$ independent?
opt: No, they are uncorrelated but dependent
opt: No, because both depend on $X$ and $Y$
opt*: Yes: they are jointly Gaussian and $\mathrm{Cov}(U,V)=0$
opt: Only if $X$ and $Y$ are identical
exp: Joint Gaussianity comes from being a linear map of a Gaussian vector; zero covariance then gives independence.
diff: 2
tag: independence
```

```quiz
type: tf
q: If $X$ and $Y$ each have a normal distribution and are uncorrelated, they are independent.
ans: false
exp: Only true if $(X,Y)$ is jointly Gaussian. Counterexample: $Y=SX$ with $S$ an independent random sign.
diff: 3
tag: independence
```

```quiz
type: explain
q: Give an example of two normal random variables that are uncorrelated but not independent, and explain why it does not contradict the theorem that uncorrelated jointly Gaussian variables are independent.
model: Take $X\sim N(0,1)$ and $S=+1$ or $-1$ with probability $\tfrac{1}{2}$ each, independent of $X$, and set $Y=SX$. Then $Y\sim N(0,1)$, and $\mathrm{Cov}(X,Y)=E[S]\,E[X^2]=0$, but $\lvert Y\rvert=\lvert X\rvert$, so they are dependent. The theorem requires the pair $(X,Y)$ to be jointly Gaussian. Here $X+Y$ is 0 with probability $\tfrac{1}{2}$, so the pair is not jointly Gaussian, even though each marginal is normal.
rubric: Constructs $Y=SX$ (or an equivalent valid example)
rubric: Shows $\mathrm{Cov}(X,Y)=0$ and dependence
rubric: States the theorem needs joint Gaussianity and the example is not jointly Gaussian
diff: 3
tag: independence
```

## 8.6 Simulation and applications

**Proposition 8.14 (sampling).** Let $\Sigma=LL^\top$ with $L$ lower triangular (the *Cholesky decomposition*), and let $Z\sim N(0,I_d)$. Then

$$
X=\mu+LZ\sim N(\mu,\Sigma).
$$

*Proof.* By Theorem 8.6, $\mathrm{Cov}(X)=L\,I\,L^\top=\Sigma$. $\square$

**Example 8.15 (two dimensions).** With zero means, the Cholesky construction gives

$$
X_1=\sigma_1Z_1,\qquad X_2=\sigma_2\big(\rho Z_1+\sqrt{1-\rho^2}\,Z_2\big).
$$

Indeed, $\mathrm{Var}(X_2)=\sigma_2^2(\rho^2+1-\rho^2)=\sigma_2^2$ and $\mathrm{Cov}(X_1,X_2)=\rho\,\sigma_1\sigma_2$. The second component reuses the fraction $\rho$ of the first component's noise and adds independent noise for the remainder of its variance.

**Principal components.** Write the eigendecomposition $\Sigma=Q\Lambda Q^\top$, where $Q$ is orthogonal and $\Lambda$ is the diagonal matrix of eigenvalues. The rotated vector $Q^\top(X-\mu)$ has independent components whose variances are the eigenvalues. This is the population version of principal component analysis.

**Portfolio variance.** A portfolio with weights $w$ has return $w^\top X$, whose variance is

$$
w^\top\Sigma w=\sum_{i,j}w_iw_j\Sigma_{ij}.
$$

Diversification reduces risk to the extent that the off-diagonal covariances are small or negative.

```quiz
type: mcq
q: To generate $X\sim N(\mu,\Sigma)$ from a vector $Z$ of independent standard normals you can use
opt: $X=\mu+\Sigma Z$
opt*: $X=\mu+LZ$ with $\Sigma=LL^\top$
opt: $X=\mu+\Sigma^{-1}Z$
opt: $X=\mu+Z^\top Z$
exp: $\mathrm{Cov}(LZ)=L\,I\,L^\top=\Sigma$. A Cholesky factor is the usual choice. $\Sigma Z$ would have covariance $\Sigma^2$.
diff: 2
tag: sampling
```

## Exercises

```quiz
type: numeric
q: Two assets have return variances $0.04$ and $0.09$ and covariance $0.01$. What is the variance of the portfolio that puts weight $0.5$ on each?
ans: 0.0375
tol: 0.0001
exp: $w^\top\Sigma w=0.25\cdot0.04+0.25\cdot0.09+2\cdot0.25\cdot0.01=0.01+0.0225+0.005=0.0375$.
diff: 2
tag: linear-map
```

```quiz
type: numeric
q: $(X,Y)$ is bivariate normal with means 0, $\sigma_X=2$, $\sigma_Y=1$ and $\rho=0.5$. Find $E[X\mid Y=2]$.
ans: 2
tol: 0.001
exp: $\rho\,(\sigma_X/\sigma_Y)\,y=0.5\cdot2\cdot2=2$.
diff: 2
tag: conditional
```

```quiz
type: numeric
q: $(X,Y)$ is bivariate normal with means 0, $\sigma_X=2$, $\sigma_Y=1$ and $\rho=0.5$. Find $\mathrm{Var}(X\mid Y=2)$.
ans: 3
tol: 0.001
exp: $\sigma_X^2(1-\rho^2)=4\cdot0.75=3$. The value $Y=2$ does not matter.
diff: 2
tag: conditional
```

```quiz
type: mcq
q: $X$ is split into blocks $X_1$ and $X_2$, with the covariance matrix split as $\Sigma_{11},\Sigma_{12},\Sigma_{21},\Sigma_{22}$ to match. In the formula $E[X_1\mid X_2=x_2]=\mu_1+\Sigma_{12}\Sigma_{22}^{-1}(x_2-\mu_2)$, what is $\Sigma_{12}$?
opt: The covariance matrix of $X_1$
opt*: The cross-covariance $\mathrm{Cov}(X_1,X_2)$ between the two blocks
opt: The entry in row 1, column 2 of $\Sigma$ only
opt: The inverse of $\Sigma_{22}$
exp: The subscripts label blocks: $\Sigma_{12}=E[(X_1-\mu_1)(X_2-\mu_2)^\top]$. Only when both blocks are single variables is it a single entry.
diff: 2
tag: conditional
```

```quiz
type: numeric
q: Using the Cholesky construction $X_2=\rho Z_1+\sqrt{1-\rho^2}\,Z_2$ for two standard normals with correlation $\rho=0.6$, what is the coefficient on $Z_2$?
ans: 0.8
tol: 0.001
exp: $\sqrt{1-0.36}=0.8$. Then $\mathrm{Var}(X_2)=0.36+0.64=1$ and $\mathrm{Cov}(Z_1,X_2)=0.6$.
diff: 2
tag: sampling
```

```quiz
type: tf
q: For a bivariate normal $(X,Y)$, the conditional variance $\mathrm{Var}(X\mid Y=y)$ is larger when $y$ is far from $\mu_Y$.
ans: false
exp: It equals $\sigma_X^2(1-\rho^2)$ for every $y$. Only the conditional mean moves with $y$.
diff: 2
tag: conditional
```

```cards
front: Multivariate Gaussian definition
back: Every linear combination $a^\top X$ is normal. Equivalently $X=\mu+AZ$ with $Z$ independent standard normals. Parameters: mean vector $\mu$, covariance $\Sigma$ (symmetric PSD).
front: Affine map of a Gaussian
back: $AX+b\sim N(A\mu+b,\ A\Sigma A^\top)$.
front: Conditional Gaussian (bivariate)
back: $E[X\mid Y=y]=\mu_X+\rho(\sigma_X/\sigma_Y)(y-\mu_Y)$; $\mathrm{Var}(X\mid Y)=\sigma_X^2(1-\rho^2)$.
front: Uncorrelated vs independent for Gaussians
back: Equivalent only if jointly Gaussian. Marginally normal and uncorrelated is not enough.
front: Sampling correlated Gaussians
back: $X=\mu+LZ$ with $\Sigma=LL^\top$ (Cholesky) and $Z\sim N(0,I)$.
front: Mahalanobis distance
back: $(x-\mu)^\top\Sigma^{-1}(x-\mu)$, the exponent of the Gaussian density; contours of equal density are ellipses.
front: Conditional Gaussian (block form)
back: $X_1\mid X_2=x_2\sim N\big(\mu_1+\Sigma_{12}\Sigma_{22}^{-1}(x_2-\mu_2),\ \Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}\big)$.
front: Portfolio variance
back: $\mathrm{Var}(w^\top X)=w^\top\Sigma w$.
```
