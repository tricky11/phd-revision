---
id: prob-08
subject: probability
order: 8
title: "The multivariate Gaussian"
minutes: 35
summary: "Definition, linear maps, marginals, conditionals, and the one fact you got wrong: for jointly Gaussian variables, uncorrelated means independent."
---

## Definition and basic properties

$X\in\mathbb{R}^d$ is **multivariate Gaussian**, $X\sim N(\mu,\Sigma)$, if every linear combination $a^\top X$ is a (one-dimensional) normal. $\mu$ is the mean vector and $\Sigma$ the covariance matrix, symmetric positive semi-definite. When $\Sigma$ is positive definite the density is
$$f(x)=\frac{1}{(2\pi)^{d/2}|\Sigma|^{1/2}}\exp\!\Big(-\tfrac12(x-\mu)^\top\Sigma^{-1}(x-\mu)\Big).$$
Level sets are ellipsoids whose axes point along the eigenvectors of $\Sigma$.

Four facts to know cold:

1. **Affine maps stay Gaussian**: $AX+b\sim N(A\mu+b,\ A\Sigma A^\top)$.
2. **Marginals are Gaussian**: any sub-vector is Gaussian with the matching blocks of $\mu,\Sigma$.
3. **Uncorrelated $\Leftrightarrow$ independent for jointly Gaussian variables.** If the cross-covariance block is zero, the density factorises.
4. **Conditionals are Gaussian**: for $X=(X_1,X_2)$, $X_1\mid X_2=x_2\sim N\big(\mu_1+\Sigma_{12}\Sigma_{22}^{-1}(x_2-\mu_2),\ \Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}\big)$. Bivariate case: $E[X\mid Y=y]=\mu_X+\rho\frac{\sigma_X}{\sigma_Y}(y-\mu_Y)$ and $\mathrm{Var}(X\mid Y)=\sigma_X^2(1-\rho^2)$ (it does not depend on $y$).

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

```quiz
type: numeric
q: $(X,Y)$ is bivariate normal with unit variances and correlation $\rho=0.6$. Find $\mathrm{Var}(X\mid Y)$.
ans: 0.64
tol: 0.001
exp: $\sigma_X^2(1-\rho^2)=1-0.36=0.64$.
diff: 2
tag: conditional
```

```quiz
type: numeric
q: $(X,Y)$ is bivariate normal with means 0, unit variances and correlation $\rho=0.6$. Find $E[X\mid Y=2]$.
ans: 1.2
tol: 0.001
exp: $\rho(\sigma_X/\sigma_Y)\,y=0.6\cdot1\cdot2=1.2$.
diff: 2
tag: conditional
```

## The trap: marginally Gaussian is not jointly Gaussian

Let $X\sim N(0,1)$ and let $S=\pm1$ with equal probability, independent of $X$. Put $Y=SX$. Then $Y\sim N(0,1)$ and $\mathrm{Cov}(X,Y)=E[S]E[X^2]=0$, so they are uncorrelated and **both marginals are Gaussian**, yet $|Y|=|X|$ always, so they are dependent. $(X,Y)$ is not jointly Gaussian (for instance $X+Y$ equals $0$ with probability $1/2$, which no normal does). This is why fact 3 needs "jointly".

**The question you missed.** For independent $X,Y\sim N(0,1)$, the vector $(U,V)=(X+Y,\,X-Y)$ is a linear map of a Gaussian vector, so it is jointly Gaussian. $\mathrm{Cov}(U,V)=\mathrm{Var}X-\mathrm{Var}Y=0$. By fact 3, $U$ and $V$ **are independent**, each $N(0,2)$.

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
model: Take $X\sim N(0,1)$ and $S=+1$ or $-1$ with probability $\tfrac{1}{2}$ each, independent of $X$, and set $Y=SX$. Then $Y\sim N(0,1)$, and $\mathrm{Cov}(X,Y)=E[S]\,E[X^2]=0$, but $|Y|=|X|$, so they are dependent. The theorem requires the pair $(X,Y)$ to be jointly Gaussian; here $X+Y$ is 0 with probability $\tfrac{1}{2}$, so the pair is not jointly Gaussian, even though each marginal is normal.
rubric: Constructs $Y=SX$ (or an equivalent valid example)
rubric: Shows $\mathrm{Cov}=0$ and dependence
rubric: States the theorem needs joint Gaussianity and the example is not jointly Gaussian
diff: 3
tag: independence
```

## Sampling and finance connection

To simulate correlated Gaussian variables (for example correlated asset returns), factor $\Sigma=LL^\top$ (Cholesky), draw $Z\sim N(0,I)$ with independent entries and set $X=\mu+LZ$. Then $\mathrm{Cov}(X)=LL^\top=\Sigma$ by fact 1. Principal components are the same idea with the eigen-decomposition $\Sigma=Q\Lambda Q^\top$.

```quiz
type: mcq
q: To generate $X\sim N(\mu,\Sigma)$ from independent standard normals $Z$ you can use
opt: $X=\mu+\Sigma Z$
opt*: $X=\mu+LZ$ with $\Sigma=LL^\top$
opt: $X=\mu+\Sigma^{-1}Z$
opt: $X=\mu+Z^\top Z$
exp: $\mathrm{Cov}(LZ)=L\,I\,L^\top=\Sigma$. A Cholesky factor is the usual choice.
diff: 2
tag: sampling
```

```cards
front: Multivariate Gaussian definition
back: Every linear combination $a^\top X$ is normal. Parameters: mean vector $\mu$, covariance $\Sigma$ (PSD).
front: Affine map of a Gaussian
back: $AX+b\sim N(A\mu+b,\ A\Sigma A^\top)$.
front: Conditional Gaussian (bivariate)
back: $E[X\mid Y=y]=\mu_X+\rho(\sigma_X/\sigma_Y)(y-\mu_Y)$; $\mathrm{Var}(X\mid Y)=\sigma_X^2(1-\rho^2)$.
front: Uncorrelated vs independent for Gaussians
back: Equivalent only if jointly Gaussian. Marginally normal and uncorrelated is not enough.
front: Sampling correlated Gaussians
back: $X=\mu+LZ$ with $\Sigma=LL^\top$ (Cholesky) and $Z\sim N(0,I)$.
```
