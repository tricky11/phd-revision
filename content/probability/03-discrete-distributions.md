---
id: prob-03
subject: probability
order: 3
title: "Discrete distributions: Bernoulli, Binomial, Geometric, Poisson"
minutes: 30
summary: "The four discrete distributions the syllabus names, the story behind each, their means and variances, and when each applies."
---

## The families

Each distribution comes from a **story**. Recognising the story in a question is most of the work.

| Distribution | Story | PMF $P(X=k)$ | Values $k$ | Mean | Variance |
| --- | --- | --- | --- | --- | --- |
| $\mathrm{Bernoulli}(p)$ | One trial, success probability $p$ | $p^k(1-p)^{1-k}$ | $0,1$ | $p$ | $p(1-p)$ |
| $\mathrm{Binomial}(n,p)$ | Successes in $n$ independent trials | $\binom nk p^k(1-p)^{n-k}$ | $0,\dots,n$ | $np$ | $np(1-p)$ |
| $\mathrm{Geometric}(p)$ | Trials up to and including the first success | $(1-p)^{k-1}p$ | $1,2,\dots$ | $1/p$ | $(1-p)/p^2$ |
| $\mathrm{Poisson}(\lambda)$ | Count of rare events at rate $\lambda$ | $e^{-\lambda}\lambda^k/k!$ | $0,1,2,\dots$ | $\lambda$ | $\lambda$ |

**Reading the PMFs.**
- **Binomial.** $\binom nk$ counts the ways to choose which $k$ of the $n$ trials succeed, and $p^k(1-p)^{n-k}$ is the probability of any one such pattern. It is a sum of $n$ independent Bernoullis, which is why the mean and variance are $n$ times those of a Bernoulli.
- **Geometric.** To first succeed on trial $k$ you need $k-1$ failures, then a success. It is the only memoryless discrete distribution: having failed so far does not change the distribution of the number of further trials.
  - *Convention warning:* some books count the failures before the first success instead. That version takes values $0,1,2,\dots$ and has mean $(1-p)/p$. Always say which one you mean.
- **Poisson.** This models counts of events that are individually rare but have many opportunities: arrivals per minute, defaults per year, typos per page. Its parameter $\lambda$ is both the mean and the variance.

**Poisson limit.** If $n\to\infty$ and $p\to 0$ with $np\to\lambda$, then $\mathrm{Binomial}(n,p)\to\mathrm{Poisson}(\lambda)$. Many trials, each with a small chance, give a Poisson count with the same mean.

**Sums of independent variables.**
- $\mathrm{Poisson}(\lambda_1)+\mathrm{Poisson}(\lambda_2)$ is $\mathrm{Poisson}(\lambda_1+\lambda_2)$.
- $\mathrm{Binomial}(n_1,p)+\mathrm{Binomial}(n_2,p)$ is $\mathrm{Binomial}(n_1+n_2,p)$, with the same $p$ in both.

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
