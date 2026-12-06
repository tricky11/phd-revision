---
id: prob-06
subject: probability
order: 6
title: "Conditional expectation and the law of total expectation"
minutes: 40
summary: "What E[X | Y] means and why it is a random variable, the tower property, first-step analysis, the law of total variance, and random sums. This is the tool for questions like 'N is Poisson with a random rate'."
---

## What problem are we solving?

Many quantities are hard to average directly but easy to average **once you know something else**. Some examples:

- **A number of coin flips decided by a die.** The number of heads is hard to average directly, but easy once you know the die roll.
- **A shop's daily takings.** These are hard to average when the number of customers is random, but easy for a fixed number of customers.
- **A count with a random rate.** A Poisson count whose rate is itself random is awkward, but it is an ordinary Poisson once the rate is known.

Conditional expectation formalises "average given what you know", and the tower property says how to put the pieces back together.

## Conditional expectation: a number, then a random variable

**$E[X\mid Y=y]$ is a number.** It is the average of $X$ over only those outcomes where $Y=y$, computed with the conditional distribution:

$$
E[X\mid Y=y]=\sum_x x\,p_{X\mid Y}(x\mid y)\quad\text{(discrete)},\qquad E[X\mid Y=y]=\int x\,f_{X\mid Y}(x\mid y)\,dx\quad\text{(continuous)},
$$

where $p_{X\mid Y}(x\mid y)=p_{X,Y}(x,y)/p_Y(y)$, and similarly for densities.

**$E[X\mid Y]$ is a random variable.** Compute the number above for every possible $y$. That defines an ordinary function $m(y)=E[X\mid Y=y]$. Now plug in the random $Y$: $E[X\mid Y]=m(Y)$. It is random because $Y$ is random, and it is a function of $Y$ only.

**Example.** Roll a fair die to get $Y\in\{1,\dots,6\}$, then flip $Y$ fair coins and let $X$ be the number of heads.
- Given $Y=y$, $X\sim\mathrm{Binomial}(y,\tfrac12)$, so $E[X\mid Y=y]=y/2$.
- Hence $E[X\mid Y]=Y/2$, a random variable taking the values $0.5,1,\dots,3$, each with probability $\tfrac16$.

**Useful properties.**
- *Linearity:* $E[aX+bZ\mid Y]=a\,E[X\mid Y]+b\,E[Z\mid Y]$.
- *Taking out what is known:* $E[g(Y)\,X\mid Y]=g(Y)\,E[X\mid Y]$. Once you condition on $Y$, any function of $Y$ acts like a constant.
- *Independence:* if $X$ and $Y$ are independent, then $E[X\mid Y]=E[X]$. Knowing $Y$ tells you nothing.
- *Best predictor:* among all functions $h$, the one minimising the mean squared error $E\big[(X-h(Y))^2\big]$ is $h(Y)=E[X\mid Y]$. This is why regression aims to estimate a conditional mean.

## The tower property (law of total expectation)

$$
\boxed{\,E[X]=E\big[E[X\mid Y]\big]\,}
$$

In the discrete case this reads $E[X]=\sum_y E[X\mid Y=y]\,P(Y=y)$. **The overall average is the weighted average of the group averages, weighted by how likely each group is.** It is the same as computing a school's average mark from each class's average, weighted by class size.

**Proof (discrete case).**

$$
\sum_y E[X\mid Y=y]\,p_Y(y)=\sum_y\sum_x x\,\frac{p_{X,Y}(x,y)}{p_Y(y)}\,p_Y(y)=\sum_x x\sum_y p_{X,Y}(x,y)=\sum_x x\,p_X(x)=E[X].
$$

**How to use it.**
1. Pick a conditioning variable $Y$ that makes the problem easy once known.
2. Compute $E[X\mid Y=y]$ as a formula in $y$.
3. Average that formula over the distribution of $Y$.

**Examples.**
- *Die then coins:* $E[X]=E[Y/2]=3.5/2=1.75$.
- *Coin then dice:* flip a fair coin. On heads roll one die; on tails roll two dice and add. Condition on the coin: $E[X]=\tfrac12(3.5)+\tfrac12(7)=5.25$.

```quiz
type: numeric
q: Flip a fair coin. Heads: roll one fair die. Tails: roll two fair dice and add them. Find $E[\text{result}]$.
ans: 5.25
tol: 0.001
exp: Condition on the coin: $E[\text{result}]=0.5 \cdot 3.5 + 0.5 \cdot 7 = 5.25$.
diff: 1
tag: tower
```

```quiz
type: fill
q: The law of total expectation says $E[X]=E[\,{{a}}\,]$, where the inner term is a random variable that is a function of {{b}}.
blank: a | E[X|Y] | E[X | Y]
blank: b | Y
exp: Average the conditional mean over the conditioning variable.
diff: 1
tag: tower
```

## First-step analysis: conditioning to solve recursions

When a process **restarts** after a failure, condition on what happens at the first step. The unknown expectation then appears on both sides of an equation, and you solve for it.

**Geometric mean.** Let $X\sim\mathrm{Geometric}(p)$ be the number of trials up to and including the first success. Condition on the first trial:
- With probability $p$ it succeeds, and $X=1$.
- With probability $1-p$ it fails. One trial is used up and the process starts afresh, so the remaining number of trials has the same distribution as $X$.

Hence

$$
E[X]=p\cdot1+(1-p)\big(1+E[X]\big)\quad\Longrightarrow\quad p\,E[X]=1\quad\Longrightarrow\quad E[X]=\frac1p.
$$

**Two heads in a row.** Let $e$ be the expected number of fair-coin tosses until the first $HH$.
- After a first $T$, you have used 1 toss and are back at the start.
- After $HT$, you have used 2 tosses and are back at the start.
- After $HH$, you are done in 2 tosses.

So

$$
e=\tfrac12(1+e)+\tfrac14(2+e)+\tfrac14\cdot 2,
$$

which gives $\tfrac14e=\tfrac32$, so $e=6$.

## The law of total variance

$$
\boxed{\,\mathrm{Var}(X)=\underbrace{E\big[\mathrm{Var}(X\mid Y)\big]}_{\text{average spread within groups}}+\underbrace{\mathrm{Var}\big(E[X\mid Y]\big)}_{\text{spread of the group means}}\,}
$$

Here $\mathrm{Var}(X\mid Y=y)$ is the variance of $X$ computed with the conditional distribution given $Y=y$. Like $E[X\mid Y]$, plugging in the random $Y$ makes $\mathrm{Var}(X\mid Y)$ a random variable.

**What it means.** Split the population into groups by the value of $Y$. The total variability of $X$ has two sources:
- variability inside each group, averaged over groups;
- variability caused by the groups having different means.

This is the same decomposition as analysis of variance (ANOVA) in statistics, and it shows that conditioning can only reduce variance on average: $E[\mathrm{Var}(X\mid Y)]\le\mathrm{Var}(X)$.

**Example.** Two equally likely groups have means 160 and 180 and the same within-group variance 25.
- The within-group term is $E[\mathrm{Var}(X\mid Y)]=25$.
- The group mean is 160 or 180 with equal probability, so it has variance $10^2=100$.
- Therefore $\mathrm{Var}(X)=25+100=125$.

## Random sums

Let $S=X_1+X_2+\dots+X_N$, where the $X_i$ are i.i.d. with mean $\mu=E[X_1]$ and variance $\sigma^2=\mathrm{Var}(X_1)$, and the number of terms $N$ is a random non-negative integer independent of the $X_i$. Condition on $N$:
- Given $N=n$, $S$ is a sum of $n$ i.i.d. terms, so $E[S\mid N]=N\mu$ and $\mathrm{Var}(S\mid N)=N\sigma^2$.
- The tower property gives $E[S]=E[N\mu]=\mu\,E[N]$. This is **Wald's identity**.
- Total variance gives $\mathrm{Var}(S)=E[N\sigma^2]+\mathrm{Var}(N\mu)$.

So

$$
\boxed{\,E[S]=\mu\,E[N],\qquad \mathrm{Var}(S)=\sigma^2\,E[N]+\mu^2\,\mathrm{Var}(N).\,}
$$

The first term of the variance is noise from the individual amounts; the second is noise from not knowing how many there are.

## A mixture: Poisson with a random rate

A capital $\Lambda$ denotes the random rate, and a lower-case $\lambda$ a particular value of it. Let $\Lambda\sim\mathrm{Exp}(1)$, so $E[\Lambda]=1$ and $\mathrm{Var}(\Lambda)=1$. Given $\Lambda=\lambda$, let $N\sim\mathrm{Poisson}(\lambda)$, so $E[N\mid\Lambda]=\Lambda$ and $\mathrm{Var}(N\mid\Lambda)=\Lambda$.
- Mean: $E[N]=E\big[E[N\mid\Lambda]\big]=E[\Lambda]=1$.
- Variance: $\mathrm{Var}(N)=E\big[\mathrm{Var}(N\mid\Lambda)\big]+\mathrm{Var}\big(E[N\mid\Lambda]\big)=E[\Lambda]+\mathrm{Var}(\Lambda)=1+1=2$.

A mixed Poisson has variance larger than its mean, which is called **overdispersion**. A plain Poisson has variance equal to its mean, so when count data show variance well above the mean, a random rate is a natural explanation. Insurance claims and default counts behave like this.

```quiz
type: numeric
q: $\Lambda\sim\mathrm{Exp}(1)$ and, given $\Lambda$, $N\sim\mathrm{Poisson}(\Lambda)$. Find $E[N]$.
ans: 1
tol: 0.0001
exp: $E[N\mid\Lambda]=\Lambda$, so $E[N]=E[\Lambda]=1/1=1$.
diff: 2
tag: tower
```

```quiz
type: numeric
q: $\Lambda\sim\mathrm{Exp}(1)$ and, given $\Lambda$, $N\sim\mathrm{Poisson}(\Lambda)$. Find $\mathrm{Var}(N)$.
ans: 2
tol: 0.0001
exp: $E[\mathrm{Var}(N\mid\Lambda)]=E[\Lambda]=1$ and $\mathrm{Var}(E[N\mid\Lambda])=\mathrm{Var}(\Lambda)=1$, total 2.
diff: 3
tag: total-variance
```

```quiz
type: numeric
q: A shop receives $N$ customers with $E[N]=20$. Each customer spends an amount with mean 15, independently of the others and of $N$. Find the expected total spent.
ans: 300
tol: 0.01
exp: $E[S]=E[N]\,\mu=20\cdot15=300$ (Wald's identity).
diff: 1
tag: random-sum
```

```quiz
type: mcq
q: In the law of total variance, which is the correct decomposition?
opt: $\mathrm{Var}(X)=\mathrm{Var}(E[X\mid Y])-E[\mathrm{Var}(X\mid Y)]$
opt*: $\mathrm{Var}(X)=E[\mathrm{Var}(X\mid Y)]+\mathrm{Var}(E[X\mid Y])$
opt: $\mathrm{Var}(X)=E[\mathrm{Var}(X\mid Y)]\cdot\mathrm{Var}(E[X\mid Y])$
opt: $\mathrm{Var}(X)=\mathrm{Var}(E[X\mid Y])$
exp: Within-group variance plus between-group variance of the conditional means.
diff: 2
tag: total-variance
```

```quiz
type: explain
q: Use conditioning on the first trial to show that a $\mathrm{Geometric}(p)$ random variable (the number of trials up to and including the first success) has mean $1/p$.
model: Let $X$ be the number of trials to the first success. With probability $p$ the first trial succeeds and $X=1$. Otherwise (probability $1-p$) one trial is wasted and the process restarts, so $X=1+X'$ with $X'$ distributed like $X$. Hence $E[X] = p\cdot 1 + (1-p)(1+E[X])$. Solving gives $p\,E[X]=1$, so $E[X] = 1/p$.
rubric: Conditions on success or failure of the first trial
rubric: Uses the restart (memoryless) argument to write the recursion
rubric: Solves the equation to get $1/p$
diff: 2
tag: tower
```

## Practice

```quiz
type: numeric
q: Roll a fair die to get $Y$, then flip $Y$ fair coins. Let $X$ be the number of heads. Find $E[X]$.
ans: 1.75
tol: 0.001
exp: $E[X\mid Y]=Y/2$, so $E[X]=E[Y]/2=3.5/2=1.75$.
diff: 1
tag: tower
```

```quiz
type: numeric
q: A population is split into two equally likely groups. Group A has mean 160 and variance 25; group B has mean 180 and variance 25. Find the variance of a randomly chosen individual's value.
ans: 125
tol: 0.01
exp: Within-group term $E[\mathrm{Var}(X\mid Y)]=25$. The group mean is 160 or 180 with probability $\tfrac12$ each, so its variance is $10^2=100$. Total $25+100=125$.
diff: 2
tag: total-variance
```

```quiz
type: numeric
q: $N\sim\mathrm{Poisson}(10)$ claims arrive, and the claim sizes $X_i$ are i.i.d. with mean 2 and variance 1, independent of $N$. Find $\mathrm{Var}(X_1+\dots+X_N)$.
ans: 50
tol: 0.01
exp: $\mathrm{Var}(S)=\sigma^2E[N]+\mu^2\mathrm{Var}(N)=1\cdot10+4\cdot10=50$.
diff: 3
tag: random-sum
```

```quiz
type: numeric
q: You toss a fair coin repeatedly. What is the expected number of tosses until you first see two heads in a row?
ans: 6
tol: 0.001
exp: With $e$ the answer, condition on the first tosses: $e=\tfrac12(1+e)+\tfrac14(2+e)+\tfrac14\cdot2$. This gives $\tfrac14e=\tfrac32$, so $e=6$.
diff: 3
tag: first-step
```

```quiz
type: tf
q: If $X$ and $Y$ are independent, then $E[X\mid Y]=E[X]$, a constant.
ans: true
exp: Independence means the conditional distribution of $X$ given $Y=y$ is the same for every $y$, so the conditional mean does not depend on $y$.
diff: 1
tag: tower
```

```quiz
type: mcq
q: Which statement about $E[X\mid Y]$ is correct?
opt: It is always a number
opt*: It is a random variable that is a function of $Y$
opt: It is a random variable that is a function of $X$
opt: It equals $E[Y\mid X]$
exp: For each value $y$, $E[X\mid Y=y]$ is a number $m(y)$. Plugging in the random $Y$ gives the random variable $m(Y)$.
diff: 1
tag: tower
```

```cards
front: Law of total expectation
back: $E[X]=E\big[E[X\mid Y]\big]$: the overall mean is the probability-weighted average of the conditional means.
front: Law of total variance
back: $\mathrm{Var}(X)=E[\mathrm{Var}(X\mid Y)]+\mathrm{Var}(E[X\mid Y])$: within-group plus between-group variance.
front: Random sum $S=X_1+\dots+X_N$
back: $E[S]=\mu\,E[N]$; $\mathrm{Var}(S)=\sigma^2E[N]+\mu^2\mathrm{Var}(N)$, where $\mu,\sigma^2$ are the mean and variance of each $X_i$.
front: Mixed Poisson with random rate $\Lambda$
back: $E[N]=E[\Lambda]$; $\mathrm{Var}(N)=E[\Lambda]+\mathrm{Var}(\Lambda)$, so the variance exceeds the mean.
front: $E[X\mid Y]$ versus $E[X\mid Y=y]$
back: $E[X\mid Y=y]=m(y)$ is a number for each $y$; $E[X\mid Y]=m(Y)$ is a random variable, a function of $Y$.
front: First-step analysis
back: Condition on the first step; when the process restarts, the unknown mean appears on both sides. Solve the equation.
front: Conditional expectation as best predictor
back: $E[X\mid Y]$ minimises $E[(X-h(Y))^2]$ over all functions $h$.
```
