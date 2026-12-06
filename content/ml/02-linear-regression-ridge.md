---
id: ml-02
subject: ml
order: 2
title: "Linear regression, MLE, ridge as MAP, lasso"
minutes: 30
summary: "Linear regression as maximum likelihood under Gaussian noise, the normal equations and their geometry, ridge regression as MAP estimation with a Gaussian prior, and the lasso."
---

## 2.1 The linear model and least squares

**Model.** Each example has a feature vector $x_i\in\mathbb R^d$ and a response $y_i\in\mathbb R$, with

$$
y_i=w^\top x_i+\varepsilon_i,\qquad \varepsilon_i\sim N(0,\sigma^2)\ \text{independent}.
$$

An intercept is included by adding a constant feature equal to $1$.

**Matrix notation.**
- The *design matrix* $X\in\mathbb R^{n\times d}$ has $i$-th row $x_i^\top$.
- $y\in\mathbb R^n$ is the response vector.
- $\|v\|^2=\sum_j v_j^2$ is the squared Euclidean norm.

The fitted values are $Xw$, and the residual vector is $y-Xw$.

**Proposition 2.1 (least squares is maximum likelihood).** Write $N(y_i;\,m,\sigma^2)$ for the normal density with mean $m$ and variance $\sigma^2$, evaluated at $y_i$. The likelihood is $L(w)=\prod_{i=1}^n N(y_i;\,w^\top x_i,\sigma^2)$, and

$$
-\log L(w)=\frac1{2\sigma^2}\sum_{i=1}^n(y_i-w^\top x_i)^2+\text{const}=\frac1{2\sigma^2}\|y-Xw\|^2+\text{const}.
$$

Maximising the likelihood is therefore equivalent to minimising the residual sum of squares.

**Theorem 2.2 (normal equations).** The gradient of $\|y-Xw\|^2$ is $-2X^\top(y-Xw)$. Its minimisers satisfy

$$
X^\top X\,\hat w=X^\top y,
$$

so that $\hat w=(X^\top X)^{-1}X^\top y$ when $X^\top X$ is invertible.

**Geometric interpretation.** $X\hat w$ is the orthogonal projection of $y$ onto the column space of $X$: the closest point to $y$ among all linear combinations of the features. The normal equations $X^\top(y-X\hat w)=0$ state that the residual is orthogonal to every column of $X$.

**Simple regression.** With one feature and an intercept, the slope is $\hat w=S_{xy}/S_{xx}$, where

$$
S_{xy}=\sum_i(x_i-\bar x)(y_i-\bar y),\qquad S_{xx}=\sum_i(x_i-\bar x)^2.
$$

That is, the sample covariance divided by the sample variance.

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

## 2.2 Ridge regression

**Definition 2.3.** For $\lambda>0$, *ridge regression* solves

$$
\min_w\ \|y-Xw\|^2+\lambda\|w\|^2,\qquad\text{with solution}\qquad \hat w_{\text{ridge}}=(X^\top X+\lambda I)^{-1}X^\top y.
$$

**Properties.**
- The matrix $X^\top X+\lambda I$ is always invertible and better conditioned than $X^\top X$. This is useful under near-collinearity or when $d>n$.
- The estimate is shrunk towards zero.
- $\lambda=0$ recovers least squares, and $\lambda\to\infty$ forces $\hat w\to 0$.

**Theorem 2.4 (ridge regression is MAP estimation).** Under the model of Section 2.1, with prior $w\sim N(0,\tau^2I)$, the maximum a posteriori estimate equals the ridge estimate with

$$
\lambda=\frac{\sigma^2}{\tau^2}.
$$

*Proof.* The posterior satisfies $p(w\mid\text{data})\propto p(\text{data}\mid w)\,p(w)$. The negative log-prior is $\|w\|^2/(2\tau^2)$ plus a constant, so

$$
-\log p(w\mid\text{data})=\frac{1}{2\sigma^2}\|y-Xw\|^2+\frac1{2\tau^2}\|w\|^2+\text{const}.
$$

Multiplication by $2\sigma^2$ does not change the minimiser and yields the ridge objective with $\lambda=\sigma^2/\tau^2$. $\square$

**Consequences.**
- A concentrated prior (small $\tau$) or high noise (large $\sigma$) implies strong regularisation.
- Maximum likelihood corresponds to the flat-prior limit $\tau\to\infty$.

## 2.3 The lasso

**Definition 2.5.** The *lasso* replaces the ridge penalty with $\lambda\|w\|_1$, where $\|w\|_1=\sum_j\lvert w_j\rvert$. It corresponds to MAP estimation under a Laplace prior.

**Sparsity.** The $L_1$ ball has corners on the coordinate axes, and the constrained optimum frequently lies at a corner. Lasso solutions are therefore *sparse*: some coefficients are exactly zero, so the method performs variable selection. Ridge regression shrinks coefficients but rarely sets them to zero. The lasso has no closed-form solution and is usually computed by coordinate descent.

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
