---
id: ml-04
subject: ml
order: 4
title: "MLE, MAP, the Bayes classifier and naive Bayes"
minutes: 30
summary: "Maximum likelihood and MAP on simple models, the Bayes-optimal classifier, and naive Bayes with Laplace smoothing."
---

## MLE and MAP on simple models

**MLE** chooses the parameter maximising the likelihood: $\hat\theta=\arg\max_\theta\prod_ip(x_i\mid\theta)$, equivalently the log-likelihood. **MAP** maximises the posterior $p(\theta\mid x)\propto p(x\mid\theta)p(\theta)$: MLE plus a prior.

- Bernoulli: $k$ successes in $n$ trials, $\hat p_{MLE}=k/n$ (set $\frac{d}{dp}[k\log p+(n-k)\log(1-p)]=0$).
- Gaussian: $\hat\mu=\bar x$, $\hat\sigma^2=\frac1n\sum(x_i-\bar x)^2$ (biased; divide by $n-1$ for unbiased).
- With a Beta($\alpha,\beta$) prior on $p$, the posterior is Beta($\alpha+k,\beta+n-k$) and the MAP estimate is $\frac{k+\alpha-1}{n+\alpha+\beta-2}$. **Laplace smoothing** (add one) corresponds to the posterior mean under Beta(1,1): $\frac{k+1}{n+2}$.

```quiz
type: numeric
q: You see 3 heads in 3 tosses. What is the Laplace-smoothed estimate $\frac{k+1}{n+2}$ of $P(\text{heads})$?
ans: 0.8
tol: 0.001
exp: $(3 + 1) / (3 + 2) = 0.8$, whereas the MLE would be 1.0 (probability zero for tails, which is overconfident).
diff: 1
tag: smoothing
```

```quiz
type: mcq
q: MAP differs from MLE because MAP
opt: Ignores the data
opt*: Multiplies the likelihood by a prior over the parameters
opt: Always gives a larger estimate
opt: Uses a different likelihood
exp: MAP $=\arg\max_\theta\, p(\text{data}\mid\theta)\,p(\theta)$. With a flat prior it equals MLE.
diff: 1
tag: map
```

```quiz
type: tf
q: The maximum likelihood estimate of a Gaussian's variance, $\frac1n\sum(x_i-\bar x)^2$, is unbiased.
ans: false
exp: It underestimates the variance by a factor $(n-1)/n$; the unbiased version divides by $n-1$.
diff: 2
tag: mle
```

## The Bayes classifier and naive Bayes

The **Bayes optimal classifier** predicts $\arg\max_yP(y\mid x)=\arg\max_yP(x\mid y)P(y)$. It has the lowest possible error rate (the Bayes error) for 0–1 loss, but needs the true distribution. **Generative** models learn $P(x\mid y)P(y)$ (naive Bayes, LDA); **discriminative** models learn $P(y\mid x)$ directly (logistic regression).

**Naive Bayes** assumes features are conditionally independent given the class: $P(x\mid y)=\prod_jP(x_j\mid y)$. This cuts the parameters from exponential to linear in the number of features, trains by counting (MLE), and works well for text even when the assumption is false, because only the argmax must be right. Add-one smoothing prevents a zero count from vetoing a class.

Worked example: $P(\text{spam})=0.4$, $P(\text{free}\mid\text{spam})=0.5$, $P(\text{free}\mid\text{ham})=0.05$. Then $P(\text{spam}\mid\text{free})=\frac{0.2}{0.2+0.03}\approx0.87$.

```quiz
type: numeric
q: $P(\text{spam})=0.4$, $P(\text{free}\mid\text{spam})=0.5$, $P(\text{free}\mid\text{ham})=0.05$. Compute $P(\text{spam}\mid\text{free})$ to 2 decimals.
ans: 0.87
tol: 0.005
exp: $0.5\cdot0.4=0.2$; $0.05\cdot0.6=0.03$; $0.2/0.23=0.87$.
diff: 2
tag: bayes
```

```quiz
type: mcq
q: The "naive" assumption in naive Bayes is that
opt: Classes are equally likely
opt*: Features are conditionally independent given the class
opt: Features are independent of the class
opt: The data are Gaussian
exp: It lets the class-conditional joint distribution factor into a product of one-dimensional ones.
diff: 1
tag: naive-bayes
```

```quiz
type: explain
q: What is the naive Bayes assumption and why does it help? When does the classifier still work although the assumption is false?
model: It assumes the features are conditionally independent given the class, so $P(x\mid y)$ is the product over $j$ of $P(x_j\mid y)$. This replaces a joint distribution with exponentially many parameters by $d$ one-dimensional distributions, so it needs little data, trains by counting, and is fast. Even when the features are correlated the classifier can still pick the right class, because classification only needs the argmax of the posterior to be right, not the probabilities calibrated. Correlated features do make the probabilities overconfident.
rubric: States conditional independence given the class and the product form
rubric: Explains the reduction in parameters or data needs
rubric: Notes only the argmax must be correct, so it can work although probabilities are miscalibrated
diff: 2
tag: naive-bayes
```

```quiz
type: mcq
q: Which of these is a generative model?
opt: Logistic regression
opt*: Naive Bayes
opt: Support vector machine
opt: Perceptron
exp: Naive Bayes models $P(x\mid y)P(y)$; the others model the decision boundary or $P(y\mid x)$ directly.
diff: 1
tag: generative
```

```cards
front: MLE vs MAP
back: MLE: $\arg\max$ likelihood. MAP: $\arg\max$ likelihood $\times$ prior; flat prior gives MLE.
front: Bernoulli MLE
back: $k/n$. Laplace smoothing: $(k+1)/(n+2)$.
front: Bayes optimal classifier
back: $\arg\max_y P(x\mid y)P(y)$; minimum possible $0$-$1$ error (Bayes error).
front: Naive Bayes
back: Features conditionally independent given the class: $P(x\mid y)=\prod_j P(x_j\mid y)$.
front: Generative vs discriminative
back: Generative models learn $P(x,y)$ (naive Bayes); discriminative models learn $P(y\mid x)$ (logistic regression).
```
