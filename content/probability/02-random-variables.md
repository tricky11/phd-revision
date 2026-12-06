---
id: prob-02
subject: probability
order: 2
title: "Random variables, PMF, CDF, expectation, variance"
minutes: 30
summary: "Random variables and their distributions (PMF and CDF), expectation and the law of the unconscious statistician, variance, covariance, and the indicator method."
---

## 2.1 Random variables and their distributions

**Definition 2.1.** A *random variable* is a function $X:\Omega\to\mathbb{R}$ that assigns a real number to each outcome. For example, the number of heads in three coin tosses maps the outcome $HTH$ to $2$.

*Notational convention.* Capital letters ($X$, $Y$) denote random variables. Lower-case letters ($x$, $y$) denote the real numbers they may take.

**Definition 2.2.** If $X$ takes countably many values, it is *discrete*. Its *probability mass function* (PMF) is

$$
p_X(x)=P(X=x),\qquad\text{with}\quad p_X(x)\ge 0,\quad \sum_x p_X(x)=1.
$$

**Definition 2.3.** The *cumulative distribution function* (CDF) of any random variable, discrete or not, is

$$
F_X(x)=P(X\le x),\qquad x\in\mathbb R.
$$

**Proposition 2.4 (properties of a CDF).**
1. $F_X$ is non-decreasing and right-continuous.
2. $F_X(x)\to 0$ as $x\to-\infty$, and $F_X(x)\to 1$ as $x\to+\infty$.
3. $P(a<X\le b)=F_X(b)-F_X(a)$ for $a<b$.

The CDF of a discrete random variable is a step function, with a jump of size $p_X(x)$ at each value $x$. For a fair die, $F_X$ is $0$ below $1$, increases by $\tfrac16$ at each of $1,\dots,6$, and equals $1$ from $6$ onwards.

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

## 2.2 Expectation

**Definition 2.5.** The *expectation* (mean) of a discrete random variable is

$$
E[X]=\sum_x x\,p_X(x),
$$

provided the sum converges absolutely.

It is the probability-weighted average of the values of $X$: the centre of mass of the PMF, and the long-run average over independent repetitions (see the law of large numbers, Chapter 9).

**Theorem 2.6 (law of the unconscious statistician, LOTUS).** For a function $g$,

$$
E[g(X)]=\sum_x g(x)\,p_X(x).
$$

The distribution of $g(X)$ is not required.

**Theorem 2.7 (linearity of expectation).** For constants $a$, $b$ and any random variables $X$, $Y$ with finite means,

$$
E[aX+bY]=a\,E[X]+b\,E[Y].
$$

No independence assumption is needed.

## 2.3 Variance and covariance

**Definition 2.8.** The *variance* of $X$ is the mean squared deviation from the mean:

$$
\mathrm{Var}(X)=E\big[(X-E[X])^2\big]=E[X^2]-\big(E[X]\big)^2.
$$

The *standard deviation* is $\sigma_X=\sqrt{\mathrm{Var}(X)}$. It has the same units as $X$.

**Definition 2.9.** The *covariance* of $X$ and $Y$ is

$$
\mathrm{Cov}(X,Y)=E\big[(X-E[X])(Y-E[Y])\big]=E[XY]-E[X]\,E[Y].
$$

It is positive when $X$ and $Y$ tend to lie on the same side of their means. Note that $\mathrm{Cov}(X,X)=\mathrm{Var}(X)$.

**Proposition 2.10.** For constants $a$, $b$:
1. $\mathrm{Var}(aX+b)=a^2\,\mathrm{Var}(X)$. A shift does not change the spread, and scaling by $a$ multiplies squared deviations by $a^2$.
2. $\mathrm{Var}(X+Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)+2\,\mathrm{Cov}(X,Y)$.

In particular, variances add when $X$ and $Y$ are uncorrelated, for instance when they are independent.

## 2.4 The indicator method

**Definition 2.11.** The *indicator* of an event $A$ is the random variable $I_A$ equal to $1$ on $A$ and $0$ otherwise. Its mean is $E[I_A]=P(A)$.

**Method.** To compute the expected value of a count:
1. Write the count as a sum of indicators, $X=\sum_i I_{A_i}$.
2. Apply linearity: $E[X]=\sum_i P(A_i)$.

The events $A_i$ may be dependent; linearity holds regardless.

**Example 2.12 (fixed points of a random permutation).** Let $\pi$ be a uniformly random permutation of $\{1,\dots,n\}$, and let $A_i=\{\pi(i)=i\}$. Then $P(A_i)=\tfrac1n$. The expected number of fixed points is therefore $n\cdot\tfrac1n=1$, for every $n$.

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
