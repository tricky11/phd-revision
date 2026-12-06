---
id: ml-04
subject: ml
order: 4
title: "MLE, MAP, the Bayes classifier and naive Bayes"
minutes: 30
summary: "Maximum likelihood and MAP on simple models, the Bayes-optimal classifier, and naive Bayes with Laplace smoothing."
---

## MLE and MAP on simple models

We observe data $x_1,\dots,x_n$, assumed i.i.d. from a model $p(x\mid\theta)$ with an unknown parameter $\theta$.

**MLE.** The **likelihood** $L(\theta)=\prod_{i=1}^n p(x_i\mid\theta)$ is the probability of the observed data, viewed as a function of $\theta$. Maximum likelihood picks the $\theta$ under which the data are most probable:

$$
\hat\theta_{\mathrm{MLE}}=\arg\max_\theta\ \sum_{i=1}^n\log p(x_i\mid\theta).
$$

Taking logs turns the product into a sum and does not move the maximiser.

**MAP.** Treat $\theta$ as random with a **prior** $p(\theta)$ and maximise the **posterior**:

$$
p(\theta\mid x)\propto p(x\mid\theta)\,p(\theta).
$$

So $\hat\theta_{\mathrm{MAP}}$ maximises log-likelihood plus log-prior: MLE with an extra penalty term.

**Examples.**
- **Bernoulli.** $k$ successes in $n$ trials. The log-likelihood is $k\log p+(n-k)\log(1-p)$. Setting its derivative $\frac kp-\frac{n-k}{1-p}$ to zero gives $\hat p_{\mathrm{MLE}}=k/n$, the observed frequency.
- **Gaussian.** $\hat\mu=\bar x$ and $\hat\sigma^2=\frac1n\sum_{i=1}^n(x_i-\bar x)^2$. The variance estimate is biased low, because $\bar x$ is fitted to the same data; dividing by $n-1$ instead makes it unbiased.
- **Beta prior.** Put a $\mathrm{Beta}(\alpha,\beta)$ prior on $p$, with density proportional to $p^{\alpha-1}(1-p)^{\beta-1}$. It acts like $\alpha-1$ imaginary successes and $\beta-1$ imaginary failures seen before the data.
  - The posterior is $\mathrm{Beta}(\alpha+k,\ \beta+n-k)$.
  - The MAP estimate is $\dfrac{k+\alpha-1}{n+\alpha+\beta-2}$.
  - **Laplace smoothing** (add one) is the posterior *mean* under the uniform prior $\mathrm{Beta}(1,1)$: $\dfrac{k+1}{n+2}$. It never returns exactly 0 or 1.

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
q: The maximum likelihood estimate of a Gaussian's variance, $\frac1n\sum_{i=1}^n(x_i-\bar x)^2$, is unbiased.
ans: false
exp: It underestimates the variance by a factor $(n-1)/n$; the unbiased version divides by $n-1$.
diff: 2
tag: mle
```

## The Bayes classifier and naive Bayes

The **Bayes optimal classifier** predicts $\arg\max_yP(y\mid x)=\arg\max_yP(x\mid y)P(y)$. It has the lowest possible error rate (the Bayes error) for 0–1 loss, but needs the true distribution. **Generative** models learn $P(x\mid y)P(y)$ (naive Bayes, LDA); **discriminative** models learn $P(y\mid x)$ directly (logistic regression).

**Naive Bayes** assumes the features $x=(x_1,\dots,x_d)$ are conditionally independent given the class:

$$
P(x\mid y)=\prod_{j=1}^d P(x_j\mid y),\qquad\text{so}\qquad \hat y=\arg\max_y\ P(y)\prod_{j=1}^dP(x_j\mid y).
$$

**Why it helps.** With $d$ binary features, a full table of $P(x\mid y)$ needs $2^d-1$ numbers per class. Naive Bayes needs only $d$: one probability $P(x_j=1\mid y)$ per feature. Each is estimated by counting (that is the MLE), so training is one pass over the data.

**Why it works despite being wrong.** In text, words are clearly not independent. But classification only needs the *largest* posterior to belong to the right class, not the posterior probabilities to be accurate. In practice the probabilities come out overconfident while the argmax is often right.

**Smoothing.** If a word never appeared in spam during training, its MLE $P(\text{word}\mid\text{spam})=0$ would make the whole product zero and veto the class. Add-one (Laplace) smoothing prevents this. In practice, sum log-probabilities instead of multiplying, to avoid numerical underflow.

Worked example: $P(\text{spam})=0.4$, $P(\text{free}\mid\text{spam})=0.5$ and $P(\text{free}\mid\text{ham})=0.05$. Then

$$
P(\text{spam}\mid\text{free})=\frac{0.5\cdot0.4}{0.5\cdot0.4+0.05\cdot0.6}=\frac{0.2}{0.23}\approx0.87.
$$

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
back: $\hat p_{\mathrm{MLE}}=k/n$. Laplace smoothing: $(k+1)/(n+2)$.
front: Bayes optimal classifier
back: $\arg\max_y P(x\mid y)P(y)$; minimum possible $0$-$1$ error (Bayes error).
front: Naive Bayes
back: Features conditionally independent given the class: $P(x\mid y)=\prod_j P(x_j\mid y)$.
front: Generative vs discriminative
back: Generative models learn $P(x,y)$ (naive Bayes); discriminative models learn $P(y\mid x)$ (logistic regression).
```
