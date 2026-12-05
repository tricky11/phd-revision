---
id: ml-03
subject: ml
order: 3
title: "Logistic regression and the perceptron"
minutes: 30
summary: "The model, the likelihood, the gradient, and why it is convex but has no closed form. Includes the correction to your answer."
---

## Logistic regression

Binary label $y\in\{0,1\}$. Model the probability with the sigmoid of a linear score:
$$p(y=1\mid x)=\sigma(w^\top x)=\frac1{1+e^{-w^\top x}}.$$
Useful facts: $\sigma(0)=\tfrac12$, $\sigma(-z)=1-\sigma(z)$, $\sigma'(z)=\sigma(z)(1-\sigma(z))\le\tfrac14$. The **log-odds are linear**: $\log\frac{p}{1-p}=w^\top x$, and the decision boundary $w^\top x=0$ is a hyperplane.

**Likelihood.** With $p_i=\sigma(w^\top x_i)$, $y_i\sim$ Bernoulli($p_i$), so the negative log-likelihood (the cross-entropy loss) is
$$\mathcal L(w)=-\sum_i\big[y_i\log p_i+(1-y_i)\log(1-p_i)\big].$$
**Gradient**: $\nabla\mathcal L(w)=X^\top(p-y)$ where $p=\sigma(Xw)$: prediction minus label, times the features. The Hessian is $X^\top SX$ with $S=\mathrm{diag}\big(p_i(1-p_i)\big)\succeq0$, so $\mathcal L$ is **convex**: no local minima. But the gradient equations are non-linear in $w$, so there is **no closed form**; use gradient descent or Newton's method (IRLS).

If the classes are linearly separable the likelihood keeps improving as $\|w\|\to\infty$, so add an $L_2$ penalty.

```quiz
type: numeric
q: For the logistic sigmoid $\sigma(z)=1/(1+e^{-z})$, what is $\sigma(0)$?
ans: 0.5
tol: 0.0001
exp: $1 / (1 + e^0) = 1/2$.
diff: 1
tag: sigmoid
```

```quiz
type: mcq
q: Logistic regression has design matrix $X$, labels $y\in\{0,1\}^n$, weights $w$ and sigmoid $\sigma(z)=1/(1+e^{-z})$ applied elementwise. The gradient of its negative log-likelihood with respect to $w$ is
opt: $X^\top y$
opt: $(X^\top X)^{-1}X^\top y$
opt*: $X^\top(\sigma(Xw)-y)$
opt: $\sigma(Xw)-X^\top y$
exp: For each example the error term is prediction minus label, multiplied by the feature vector.
diff: 2
tag: gradient
```

```quiz
type: tf
q: The logistic-regression loss has many local minima, so initialisation matters.
ans: false
exp: The negative log-likelihood is convex (Hessian $X^\top SX$ is PSD), so any local minimum is global.
diff: 2
tag: convexity
```

```quiz
type: fill
q: In logistic regression the {{a}} of the probability is a linear function of the features, and the loss is the {{b}} (negative log-likelihood).
blank: a | log-odds | log odds | logit
blank: b | cross-entropy | cross entropy
exp: $\log\frac{p}{1-p}=w^\top x$, and the loss is the Bernoulli negative log-likelihood.
diff: 1
tag: logistic
```

```quiz
type: explain
q: Write down logistic regression: the model, the loss and its gradient. Explain why there is no closed-form solution but the problem is still easy to optimise.
model: The model is $P(y=1\mid x)=\sigma(w^\top x)=1/(1+\exp(-w^\top x))$. The loss is the negative log-likelihood, the cross-entropy: $-\sum_i\big[y_i\log p_i+(1-y_i)\log(1-p_i)\big]$. Its gradient is $X^\top(\sigma(Xw)-y)$. Setting the gradient to zero gives equations that are non-linear in $w$ because of the sigmoid, so no closed form exists. But the Hessian $X^\top SX$ with $S=\mathrm{diag}\big(p_i(1-p_i)\big)$ is positive semi-definite, so the loss is convex and gradient descent or Newton's method (IRLS) reaches the global optimum.
rubric: Gives the sigmoid model
rubric: Gives the cross-entropy loss and the gradient $X^\top(p-y)$
rubric: Explains non-linearity (no closed form) and convexity via the PSD Hessian
diff: 3
tag: logistic
```

## The perceptron

Predict $\mathrm{sign}(w^\top x)$. On a mistake ($y_i w^\top x_i\le0$ with $y_i\in\{\pm1\}$) update $w\leftarrow w+y_ix_i$. **Novikoff's theorem**: if the data are linearly separable with margin $\gamma$ and $\|x\|\le R$, the perceptron makes at most $(R/\gamma)^2$ mistakes. It never converges if the data are not separable (XOR is the classic example), and it has no probabilistic output.

```quiz
type: tf
q: The perceptron algorithm converges on the XOR problem.
ans: false
exp: XOR is not linearly separable; the weights keep cycling. A hidden layer (a multi-layer perceptron) fixes this.
diff: 1
tag: perceptron
```

```quiz
type: mcq
q: The data are linearly separable with margin $\gamma$ and every point has norm at most $R$. Novikoff's theorem bounds the number of perceptron mistakes by
opt: $n$
opt: $1/\gamma$
opt*: $(R/\gamma)^2$
opt: $R\gamma$
exp: It depends on the data radius $R$ and the margin $\gamma$, not on the dimension or the number of examples.
diff: 3
tag: perceptron
```

```cards
front: Logistic model
back: $P(y=1\mid x)=\sigma(w^\top x)$; log-odds linear in $x$; boundary $w^\top x=0$.
front: Cross-entropy gradient
back: $X^\top(\sigma(Xw)-y)$. Convex, no closed form.
front: Sigmoid derivative
back: $\sigma'=\sigma(1-\sigma)\le 1/4$.
front: Perceptron update
back: On a mistake: $w\leftarrow w+yx$. Converges iff separable; mistakes $\le(R/\gamma)^2$.
```
