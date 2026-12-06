---
id: prob-09
subject: probability
order: 9
title: "Interview drill: limit theorems and oral questions"
minutes: 35
summary: "The weak law of large numbers, the central limit theorem, and the Markov and Chebyshev inequalities, followed by oral review questions with model answers."
---

## 9.1 Limit theorems

Throughout this section:
- $X_1,X_2,\dots$ are i.i.d. with mean $\mu$ and finite variance $\sigma^2$;
- $S_n=\sum_{i=1}^n X_i$ is the partial sum, and $\bar X_n=S_n/n$ is the sample mean.

Then $E[\bar X_n]=\mu$ and $\mathrm{Var}(\bar X_n)=\sigma^2/n$.

**Theorem 9.1 (Markov's inequality).** If $X\ge 0$ and $a>0$, then $P(X\ge a)\le E[X]/a$.

**Theorem 9.2 (Chebyshev's inequality).** For $k>0$,

$$
P\big(\lvert X-\mu\rvert\ge k\sigma\big)\le\frac1{k^2}.
$$

*Proof.* Apply Markov's inequality to $(X-\mu)^2$ with $a=k^2\sigma^2$. $\square$

Chebyshev's inequality holds for every distribution with finite variance. For any particular distribution it is therefore usually far from tight.

**Theorem 9.3 (weak law of large numbers).** $\bar X_n\xrightarrow{\;P\;}\mu$; that is, for every $\varepsilon>0$,

$$
P\big(\lvert\bar X_n-\mu\rvert>\varepsilon\big)\to 0\quad\text{as } n\to\infty.
$$

*Proof.* By Chebyshev's inequality, the probability is at most $\sigma^2/(n\varepsilon^2)$, which tends to $0$. $\square$

**Theorem 9.4 (central limit theorem).** Whatever the distribution of the $X_i$,

$$
\frac{S_n-n\mu}{\sigma\sqrt n}=\frac{\bar X_n-\mu}{\sigma/\sqrt n}\ \xrightarrow{\;d\;}\ N(0,1).
$$

Thus for large $n$, $\bar X_n$ is approximately $N(\mu,\sigma^2/n)$. Its standard deviation $\sigma/\sqrt n$ is the *standard error* of the mean.

**Notation.** $\xrightarrow{P}$ denotes convergence in probability. $\xrightarrow{d}$ denotes convergence in distribution, meaning convergence of the CDFs at every point of continuity of the limit.

```quiz
type: mcq
q: The CLT says that for i.i.d. variables with finite variance, the standardised sum converges to
opt: the Poisson distribution
opt: a point mass at the mean
opt*: the standard normal
opt: the uniform distribution
exp: Regardless of the original distribution, provided the variance is finite.
diff: 1
tag: clt
```

```quiz
type: numeric
q: A fair coin is tossed 100 times. Using Chebyshev with $k=2$ on the number of heads (mean 50, standard deviation 5), what is the upper bound on $P(|X-50|\ge10)$?
ans: 0.25
tol: 0.001
exp: $1/k^2 = 1/4$. The normal approximation gives about 0.05, so Chebyshev is valid but loose.
diff: 2
tag: chebyshev
```

## 9.2 Oral review questions

The questions below are intended for oral practice. Each should be answered aloud in about 60–90 seconds before the model answer is consulted; the rubric lists the points a complete answer covers.

```quiz
type: explain
q: Monty Hall: three doors, one prize. You pick door 1, the host (who knows) opens a losing door 3. Should you switch? Why?
model: Switching wins with probability $\tfrac{2}{3}$. Your first pick is right with probability $\tfrac{1}{3}$. If it is wrong (probability $\tfrac{2}{3}$) the host is forced to open the only other losing door, so the remaining door wins. Equivalently, conditioning on the host's action leaves $\tfrac{1}{3}$ on your door and $\tfrac{2}{3}$ on the other. The host's knowledge is what makes this differ from a random reveal.
rubric: States $\tfrac{2}{3}$ for switching
rubric: Explains using the initial $\tfrac{1}{3}$ versus $\tfrac{2}{3}$ split or Bayes
rubric: Notes that the host's knowledge matters
diff: 2
tag: bayes
```

```quiz
type: explain
q: A test for a rare condition (1 in 1,000 people have it) is 99% accurate: it is positive for 99% of people who have it and negative for 99% of people who do not. You test positive. Why is the chance you have it not 99%?
model: Because of base rates. $P(\text{condition}\mid +)=P(+\mid\text{condition})P(\text{condition})/P(+)$, and $P(+)$ includes false positives from the large healthy majority. In 100,000 people, 100 have the condition and 99 of them test positive, while 1% of the 99,900 healthy people, 999, also test positive. So $P(\text{condition}\mid +)=99/(99+999)\approx0.09$, about 9%. The prior matters as much as the test accuracy.
rubric: Names Bayes' rule and the role of the prior
rubric: Mentions false positives from the healthy group
rubric: Gives a worked number or the intuition
diff: 2
tag: bayes
```

```quiz
type: explain
q: When can a Poisson distribution approximate a binomial, and what is the underlying reason?
model: When $n$ is large, $p$ is small and $np=\lambda$ is moderate. The binomial pmf $\binom nk p^k(1-p)^{n-k}$ tends to $e^{-\lambda}\lambda^k/k!$ because $\binom nk p^k$ tends to $\lambda^k/k!$ and $(1-p)^{n-k}$ tends to $e^{-\lambda}$. Poisson models counts of many rare, nearly independent events.
rubric: Gives the conditions $n$ large, $p$ small, $np$ fixed
rubric: Sketches the limit of the pmf or names the rare-events idea
diff: 2
tag: poisson
```

```quiz
type: explain
q: Is the exponential distribution memoryless? Why does that matter for modelling waiting times, and what does it imply for a queue?
model: Yes: $P(X>s+t\mid X>s)=P(X>t)$. It means that the remaining wait does not depend on how long you have already waited, so the hazard rate is constant, as for a process with no ageing. In queueing $(M/M/1)$ it makes the system Markov, since the residual service time and the time to next arrival need no history, which makes the analysis tractable.
rubric: States and justifies memorylessness
rubric: Connects to constant hazard rate
rubric: Mentions Markov property in queues or Poisson processes
diff: 2
tag: exponential
```

```quiz
type: explain
q: Explain how you would show that the sample mean of i.i.d. data is a good estimate of the true mean, and how many samples you need for a given accuracy.
model: The estimator is unbiased with variance $\sigma^2/n$, so by Chebyshev (or the weak law) it concentrates around $\mu$. By the CLT, the error $\bar X_n-\mu$ is approximately $N(0, \sigma^2/n)$, so a 95% interval is $\bar X_n\pm1.96\,\sigma/\sqrt n$. To get half-width $\varepsilon$ you need $n\approx(1.96\,\sigma/\varepsilon)^2$. Halving the error needs four times the data.
rubric: Gives unbiasedness and variance $\sigma^2/n$
rubric: Uses CLT for the interval
rubric: Gives $n$ scaling as $1/\varepsilon^2$
diff: 3
tag: clt
```

```quiz
type: explain
q: Coupon collector: there are $n$ equally likely coupon types. How many draws do you expect before you have all types? Sketch the derivation.
model: Let $T_i$ be the draws needed to go from $i-1$ distinct coupons to $i$ distinct. Each is geometric with success probability $(n-i+1)/n$, so $E[T_i] = n/(n-i+1)$. By linearity $E[T]=\sum_{i=1}^{n}\frac{n}{n-i+1}=n\,H_n$, about $n \ln n$.
rubric: Splits the process into geometric stages
rubric: Uses linearity of expectation
rubric: Arrives at $n$ times the harmonic number, about $n \ln n$
diff: 3
tag: indicator
```

```quiz
type: explain
q: Two random variables are uncorrelated. Can you conclude they are independent? When, if ever?
model: No. Uncorrelated means zero covariance, a statement about linear dependence only; for example $X\sim N(0,1)$ and $Y=X^2$ have covariance $E[X^3]=0$ yet $Y$ is a function of $X$. The implication does hold when the pair is jointly Gaussian, and also for two Bernoulli variables, since zero covariance forces the joint pmf to factorise. Being merely marginally normal is not enough.
rubric: Says no in general with a valid counterexample
rubric: States joint Gaussian as the exception
rubric: Does not confuse marginally normal with jointly normal
diff: 2
tag: independence
```

```cards
front: Weak law of large numbers
back: $\bar X_n\xrightarrow{P}\mu$: the sample mean converges in probability to the true mean.
front: Central limit theorem
back: $(S_n-n\mu)/(\sigma\sqrt n)\xrightarrow{d}N(0,1)$, where $S_n=\sum_{i=1}^n X_i$; so $\bar X_n\approx N(\mu,\sigma^2/n)$.
front: Markov and Chebyshev
back: $P(X\ge a)\le E[X]/a$ for $X\ge0$; $P(|X-\mu|\ge k\sigma)\le1/k^2$.
front: Coupon collector
back: Expected draws $n\cdot H_n$, about $n \ln n$.
```
