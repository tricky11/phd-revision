---
id: ml-03
subject: ml
order: 3
title: "Logistic regression and the perceptron"
minutes: 30
summary: "The logistic regression model, its likelihood and gradient, convexity without a closed-form solution, and the perceptron with Novikoff's mistake bound."
---

## 3.1 The logistic model

Consider a binary label $y\in\{0,1\}$ and a feature vector $x\in\mathbb R^d$. A linear score $w^\top x$ can take any real value, whereas a probability lies in $(0,1)$. Logistic regression connects the two through the sigmoid function.

**Definition 3.1.** The *sigmoid* (logistic) function is $\sigma(z)=1/(1+e^{-z})$. The *logistic regression model* is

$$
p(y=1\mid x)=\sigma(w^\top x)=\frac1{1+e^{-w^\top x}}.
$$

**Properties of the sigmoid.**
- $\sigma(0)=\tfrac12$ and $\sigma(-z)=1-\sigma(z)$.
- $\sigma'(z)=\sigma(z)\big(1-\sigma(z)\big)\le\tfrac14$.

**Log-odds form.** Writing $p=p(y=1\mid x)$, the model is equivalent to

$$
\log\frac{p}{1-p}=w^\top x.
$$

The *log-odds* are linear in $x$ and, unlike $p$, range over all real numbers. The decision boundary $\{x: w^\top x=0\}$, where $p=\tfrac12$, is a hyperplane.

## 3.2 Likelihood and the cross-entropy loss

Let $p_i=\sigma(w^\top x_i)$ be the model probability for example $i$. Under the model $y_i\sim\mathrm{Bernoulli}(p_i)$, so

$$
P(y_i\mid x_i)=p_i^{y_i}(1-p_i)^{1-y_i}.
$$

**Definition 3.2.** The negative log-likelihood of the sample is the *cross-entropy loss*

$$
\mathcal L(w)=-\sum_{i=1}^n\big[y_i\log p_i+(1-y_i)\log(1-p_i)\big].
$$

Each term equals $-\log p_i$ when $y_i=1$ and $-\log(1-p_i)$ when $y_i=0$. The loss is therefore large for predictions that are confident and wrong.

**Proposition 3.3 (gradient).** With $p=\sigma(Xw)$ applied elementwise,

$$
\nabla\mathcal L(w)=\sum_{i=1}^n(p_i-y_i)\,x_i=X^\top(p-y).
$$

*Proof.* By the identity $\sigma'(z)=\sigma(z)(1-\sigma(z))$, the derivative of the $i$-th term with respect to $w$ reduces to $(p_i-y_i)\,x_i$. $\square$

The gradient has the same form as in least squares: the residual (prediction minus label) multiplied by the features.

## 3.3 Convexity and computation

**Proposition 3.4 (convexity).** The Hessian of $\mathcal L$ is

$$
\nabla^2\mathcal L(w)=X^\top SX,\qquad S=\mathrm{diag}\big(p_1(1-p_1),\dots,p_n(1-p_n)\big).
$$

This matrix is positive semi-definite ($\succeq0$), so $\mathcal L$ is convex and every local minimum is a global minimum.

**Absence of a closed form.** The first-order condition $X^\top(p-y)=0$ is non-linear in $w$, since $w$ appears inside the sigmoid. The minimiser is found iteratively, by gradient descent or by Newton's method; in this setting Newton's method is known as *iteratively reweighted least squares* (IRLS).

**Separable data.** If the two classes are linearly separable, scaling $w$ up by a positive factor always increases the likelihood. Consequently $\|w\|\to\infty$ and the maximum likelihood estimate does not exist. An $L_2$ penalty restores a finite minimiser.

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

## 3.4 The perceptron

In this section labels are $y_i\in\{-1,+1\}$, and the classifier predicts $\mathrm{sign}(w^\top x)$.

**Algorithm 3.5 (perceptron).** Start from $w=0$ and pass repeatedly over the data.
- A point is *misclassified* when $y_i\,w^\top x_i\le0$, that is, when the score has the wrong sign.
- On each mistake, update $w\leftarrow w+y_ix_i$.

The update increases $y_i\,w^\top x_i$ by $\|x_i\|^2$. It tilts $w$ towards a misclassified positive example and away from a misclassified negative one.

**Theorem 3.6 (Novikoff).** Suppose that
- every point satisfies $\|x_i\|\le R$, and
- the data are separable with *margin* $\gamma>0$: there is a unit vector $w^*$ with $y_i\,{w^*}^\top x_i\ge\gamma$ for all $i$.

Then the perceptron makes at most $(R/\gamma)^2$ mistakes.

The bound is independent of the dimension and of the number of examples.

**Remarks.**
- On non-separable data the perceptron never converges; the XOR configuration is the standard example.
- Unlike logistic regression, the perceptron produces no probability estimates.

## Exercises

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
back: $\sigma'(z)=\sigma(z)\big(1-\sigma(z)\big)\le \tfrac14$.
front: Perceptron update
back: On a mistake: $w\leftarrow w+y_ix_i$. Converges iff separable; mistakes $\le(R/\gamma)^2$.
```
