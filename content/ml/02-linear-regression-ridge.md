---
id: ml-02
subject: ml
order: 2
title: "Linear regression, MLE, ridge as MAP, lasso"
minutes: 30
summary: "Least squares from the Gaussian likelihood, the normal equations, and why ridge is exactly MAP with a Gaussian prior (you left this blank)."
---

## Least squares and maximum likelihood

**Model.** Each example has a feature vector $x_i\in\mathbb R^d$ and a target $y_i\in\mathbb R$:

$$
y_i=w^\top x_i+\varepsilon_i,\qquad \varepsilon_i\sim N(0,\sigma^2)\ \text{independent}.
$$

(Include a constant feature 1 in $x_i$ if you want an intercept.)

**Matrix notation.** Stack the examples:
- $X\in\mathbb R^{n\times d}$ is the *design matrix*, whose $i$-th row is $x_i^\top$;
- $y\in\mathbb R^n$ is the vector of targets;
- $\|v\|^2=\sum_j v_j^2$ is the squared Euclidean norm.

Then the predictions are $Xw$, and $y-Xw$ is the vector of residuals.

**Likelihood.** Writing $N(y_i;\,m,\sigma^2)$ for the normal density with mean $m$ and variance $\sigma^2$ evaluated at $y_i$, the likelihood is $L(w)=\prod_{i=1}^n N(y_i;\,w^\top x_i,\sigma^2)$. Each factor is $\frac{1}{\sigma\sqrt{2\pi}}\exp\!\big(-(y_i-w^\top x_i)^2/(2\sigma^2)\big)$, so taking minus the log turns the product into a sum:

$$
-\log L(w)=\frac1{2\sigma^2}\sum_{i=1}^n(y_i-w^\top x_i)^2+\text{const}=\frac1{2\sigma^2}\|y-Xw\|^2+\text{const}.
$$

**Maximum likelihood = least squares.**

**Solving.** The gradient of $\|y-Xw\|^2$ is $-2X^\top(y-Xw)$. Setting it to zero gives the **normal equations** $X^\top Xw=X^\top y$, hence

$$
\hat w=(X^\top X)^{-1}X^\top y\quad\text{when }X^\top X\text{ is invertible.}
$$

**Geometry.** $X\hat w$ is the orthogonal projection of $y$ onto the column space of $X$ (the closest point you can reach with a linear combination of the features). So the residual $y-X\hat w$ is orthogonal to every column; that is exactly what $X^\top(y-X\hat w)=0$ says.

For one feature plus an intercept, the slope is $\hat w=S_{xy}/S_{xx}$ with $S_{xy}=\sum_i(x_i-\bar x)(y_i-\bar y)$ and $S_{xx}=\sum_i(x_i-\bar x)^2$: the sample covariance over the sample variance.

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

**Ridge** adds a penalty on the size of the weights:

$$
\min_w\ \|y-Xw\|^2+\lambda\|w\|^2,\qquad \hat w_{\text{ridge}}=(X^\top X+\lambda I)^{-1}X^\top y,\quad\lambda>0.
$$

- The matrix $X^\top X+\lambda I$ is always invertible and better conditioned than $X^\top X$. This helps when features are nearly collinear or $d>n$.
- The solution shrinks the weights towards zero.
- $\lambda$ sets the trade-off: $\lambda=0$ is ordinary least squares, and $\lambda\to\infty$ forces $w\to0$.

**Derivation as MAP.** Maximum a posteriori (MAP) estimation picks the $w$ with the highest posterior density, $p(w\mid\text{data})\propto p(\text{data}\mid w)\,p(w)$. Put a Gaussian prior $w\sim N(0,\tau^2I)$, which says "weights are probably small". Its log-density is $-\|w\|^2/(2\tau^2)$ plus a constant. Adding the negative log-likelihood from above:

$$
-\log p(w\mid\text{data})=\frac{1}{2\sigma^2}\|y-Xw\|^2+\frac1{2\tau^2}\|w\|^2+\text{const}.
$$

Multiply by $2\sigma^2$ (which does not move the minimiser): this is the ridge objective with $\lambda=\sigma^2/\tau^2$.
- A tight prior (small $\tau$) or noisy data (large $\sigma$) means strong regularisation.
- MLE is the special case of a flat prior ($\tau\to\infty$).

**Lasso** uses the penalty $\lambda\|w\|_1$, where $\|w\|_1=\sum_j\lvert w_j\rvert$; this corresponds to a Laplace prior. The $L_1$ ball has corners on the coordinate axes, and the optimum often lands on a corner. That gives **sparse** solutions with some weights exactly zero, which does feature selection. Ridge shrinks weights but rarely sets them to zero. Lasso has no closed form and is solved by coordinate descent.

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
back: $X^\top X\hat w=X^\top y$; $\hat w=(X^\top X)^{-1}X^\top y$.
front: OLS as MLE
back: Gaussian noise: $-\log L=\|y-Xw\|^2/(2\sigma^2)+\text{const}$.
front: Ridge solution
back: $\hat w=(X^\top X+\lambda I)^{-1}X^\top y$; MAP with prior $N(0,\tau^2 I)$, $\lambda=\sigma^2/\tau^2$.
front: Lasso vs ridge
back: $L_1$ penalty $\lambda\|w\|_1$ gives sparse weights (Laplace prior); $L_2$ penalty $\lambda\|w\|^2$ shrinks without zeroing (Gaussian prior).
```
