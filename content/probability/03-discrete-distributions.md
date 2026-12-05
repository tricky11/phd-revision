---
id: prob-03
subject: probability
order: 3
title: "Discrete distributions: Bernoulli, Binomial, Geometric, Poisson"
minutes: 25
summary: "The four discrete distributions the syllabus names, their means and variances, and when each applies."
---

## The families

| Distribution | PMF | Mean | Variance |
| --- | --- | --- | --- |
| Bernoulli($p$) | $P(1)=p,\ P(0)=1-p$ | $p$ | $p(1-p)$ |
| Binomial($n,p$) | $\binom nk p^k(1-p)^{n-k}$ | $np$ | $np(1-p)$ |
| Geometric($p$) | $(1-p)^{k-1}p,\ k\ge1$ | $1/p$ | $(1-p)/p^2$ |
| Poisson($\lambda$) | $e^{-\lambda}\lambda^k/k!$ | $\lambda$ | $\lambda$ |

- Binomial is the number of successes in $n$ independent trials, a sum of $n$ independent Bernoullis.
- Geometric is the number of trials up to and including the first success; it is the only memoryless discrete distribution.
- Poisson models counts of rare events. **Poisson limit**: if $n\to\infty$, $p\to 0$ and $np\to\lambda$, then Binomial($n,p$) $\to$ Poisson($\lambda$).
- Sums: independent Poisson($\lambda_1$) + Poisson($\lambda_2$) is Poisson($\lambda_1+\lambda_2$); independent Binomial($n_1,p$) + Binomial($n_2,p$) is Binomial($n_1+n_2,p$).

```quiz
type: mcq
q: Which distribution always has mean equal to variance?
opt: Binomial
opt: Geometric
opt*: Poisson
opt: Bernoulli
exp: Poisson($\lambda$) has mean and variance both $\lambda$. The Poisson is also the usual first check for "count data": variance far above the mean (overdispersion) suggests it is the wrong model.
diff: 1
tag: poisson
```

```quiz
type: numeric
q: $X\sim\text{Binomial}(10,\,0.5)$. Find $P(X=3)$ to 4 decimals.
ans: 0.1172
tol: 0.0002
exp: $\binom{10}{3}/2^{10}=120/1024=0.1172$.
diff: 1
tag: binomial
```

```quiz
type: numeric
q: $X\sim\text{Poisson}(2)$. Find $P(X=0)$ to 4 decimals.
ans: 0.1353
tol: 0.0002
exp: $e^{-2} = 0.1353$.
diff: 1
tag: poisson
```

```quiz
type: numeric
q: Success probability 0.2 per trial. Expected number of trials until the first success?
ans: 5
tol: 0.0001
exp: Geometric mean $1/p = 5$.
diff: 1
tag: geometric
```

```quiz
type: tf
q: If $X\sim\text{Poisson}(2)$ and $Y\sim\text{Poisson}(3)$ are independent, then $X+Y\sim\text{Poisson}(5)$.
ans: true
exp: Poisson is closed under independent sums with parameters adding. Independence is essential: for dependent $X$ and $Y$ the sum need not be Poisson.
diff: 2
tag: poisson
```

```quiz
type: explain
q: 35 users share a link that supports 10 simultaneous users, and each user is active independently with probability 0.1. How would you compute the probability that more than 10 are active, and why can a Poisson approximation be used for a quick estimate?
model: The number active is $\text{Binomial}(35,0.1)$, so the answer is the sum over $k$ from 11 to 35 of $\binom{35}{k}0.1^k\,0.9^{35-k}$, about 0.0004. Since $n$ is moderately large and $p$ small, Binomial is close to Poisson with $\lambda=np=3.5$, which gives a similar small tail value and is quicker by hand. This is the statistical multiplexing argument for packet switching.
rubric: Identifies $\text{Binomial}(35,0.1)$
rubric: Writes the tail sum from 11 upward
rubric: Mentions the Poisson limit with $\lambda=np=3.5$
diff: 3
tag: binomial
```

```cards
front: Poisson limit of the binomial
back: $n$ large, $p$ small, $np=\lambda$: $\text{Binomial}(n,p)\approx\text{Poisson}(\lambda)$.
front: Geometric distribution
back: Trials until first success: $P(k)=(1-p)^{k-1}p$, mean $1/p$, memoryless.
front: Poisson sums
back: Independent $\text{Poisson}(a)+\text{Poisson}(b)=\text{Poisson}(a+b)$.
front: Binomial as a sum
back: Sum of $n$ independent $\text{Bernoulli}(p)$: mean $np$, variance $np(1-p)$.
```
