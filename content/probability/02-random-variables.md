---
id: prob-02
subject: probability
order: 2
title: "Random variables, PMF, CDF, expectation, variance"
minutes: 30
summary: "What a random variable is, how PMF and CDF describe it, and the rules for expectation, variance and covariance."
---

## Random variables, PMF and CDF

A **random variable** is a function $X:\Omega\to\mathbb{R}$ that attaches a number to each outcome. For example, the number of heads in three tosses maps the outcome $HTH$ to 2. Capital letters ($X$) denote random variables and lower-case letters ($x$) the ordinary numbers they can take.

There are two ways to describe the distribution of $X$:

- The **PMF** (discrete case) is $p_X(x)=P(X=x)$, with $p_X(x)\ge 0$ and $\sum_x p_X(x)=1$.
- The **CDF** is $F_X(x)=P(X\le x)$. It is defined for every random variable, discrete or continuous.

Properties of a CDF:
- It is non-decreasing and right-continuous.
- $F_X(x)\to0$ as $x\to-\infty$ and $F_X(x)\to1$ as $x\to+\infty$.
- $P(a<X\le b)=F_X(b)-F_X(a)$.

For a discrete variable the CDF is a staircase that jumps by $p_X(x)$ at each possible value $x$. For example, for one fair die $F_X(x)$ is 0 below 1, jumps by $\tfrac16$ at each of $1,\dots,6$, and equals 1 from 6 on.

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
q: For any random variable, $P(a<X\le b)={{x}}$ in terms of the CDF $F_X$.
blank: x | F(b)-F(a) | F(b) - F(a) | F_X(b)-F_X(a) | F_X(b) - F_X(a)
exp: The probability of an interval is a difference of CDF values.
diff: 1
tag: cdf
```

## Expectation and variance

**Expectation** is the probability-weighted average of the values: $E[X]=\sum_x x\,p_X(x)$. Think of it as the long-run average over many independent repetitions, or the balance point of the PMF.

For a function of $X$, use the *law of the unconscious statistician* (LOTUS):

$$
E[g(X)]=\sum_x g(x)\,p_X(x).
$$

You do not need to work out the distribution of $g(X)$ first.

**Variance** measures spread: the average squared distance from the mean,

$$
\mathrm{Var}(X)=E\big[(X-E[X])^2\big]=E[X^2]-\big(E[X]\big)^2.
$$

The second form is usually quicker to compute. The **standard deviation** $\sigma_X=\sqrt{\mathrm{Var}(X)}$ has the same units as $X$.

**Covariance** measures how two variables move together:

$$
\mathrm{Cov}(X,Y)=E\big[(X-E[X])(Y-E[Y])\big]=E[XY]-E[X]\,E[Y].
$$

It is positive when $X$ and $Y$ tend to be above their means at the same time. Note that $\mathrm{Cov}(X,X)=\mathrm{Var}(X)$.

Key rules:

- **Linearity**: $E[aX+bY]=aE[X]+bE[Y]$ always, with no independence needed.
- **Shift and scale**: $\mathrm{Var}(aX+b)=a^2\,\mathrm{Var}(X)$. Shifting moves the distribution without spreading it; scaling by $a$ scales distances by $\lvert a\rvert$ and squared distances by $a^2$.
- **Sum**: $\mathrm{Var}(X+Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)+2\,\mathrm{Cov}(X,Y)$. Variances add when the variables are uncorrelated, in particular when they are independent.

**Indicator trick.** To count something, write the count as $X=\sum_i I_i$, where $I_i$ is 1 if the $i$-th thing happens and 0 otherwise. Then $E[I_i]=P(\text{thing } i \text{ happens})$, and linearity gives $E[X]=\sum_i P(\text{thing } i\text{ happens})$, ignoring any dependence between the events.

Example: for a random permutation of $n$ items, item $i$ stays in place with probability $\frac1n$, so the expected number of fixed points is $n\cdot\frac1n=1$.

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
exp: Each position is a fixed point with probability $\tfrac{1}{10}$, so the sum of 10 indicators has mean $10 \cdot \tfrac{1}{10} = 1$, whatever the dependence.
diff: 2
tag: indicator
```

```quiz
type: mcq
q: $\mathrm{Var}(3X-5)$ equals
opt: $3\,\mathrm{Var}(X)-5$
opt: $3\,\mathrm{Var}(X)$
opt*: $9\,\mathrm{Var}(X)$
opt: $9\,\mathrm{Var}(X)-25$
exp: Shifting does not change variance, and scaling by $a$ multiplies it by $a^2$: $\mathrm{Var}(3X-5)=3^2\,\mathrm{Var}(X)$.
diff: 1
tag: variance
```

```quiz
type: numeric
q: $X$ and $Y$ have $\mathrm{Var}(X)=4$, $\mathrm{Var}(Y)=9$ and $\mathrm{Cov}(X,Y)=-3$. Find $\mathrm{Var}(X+Y)$.
ans: 7
tol: 0.001
exp: $4+9+2\cdot(-3)=7$. Negative covariance makes the sum less variable than the parts would suggest.
diff: 1
tag: variance
```

```cards
front: PMF and CDF definitions
back: $p_X(x)=P(X=x)$; $F_X(x)=P(X\le x)$. $P(a<X\le b)=F_X(b)-F_X(a)$.
front: Linearity of expectation
back: $E[aX+bY]=aE[X]+bE[Y]$ always, independence not needed.
front: Variance formulas
back: $\mathrm{Var}(X)=E[X^2]-(E[X])^2$; $\mathrm{Var}(aX+b)=a^2\mathrm{Var}(X)$; $\mathrm{Var}(X+Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)+2\,\mathrm{Cov}(X,Y)$.
front: Indicator trick
back: Write a count as a sum of indicators; expectation is the sum of the probabilities.
front: Covariance
back: $\mathrm{Cov}(X,Y)=E[(X-E[X])(Y-E[Y])]=E[XY]-E[X]E[Y]$; $\mathrm{Cov}(X,X)=\mathrm{Var}(X)$.
front: LOTUS
back: $E[g(X)]=\sum_x g(x)\,p_X(x)$ (or $\int g(x)f_X(x)\,dx$); no need for the distribution of $g(X)$.
```
