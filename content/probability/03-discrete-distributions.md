---
id: prob-03
subject: probability
order: 3
title: "Discrete distributions: Bernoulli, Binomial, Geometric, Poisson"
minutes: 30
summary: "The Bernoulli, binomial, geometric and Poisson distributions: their generating experiments, PMFs, moments, the Poisson limit theorem and closure under sums."
---

## 3.1 Summary of the families

Each family below is defined by an experiment that generates it. Identifying the experiment is the usual way to identify the distribution.

| Distribution | Generating experiment | PMF $P(X=k)$ | Support | Mean | Variance |
| --- | --- | --- | --- | --- | --- |
| $\mathrm{Bernoulli}(p)$ | One trial with success probability $p$ | $p^k(1-p)^{1-k}$ | $\{0,1\}$ | $p$ | $p(1-p)$ |
| $\mathrm{Binomial}(n,p)$ | Number of successes in $n$ independent trials | $\binom nk p^k(1-p)^{n-k}$ | $\{0,\dots,n\}$ | $np$ | $np(1-p)$ |
| $\mathrm{Geometric}(p)$ | Number of trials up to and including the first success | $(1-p)^{k-1}p$ | $\{1,2,\dots\}$ | $1/p$ | $(1-p)/p^2$ |
| $\mathrm{Poisson}(\lambda)$ | Count of rare events occurring at rate $\lambda$ | $e^{-\lambda}\lambda^k/k!$ | $\{0,1,2,\dots\}$ | $\lambda$ | $\lambda$ |

## 3.2 The binomial distribution

The binomial PMF has two factors:
- $\binom nk$ is the number of ways to choose which $k$ of the $n$ trials succeed;
- $p^k(1-p)^{n-k}$ is the probability of any one such pattern.

Equivalently, $X=\sum_{i=1}^n B_i$ with $B_i\sim\mathrm{Bernoulli}(p)$ independent. Linearity of expectation and additivity of variance for independent summands give the mean $np$ and variance $np(1-p)$.

## 3.3 The geometric distribution

The event $\{X=k\}$ consists of $k-1$ failures followed by a success, which gives the PMF.

**Proposition 3.1 (memorylessness).** For integers $m,n\ge 0$,

$$
P(X>m+n\mid X>m)=P(X>n).
$$

The geometric distribution is the only memoryless distribution on the positive integers.

**Remark (conventions).** Some texts define the geometric distribution as the number of *failures* before the first success. That version is supported on $\{0,1,2,\dots\}$ and has mean $(1-p)/p$. The convention should always be stated.

## 3.4 The Poisson distribution

The Poisson distribution models the number of occurrences of events that are individually rare but have many opportunities to occur: arrivals per unit time, defaults per year, misprints per page. Its single parameter $\lambda$ is both the mean and the variance.

**Theorem 3.2 (Poisson limit theorem).** If $n\to\infty$ and $p=p_n\to0$ with $np_n\to\lambda>0$, then for each fixed $k$,

$$
\binom nk p_n^k(1-p_n)^{n-k}\ \longrightarrow\ e^{-\lambda}\frac{\lambda^k}{k!}.
$$

That is, $\mathrm{Binomial}(n,p)\approx\mathrm{Poisson}(np)$ when $n$ is large and $p$ is small.

## 3.5 Sums of independent variables

**Proposition 3.3.** Let $X$ and $Y$ be independent.
- If $X\sim\mathrm{Poisson}(\lambda_1)$ and $Y\sim\mathrm{Poisson}(\lambda_2)$, then $X+Y\sim\mathrm{Poisson}(\lambda_1+\lambda_2)$.
- If $X\sim\mathrm{Binomial}(n_1,p)$ and $Y\sim\mathrm{Binomial}(n_2,p)$, with the same $p$, then $X+Y\sim\mathrm{Binomial}(n_1+n_2,p)$.

```quiz
type: mcq
q: Which distribution always has mean equal to variance?
opt: Binomial
opt: Geometric
opt*: Poisson
opt: Bernoulli
exp: $\mathrm{Poisson}(\lambda)$ has mean and variance both $\lambda$. The Poisson is also the usual first check for count data: a variance far above the mean (overdispersion) suggests it is the wrong model.
diff: 1
tag: poisson
```

```quiz
type: numeric
q: $X\sim\mathrm{Binomial}(10,\,0.5)$. Find $P(X=3)$ to 4 decimals.
ans: 0.1172
tol: 0.0002
exp: $\binom{10}{3}/2^{10}=120/1024=0.1172$.
diff: 1
tag: binomial
```

```quiz
type: numeric
q: $X\sim\mathrm{Poisson}(2)$. Find $P(X=0)$ to 4 decimals.
ans: 0.1353
tol: 0.0002
exp: $e^{-2}\cdot 2^0/0! = e^{-2} = 0.1353$.
diff: 1
tag: poisson
```

```quiz
type: numeric
q: Each trial succeeds independently with probability 0.2. What is the expected number of trials up to and including the first success?
ans: 5
tol: 0.0001
exp: Geometric mean $1/p = 5$.
diff: 1
tag: geometric
```

```quiz
type: tf
q: If $X\sim\mathrm{Poisson}(2)$ and $Y\sim\mathrm{Poisson}(3)$ are independent, then $X+Y\sim\mathrm{Poisson}(5)$.
ans: true
exp: Poisson is closed under independent sums with parameters adding. Independence is essential: for dependent $X$ and $Y$ the sum need not be Poisson.
diff: 2
tag: poisson
```

```quiz
type: explain
q: 35 users share a link that supports 10 simultaneous users, and each user is active independently with probability 0.1. How would you compute the probability that more than 10 are active, and why can a Poisson approximation be used for a quick estimate?
model: The number active is $\mathrm{Binomial}(35,0.1)$, so the answer is $\sum_{k=11}^{35}\binom{35}{k}0.1^k\,0.9^{35-k}$, about 0.0004. Since $n$ is moderately large and $p$ small, the binomial is close to a Poisson with $\lambda=np=3.5$, which gives a similar small tail value and is quicker by hand. This is the statistical multiplexing argument for packet switching.
rubric: Identifies $\mathrm{Binomial}(35,0.1)$
rubric: Writes the tail sum from 11 upward
rubric: Mentions the Poisson limit with $\lambda=np=3.5$
diff: 3
tag: binomial
```

```quiz
type: numeric
q: A bank has 1,000 independent loans, each defaulting with probability 0.002 this year. Using the Poisson approximation, find the probability of no defaults (3 decimals).
ans: 0.135
tol: 0.002
exp: $\lambda=np=2$, so $P(X=0)\approx e^{-2}=0.135$. The exact binomial value $0.998^{1000}$ is also $0.135$ to three decimals.
diff: 2
tag: poisson
```

```cards
front: Poisson limit of the binomial
back: $n$ large, $p$ small, $np=\lambda$: $\mathrm{Binomial}(n,p)\approx\mathrm{Poisson}(\lambda)$.
front: Geometric distribution
back: Trials up to and including the first success: $P(X=k)=(1-p)^{k-1}p$ for $k\ge1$, mean $1/p$, memoryless.
front: Poisson sums
back: Independent $\mathrm{Poisson}(\lambda_1)+\mathrm{Poisson}(\lambda_2)$ is $\mathrm{Poisson}(\lambda_1+\lambda_2)$.
front: Binomial as a sum
back: Sum of $n$ independent $\mathrm{Bernoulli}(p)$: mean $np$, variance $np(1-p)$.
front: Geometric convention
back: Counting failures before the first success instead gives values $0,1,\dots$ and mean $(1-p)/p$. State which one you use.
```
