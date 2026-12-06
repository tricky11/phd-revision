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

$$
p(y=1\mid x)=\sigma(w^\top x)=\frac1{1+e^{-w^\top x}}.
$$

Useful facts: $\sigma(0)=\tfrac12$, $\sigma(-z)=1-\sigma(z)$, $\sigma'(z)=\sigma(z)(1-\sigma(z))\le\tfrac14$. The **log-odds are linear**: $\log\frac{p}{1-p}=w^\top x$, and the decision boundary $w^\top x=0$ is a hyperplane.

**Why this model.** A linear score $w^\top x$ can be any real number, but a probability must lie in $(0,1)$. The sigmoid squashes the score into that range. Equivalently, we model the *log-odds* as linear, and the log-odds can take any real value.

**Likelihood.** Let $p_i=\sigma(w^\top x_i)$ be the predicted probability for example $i$. Then $y_i\sim\mathrm{Bernoulli}(p_i)$, so $P(y_i\mid x_i)=p_i^{y_i}(1-p_i)^{1-y_i}$. Taking minus the log of the product over examples gives the **cross-entropy loss**:

$$
\mathcal L(w)=-\sum_{i=1}^n\big[y_i\log p_i+(1-y_i)\log(1-p_i)\big].
$$

Each term is $-\log p_i$ when $y_i=1$ and $-\log(1-p_i)$ when $y_i=0$. You pay a lot for being confidently wrong.

**Gradient.** Using $\sigma'(z)=\sigma(z)(1-\sigma(z))$, the derivative of one term with respect to $w$ simplifies to $(p_i-y_i)\,x_i$. Summing over the examples:

$$
\nabla\mathcal L(w)=\sum_{i=1}^n(p_i-y_i)\,x_i=X^\top(p-y),\qquad p=\sigma(Xw)\text{ elementwise}.
$$

That is prediction minus label, times the features, the same form as least squares.

**Convexity.** The Hessian is $X^\top SX$ with $S=\mathrm{diag}\big(p_1(1-p_1),\dots,p_n(1-p_n)\big)$, which is positive semi-definite (written $\succeq0$). So $\mathcal L$ is **convex**: every local minimum is global.

**No closed form.** Setting the gradient to zero gives equations that are non-linear in $w$, because $w$ sits inside the sigmoid. So we use gradient descent, or Newton's method, which for this problem is called IRLS (iteratively reweighted least squares).

**Separable data.** If the classes are linearly separable, scaling $w$ up always improves the likelihood, so $\|w\|\to\infty$ and the MLE does not exist. Adding an $L_2$ penalty fixes this.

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

Here labels are $y_i\in\{-1,+1\}$, and the perceptron predicts $\mathrm{sign}(w^\top x)$.
- **Mistake:** a point is misclassified when $y_i\,w^\top x_i\le0$, meaning the score has the wrong sign.
- **Update:** on a mistake, set $w\leftarrow w+y_ix_i$. This tilts $w$ towards $x_i$ if it is a positive example and away from it if negative, since $y_i\,w^\top x_i$ grows by $\|x_i\|^2$.

**Novikoff's theorem.** Suppose:
- every point has norm $\|x_i\|\le R$;
- there is a unit vector $w^*$ with $y_i\,{w^*}^\top x_i\ge\gamma>0$ for all $i$ (the data are separable with **margin** $\gamma$).

Then the perceptron makes at most $(R/\gamma)^2$ mistakes. The bound does not depend on the dimension or on the number of examples.

The perceptron never converges if the data are not separable (XOR is the classic example), and unlike logistic regression it gives no probabilities.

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
