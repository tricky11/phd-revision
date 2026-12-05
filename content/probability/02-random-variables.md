---
id: prob-02
subject: probability
order: 2
title: "Random variables, PMF, CDF, expectation, variance"
minutes: 25
summary: "What a random variable is, how PMF and CDF describe it, and the rules for expectation and variance."
---

## Random variables, PMF and CDF

A **random variable** is a function $X:\Omega\to\mathbb{R}$. Its **PMF** (discrete case) is $p_X(x)=P(X=x)$, with $p_X\ge 0$ and $\sum_x p_X(x)=1$. Its **CDF** is $F_X(x)=P(X\le x)$ for every random variable, discrete or continuous.

Properties of a CDF: non-decreasing, right-continuous, $F(-\infty)=0$, $F(+\infty)=1$. And $P(a<X\le b)=F(b)-F(a)$. For a discrete variable the CDF is a staircase with jumps of size $p_X(x)$.

```quiz
type: mcq
q: Which property does every CDF $F_X$ have?
opt: It is continuous
opt*: It is non-decreasing and right-continuous
opt: It is differentiable
opt: It is bounded above by $\tfrac{1}{2}$
exp: A discrete variable has a staircase CDF, so continuity and differentiability fail in general.
diff: 1
tag: cdf
```

```quiz
type: fill
q: For any random variable, $P(a<X\le b)={{x}}$ in terms of the CDF.
blank: x | F(b)-F(a) | F(b) - F(a) | F_X(b)-F_X(a)
exp: The probability of an interval is a difference of CDF values.
diff: 1
tag: cdf
```

## Expectation and variance

$E[X]=\sum_x x\,p_X(x)$. For a function, $E[g(X)]=\sum_x g(x)p_X(x)$ (you do not need the distribution of $g(X)$). Key rules:

- **Linearity**: $E[aX+bY]=aE[X]+bE[Y]$ always, with no independence needed.
- $\mathrm{Var}(X)=E[(X-E X)^2]=E[X^2]-(E X)^2$, and $\mathrm{Var}(aX+b)=a^2\mathrm{Var}(X)$.
- $\mathrm{Var}(X+Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)+2\,\mathrm{Cov}(X,Y)$, so variances add when the variables are uncorrelated (in particular independent).

**Indicator trick**: to count something, write $X=\sum_i I_i$ and use linearity, ignoring dependence. For a random permutation of $n$ items, the expected number of fixed points is $n\cdot\frac1n=1$.

```quiz
type: numeric
q: $X\in\{0,1,2\}$ with probabilities $0.2,\,0.5,\,0.3$. Find $E[X]$.
ans: 1.1
tol: 0.001
exp: $0\cdot 0.2 + 1\cdot 0.5 + 2\cdot 0.3 = 1.1$.
diff: 1
tag: expectation
```

```quiz
type: numeric
q: $X\in\{0,1,2\}$ with probabilities $0.2,\,0.5,\,0.3$. Find $\mathrm{Var}(X)$.
ans: 0.49
tol: 0.001
exp: $E[X^2]=0.5+4\cdot0.3=1.7$, so $\mathrm{Var}(X)=1.7-1.1^2=0.49$.
diff: 2
tag: variance
```

```quiz
type: tf
q: $E[X+Y]=E[X]+E[Y]$ requires $X$ and $Y$ to be independent.
ans: false
exp: Linearity of expectation holds always. Independence (or uncorrelatedness) is needed for variances to add, not for means.
diff: 1
tag: expectation
```

```quiz
type: numeric
q: A random permutation of 10 items is drawn. What is the expected number of items that stay in their original position?
ans: 1
tol: 0.0001
exp: Each position is a fixed point with probability $\tfrac{1}{10}$, so the sum of 10 indicators has mean $10 \cdot (1/10) = 1$, whatever the dependence.
diff: 2
tag: indicator
```

```quiz
type: mcq
q: $\mathrm{Var}(3X-5)$ equals
opt: $3\mathrm{Var}(X)-5$
opt: $3\mathrm{Var}(X)$
opt*: $9\mathrm{Var}(X)$
opt: $9\mathrm{Var}(X)-25$
exp: Shifting does not change variance and scaling by a multiplies it by a squared.
diff: 1
tag: variance
```

```cards
front: PMF and CDF definitions
back: $p(x)=P(X=x)$; $F(x)=P(X\le x)$. $P(a<X\le b)=F(b)-F(a)$.
front: Linearity of expectation
back: $E[aX+bY]=aE[X]+bE[Y]$ always, independence not needed.
front: Variance formulas
back: $\mathrm{Var}(X)=E[X^2]-(E[X])^2$; $\mathrm{Var}(aX+b)=a^2\mathrm{Var}(X)$; $\mathrm{Var}(X+Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)+2\,\mathrm{Cov}(X,Y)$.
front: Indicator trick
back: Write a count as a sum of indicators; expectation is the sum of the probabilities.
```
