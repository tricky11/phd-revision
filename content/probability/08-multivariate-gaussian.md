---
id: prob-08
subject: probability
order: 8
title: "The multivariate Gaussian"
minutes: 45
summary: "What a Gaussian vector is, how to read its density, linear maps, marginals, conditionals (with a derivation), and the one fact you got wrong: for jointly Gaussian variables, uncorrelated means independent."
---

## What problem are we solving?

One normal variable is described by a mean and a variance. Often we have **several related quantities at once**:
- the returns of several assets;
- the coordinates of a measurement error;
- the weights in a Bayesian regression.

We need a model for the whole vector that captures how the components **move together**. The multivariate Gaussian does this with just a mean vector and a covariance matrix. It is closed under linear maps, marginals and conditioning, so almost every calculation has a closed form. That is why it underlies linear regression, PCA, Kalman filters and portfolio theory.

## Notation

A random vector $X=(X_1,\dots,X_d)^\top$ is a column of $d$ random variables. Here $X_i$ is the $i$-th **component**.

- The **mean vector** is $\mu=E[X]\in\mathbb R^d$, with $\mu_i=E[X_i]$.
- The **covariance matrix** is $\Sigma=E\big[(X-\mu)(X-\mu)^\top\big]$, a $d\times d$ matrix with entries $\Sigma_{ij}=\mathrm{Cov}(X_i,X_j)$. The diagonal entries $\Sigma_{ii}=\mathrm{Var}(X_i)$ are the variances.
- $\Sigma$ is symmetric ($\Sigma_{ij}=\Sigma_{ji}$) and positive semi-definite: $a^\top\Sigma a=\mathrm{Var}(a^\top X)\ge0$ for every vector $a$.

In two dimensions, write the pair as $(X,Y)$ with standard deviations $\sigma_X,\sigma_Y$ and correlation $\rho$:

$$
\mu=\begin{pmatrix}\mu_X\\ \mu_Y\end{pmatrix},\qquad \Sigma=\begin{pmatrix}\sigma_X^2 & \rho\,\sigma_X\sigma_Y\\ \rho\,\sigma_X\sigma_Y & \sigma_Y^2\end{pmatrix}.
$$

The off-diagonal entry is the covariance $\mathrm{Cov}(X,Y)=\rho\,\sigma_X\sigma_Y$.

## Definition and the density

**Definition.** $X$ is (jointly) Gaussian, written $X\sim N(\mu,\Sigma)$, if **every linear combination** $a^\top X=a_1X_1+\dots+a_dX_d$ has a one-dimensional normal distribution.

**Construction.** Equivalently, $X$ can be built from independent standard normals. Let $Z=(Z_1,\dots,Z_k)^\top$ have independent $N(0,1)$ entries, let $A$ be a $d\times k$ matrix, and set $X=\mu+AZ$. Then $X\sim N(\mu,AA^\top)$. Every Gaussian vector arises this way. "Gaussian vector" really means "a linear function of independent standard normals."

**The density.** When $\Sigma$ is invertible (positive definite), the density is

$$
f(x)=\frac{1}{(2\pi)^{d/2}\,(\det\Sigma)^{1/2}}\exp\!\Big(-\tfrac12\,(x-\mu)^\top\Sigma^{-1}(x-\mu)\Big),\qquad x\in\mathbb R^d.
$$

How to read it:
- **The exponent.** The quantity $(x-\mu)^\top\Sigma^{-1}(x-\mu)$ is the squared **Mahalanobis distance** from $x$ to the mean. It measures distance in units of standard deviations, taking correlation into account. With $d=1$ it is $(x-\mu)^2/\sigma^2$, and the formula reduces to the familiar normal density.
- **The constant in front.** This makes the density integrate to 1. The factor $(\det\Sigma)^{1/2}$ plays the role of $\sigma$: a more spread-out distribution has a lower peak.
- **The shape.** Points with the same Mahalanobis distance have the same density, so the contours are **ellipses** (ellipsoids in higher dimensions) centred at $\mu$.
  - If $\Sigma$ is diagonal, the ellipses line up with the axes.
  - Positive correlation tilts them along the line $y=x$; negative correlation tilts them the other way.
  - In general the axes of the ellipses point along the eigenvectors of $\Sigma$, and their lengths are proportional to the square roots of the eigenvalues.

## Four facts to know cold

**Fact 1: affine maps stay Gaussian.** For a matrix $A$ and vector $b$,

$$
AX+b\sim N\big(A\mu+b,\ A\Sigma A^\top\big).
$$

- *Why:* a linear combination of $AX+b$ is a linear combination of $X$ plus a constant, so it is normal.
- *Mean:* $E[AX+b]=A\mu+b$.
- *Covariance:* $\mathrm{Cov}(AX+b)=E\big[A(X-\mu)(X-\mu)^\top A^\top\big]=A\Sigma A^\top$.
- *Special case:* for a single linear combination $w^\top X$ we get $\mathrm{Var}(w^\top X)=w^\top\Sigma w$. This is the variance of a portfolio with weights $w$.

**Fact 2: marginals are Gaussian.** Any sub-vector is Gaussian. Its mean and covariance are simply the matching entries of $\mu$ and $\Sigma$. For example, $X_1\sim N(\mu_1,\Sigma_{11})$. This is Fact 1 with $A$ a matrix that selects coordinates.

**Fact 3: uncorrelated $\Leftrightarrow$ independent, for jointly Gaussian variables.**
- If $\mathrm{Cov}(X_i,X_j)=0$, the covariance matrix is diagonal (block-diagonal for groups of variables), and so is its inverse.
- Then the exponent splits into a sum, one term per variable, and the density factorises into a product of one-dimensional normal densities. That is independence.
- In two dimensions with $\rho=0$:

  $$
  f(x,y)=\frac{1}{\sqrt{2\pi}\,\sigma_X}e^{-(x-\mu_X)^2/(2\sigma_X^2)}\cdot\frac{1}{\sqrt{2\pi}\,\sigma_Y}e^{-(y-\mu_Y)^2/(2\sigma_Y^2)}.
  $$

For general random variables, zero correlation does **not** imply independence; jointness is essential (see the trap below).

**Fact 4: conditionals are Gaussian.** Observing some components updates the distribution of the others, and the result is again Gaussian. The formulas, and where they come from, are in the next section.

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

## Conditioning, explained

**The bivariate case first.** Let $(X,Y)$ be bivariate normal. After observing $Y=y$,

$$
X\mid Y=y\ \sim\ N\Big(\mu_X+\rho\,\frac{\sigma_X}{\sigma_Y}\,(y-\mu_Y),\ \ \sigma_X^2\,(1-\rho^2)\Big).
$$

**What the mean formula says.** Rewrite it in standardised units:

$$
\frac{E[X\mid Y=y]-\mu_X}{\sigma_X}=\rho\cdot\frac{y-\mu_Y}{\sigma_Y}.
$$

If $Y$ came out $k$ standard deviations above its mean, expect $X$ to be $\rho k$ standard deviations above its mean.
- Because $\lvert\rho\rvert\le1$, the prediction is pulled towards the mean. This is *regression to the mean*.
- As a function of $y$, the conditional mean is a straight line, the **regression line** of $X$ on $Y$, with slope $\rho\,\sigma_X/\sigma_Y=\mathrm{Cov}(X,Y)/\mathrm{Var}(Y)$.

**What the variance formula says.**
- A fraction $\rho^2$ of the variance of $X$ is explained by $Y$, and the remaining fraction $1-\rho^2$ is left.
- The conditional variance **does not depend on $y$**: every observation reduces the uncertainty by the same amount. This is special to Gaussians.

**Derivation.** This short argument also produces the general formula.
1. Define the prediction error $E=X-\mu_X-\beta(Y-\mu_Y)$ with $\beta=\mathrm{Cov}(X,Y)/\mathrm{Var}(Y)$.
2. $\mathrm{Cov}(E,Y)=\mathrm{Cov}(X,Y)-\beta\,\mathrm{Var}(Y)=0$.
3. The pair $(E,Y)$ is a linear map of $(X,Y)$, so it is jointly Gaussian (Fact 1). Zero covariance therefore makes $E$ **independent** of $Y$ (Fact 3).
4. Hence, given $Y=y$, the error $E$ still has its unconditional distribution: mean 0 and variance $\mathrm{Var}(E)=\sigma_X^2-\beta^2\sigma_Y^2=\sigma_X^2(1-\rho^2)$.
5. Finally $X=\mu_X+\beta(y-\mu_Y)+E$ gives exactly the formula above.

**The general (block) case.** Split $X$ into two groups of components, $X=\begin{pmatrix}X_1\\ X_2\end{pmatrix}$, where $X_1\in\mathbb R^{k}$ and $X_2\in\mathbb R^{d-k}$. The subscripts 1 and 2 now label **blocks** (groups of components), not single coordinates. Split the mean and covariance to match:

$$
\mu=\begin{pmatrix}\mu_1\\ \mu_2\end{pmatrix},\qquad \Sigma=\begin{pmatrix}\Sigma_{11} & \Sigma_{12}\\ \Sigma_{21} & \Sigma_{22}\end{pmatrix}.
$$

- $\Sigma_{11}=\mathrm{Cov}(X_1)$ is $k\times k$ and $\Sigma_{22}=\mathrm{Cov}(X_2)$.
- $\Sigma_{12}=\mathrm{Cov}(X_1,X_2)$ is the cross-covariance, and $\Sigma_{21}=\Sigma_{12}^\top$.

Then

$$
X_1\mid X_2=x_2\ \sim\ N\Big(\mu_1+\Sigma_{12}\Sigma_{22}^{-1}(x_2-\mu_2),\ \ \Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}\Big).
$$

Each part matches the bivariate case:
- $\Sigma_{12}\Sigma_{22}^{-1}$ is the matrix version of the slope $\beta$.
- $\Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}$ is the variance left after removing what $X_2$ explains.
- With $d=2$, $\Sigma_{12}\Sigma_{22}^{-1}=\rho\sigma_X\sigma_Y/\sigma_Y^2=\rho\,\sigma_X/\sigma_Y$, and $\Sigma_{11}-\Sigma_{12}^2/\Sigma_{22}=\sigma_X^2(1-\rho^2)$.

**Worked example.** Let $(X,Y)$ have means $0$, $\sigma_X=2$, $\sigma_Y=1$ and $\rho=0.5$, and observe $Y=2$.
- Conditional mean: $E[X\mid Y=2]=0+0.5\cdot\frac{2}{1}\cdot(2-0)=2$.
- Conditional variance: $\mathrm{Var}(X\mid Y=2)=4\,(1-0.25)=3$.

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

## The trap: marginally Gaussian is not jointly Gaussian

Fact 3 needs the pair to be **jointly** Gaussian. Each variable being normal on its own is not enough.

**Counterexample.** Let $X\sim N(0,1)$, and let $S=\pm1$ with probability $\tfrac12$ each, independent of $X$. Put $Y=SX$.
- $Y\sim N(0,1)$, because flipping the sign of a symmetric variable does not change its distribution.
- $\mathrm{Cov}(X,Y)=E[SX^2]=E[S]\,E[X^2]=0$, so they are uncorrelated, and **both marginals are Gaussian**.
- Yet $\lvert Y\rvert=\lvert X\rvert$ always, so they are strongly dependent.

There is no contradiction: the pair $(X,Y)$ is not jointly Gaussian. For instance $X+Y$ equals $0$ with probability $\tfrac12$, which no normal variable does.

**The question you missed.** Take independent $X,Y\sim N(0,1)$ and $(U,V)=(X+Y,\,X-Y)$.
- This is a linear map of the Gaussian vector $(X,Y)$, so $(U,V)$ is jointly Gaussian by Fact 1.
- $\mathrm{Cov}(U,V)=\mathrm{Var}(X)-\mathrm{Var}(Y)=0$.
- By Fact 3, $U$ and $V$ **are independent**, each $N(0,2)$.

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

## Simulation and finance connections

**Sampling correlated Gaussians.** To simulate $X\sim N(\mu,\Sigma)$, for example correlated asset returns:
1. Factor $\Sigma=LL^\top$ with $L$ lower triangular. This is the **Cholesky decomposition**.
2. Draw $Z\sim N(0,I)$, a vector of independent standard normals.
3. Set $X=\mu+LZ$.

By Fact 1, $\mathrm{Cov}(X)=L\,I\,L^\top=\Sigma$.

In two dimensions with zero means, the Cholesky factor gives

$$
X_1=\sigma_1Z_1,\qquad X_2=\sigma_2\big(\rho Z_1+\sqrt{1-\rho^2}\,Z_2\big).
$$

Check: $\mathrm{Var}(X_2)=\sigma_2^2(\rho^2+1-\rho^2)=\sigma_2^2$ and $\mathrm{Cov}(X_1,X_2)=\sigma_1\sigma_2\rho$. The second variable reuses a fraction $\rho$ of the first variable's noise and adds fresh noise to make up the rest of its variance.

**Principal components.** The eigen-decomposition $\Sigma=Q\Lambda Q^\top$ does the same job with orthogonal directions. Here $Q$ holds the eigenvectors and $\Lambda$ is the diagonal matrix of eigenvalues, not a random rate. In the rotated coordinates $Q^\top(X-\mu)$ the components are independent with variances equal to the eigenvalues. This is PCA.

**Portfolio variance.** With weights $w$, the portfolio return $w^\top X$ has variance $w^\top\Sigma w=\sum_{i,j}w_iw_j\Sigma_{ij}$. Diversification works because the off-diagonal terms can be small or negative.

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

## Practice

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
