---
id: ml-02
subject: ml
order: 2
title: "Linear regression, MLE, ridge as MAP, lasso"
minutes: 30
summary: "Least squares from the Gaussian likelihood, the normal equations, and why ridge is exactly MAP with a Gaussian prior (you left this blank)."
---

## Least squares and maximum likelihood

Model: $y=w^\top x+\varepsilon$ with $\varepsilon\sim N(0,\sigma^2)$. Stack the data into $X\in\mathbb R^{n\times d}$ and $y\in\mathbb R^n$. The likelihood is $\prod_i N(y_i;w^\top x_i,\sigma^2)$, so
$$-\log L(w)=\frac1{2\sigma^2}\|y-Xw\|^2+\text{const}.$$
**Maximum likelihood = least squares.** Setting the gradient $-2X^\top(y-Xw)$ to zero gives the **normal equations** $X^\top Xw=X^\top y$, hence $\hat w=(X^\top X)^{-1}X^\top y$ when $X^\top X$ is invertible. Geometrically $X\hat w$ is the orthogonal projection of $y$ onto the column space of $X$, so the residual is orthogonal to every column.

```quiz
type: numeric
q: Fit $y=wx+b$ by least squares to the points (1,2), (2,3), (3,5). What is the slope $w$?
ans: 1.5
tol: 0.001
exp: Slope $=S_{xy}/S_{xx}$. $x$ mean 2, $y$ mean $\tfrac{10}{3}$. $S_{xx}=2$, $S_{xy}=3$, so slope $=1.5$.
diff: 2
tag: ols
```

```quiz
type: mcq
q: For least squares with design matrix $X$, targets $y$ and fitted weights $\hat w$, the residual vector $y-X\hat w$ is
opt: Parallel to $y$
opt*: Orthogonal to every column of $X$
opt: Zero
opt: Orthogonal to $y$
exp: The normal equations $X^\top(y-Xw)=0$ say exactly this: the fit is the projection of $y$ onto the column space.
diff: 2
tag: ols
```

```quiz
type: tf
q: Minimising squared error is the maximum likelihood estimate when the noise is Gaussian.
ans: true
exp: The negative log-likelihood is a constant plus the sum of squared residuals divided by $2\sigma^2$.
diff: 1
tag: mle
```

## Ridge regression is MAP

**Ridge**: $\min_w\|y-Xw\|^2+\lambda\|w\|^2$, solution $\hat w=(X^\top X+\lambda I)^{-1}X^\top y$. The matrix $X^\top X+\lambda I$ is always invertible and well-conditioned, and the solution shrinks weights towards zero.

**Derivation as MAP.** Put a prior $w\sim N(0,\tau^2I)$. Then
$$-\log p(w\mid\text{data})=\frac{1}{2\sigma^2}\|y-Xw\|^2+\frac1{2\tau^2}\|w\|^2+\text{const},$$
whose minimiser is the ridge estimate with $\lambda=\sigma^2/\tau^2$. A tight prior (small $\tau$) means strong regularisation. MLE is the special case of a flat prior.

**Lasso** uses $\lambda\|w\|_1$ (a Laplace prior). Its corners give **sparse** solutions with exact zeros, which does feature selection; ridge shrinks but rarely zeroes.

```quiz
type: fill
q: MAP estimation with a Gaussian prior $w\sim N(0,\tau^2I)$ and Gaussian noise of variance $\sigma^2$ gives ridge regression with $\lambda={{l}}$.
blank: l | sigma^2/tau^2 | \sigma^2/\tau^2 | σ²/τ² | sigma²/tau²
exp: Compare the two quadratic penalties: $1/(2\sigma^2)$ and $1/(2\tau^2)$; the ratio is $\sigma^2/\tau^2$.
diff: 2
tag: ridge
```

```quiz
type: mcq
q: Which regulariser tends to produce exactly-zero coefficients?
opt: $L_2$ penalty (ridge)
opt*: $L_1$ penalty (lasso)
opt: No penalty
opt: Dropout
exp: The L1 ball has corners on the axes, and the optimum often lies on a corner, setting some weights exactly to zero.
diff: 1
tag: lasso
```

```quiz
type: explain
q: Show that ridge regression is MAP estimation with a Gaussian prior and give the relationship between $\lambda$, $\sigma^2$ and $\tau^2$.
model: With Gaussian noise of variance $\sigma^2$ the negative log-likelihood is $\|y-Xw\|^2/(2\sigma^2)$ plus a constant. With a prior $w\sim N(0,\tau^2 I)$ the negative log-prior is $\|w\|^2/(2\tau^2)$ plus a constant. The negative log-posterior is the sum, and multiplying through by $2\sigma^2$ gives $\|y-Xw\|^2+(\sigma^2/\tau^2)\|w\|^2$, which is the ridge objective with $\lambda = \sigma^2/\tau^2$. So MAP with that prior equals ridge, and MLE (no prior) is ordinary least squares.
rubric: Writes the negative log-likelihood and negative log-prior
rubric: Combines them and rescales to the ridge form
rubric: States $\lambda=\sigma^2/\tau^2$ and notes MLE is the flat-prior case
diff: 2
tag: ridge
```

```quiz
type: mcq
q: Increasing $\lambda$ in ridge regression typically
opt: Lowers bias and raises variance
opt*: Raises bias and lowers variance
opt: Raises both
opt: Has no effect on variance
exp: Stronger shrinkage constrains the model: more bias, less variance.
diff: 1
tag: ridge
```

```cards
front: Normal equations
back: $X^\top Xw=X^\top y$; $w=(X^\top X)^{-1}X^\top y$.
front: OLS as MLE
back: Gaussian noise: $-\log L=\|y-Xw\|^2/(2\sigma^2)+\text{const}$.
front: Ridge solution
back: $w=(X^\top X+\lambda I)^{-1}X^\top y$; MAP with prior $N(0,\tau^2 I)$, $\lambda=\sigma^2/\tau^2$.
front: Lasso vs ridge
back: L1 gives sparse weights (Laplace prior); L2 shrinks without zeroing (Gaussian prior).
```
