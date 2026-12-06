---
id: prob-06
subject: probability
order: 6
title: "Conditional expectation and the law of total expectation"
minutes: 40
summary: "Conditional expectation as a number and as a random variable, the tower property, first-step analysis, the law of total variance, random sums (Wald's identity) and mixed Poisson distributions."
---

## 6.1 Motivation

Many expectations are difficult to compute directly but simple once the value of some auxiliary random variable is known. Three examples:
- The number of heads in a number of coin tosses that is itself determined by a die roll.
- The total spending of a random number of customers.
- A Poisson count whose rate parameter is itself random.

Conditional expectation formalises averaging with partial information. The tower property recombines the conditional averages into an unconditional one.

## 6.2 Conditional expectation

**Definition 6.1 (conditional expectation given an event).** For a value $y$ with $p_Y(y)>0$, the *conditional expectation of $X$ given $Y=y$* is the mean of the conditional distribution:

$$
E[X\mid Y=y]=\sum_x x\,p_{X\mid Y}(x\mid y).
$$

In the continuous case it is $\int x\,f_{X\mid Y}(x\mid y)\,dx$. It is a real number.

**Definition 6.2 (conditional expectation given a random variable).** Let $m(y)=E[X\mid Y=y]$. The *conditional expectation of $X$ given $Y$* is the random variable

$$
E[X\mid Y]=m(Y).
$$

It is random because $Y$ is random, and it is a function of $Y$ alone.

**Example 6.3.** A fair die is rolled, giving $Y\in\{1,\dots,6\}$. Then $Y$ fair coins are tossed, and $X$ is the number of heads.
- Given $Y=y$, $X\sim\mathrm{Binomial}(y,\tfrac12)$, so $m(y)=y/2$.
- Therefore $E[X\mid Y]=Y/2$, a random variable taking the values $0.5,1,\dots,3$, each with probability $\tfrac16$.

**Proposition 6.4 (properties).**
1. *Linearity:* $E[aX+bZ\mid Y]=a\,E[X\mid Y]+b\,E[Z\mid Y]$.
2. *Taking out what is known:* $E[g(Y)\,X\mid Y]=g(Y)\,E[X\mid Y]$.
3. *Independence:* if $X$ and $Y$ are independent, then $E[X\mid Y]=E[X]$.
4. *Optimal prediction:* among all functions $h$, the mean squared error $E\big[(X-h(Y))^2\big]$ is minimised by $h(Y)=E[X\mid Y]$.

Property 4 explains why regression methods estimate conditional means.

## 6.3 The tower property

**Theorem 6.5 (law of total expectation).**

$$
E[X]=E\big[E[X\mid Y]\big].
$$

In the discrete case this reads $E[X]=\sum_y E[X\mid Y=y]\,P(Y=y)$. The overall mean is the average of the conditional means, weighted by the probabilities of the conditioning values. The analogy is computing a school's mean mark from the class means, weighted by class sizes.

*Proof (discrete case).*

$$
\sum_y E[X\mid Y=y]\,p_Y(y)=\sum_y\sum_x x\,\frac{p_{X,Y}(x,y)}{p_Y(y)}\,p_Y(y)=\sum_x x\sum_y p_{X,Y}(x,y)=\sum_x x\,p_X(x)=E[X].\qquad\square
$$

**Method.**
1. Choose a conditioning variable $Y$ whose value makes the problem simple.
2. Compute $E[X\mid Y=y]$ as a function of $y$.
3. Average this function over the distribution of $Y$.

**Example 6.6.** In Example 6.3, $E[X]=E[Y/2]=3.5/2=1.75$.

**Example 6.7.** A fair coin is tossed. On heads one die is rolled; on tails two dice are rolled and summed. Conditioning on the coin gives

$$
E[X]=\tfrac12(3.5)+\tfrac12(7)=5.25.
$$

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

## 6.4 First-step analysis

When a process returns to its initial state after certain outcomes, conditioning on the first step produces an equation in which the unknown expectation appears on both sides.

**Proposition 6.8.** If $X\sim\mathrm{Geometric}(p)$, the number of trials up to and including the first success, then $E[X]=1/p$.

*Proof.* Condition on the first trial.
- With probability $p$ it succeeds, and $X=1$.
- With probability $1-p$ it fails. One trial has been used, and the remaining number of trials has the same distribution as $X$.

Hence

$$
E[X]=p\cdot 1+(1-p)\big(1+E[X]\big),
$$

which gives $p\,E[X]=1$. $\square$

**Example 6.9 (two consecutive heads).** Let $e$ be the expected number of fair-coin tosses until the first occurrence of $HH$. Condition on the first one or two tosses:
- $T$: one toss used, and the process restarts.
- $HT$: two tosses used, and the process restarts.
- $HH$: the process stops after two tosses.

Therefore

$$
e=\tfrac12(1+e)+\tfrac14(2+e)+\tfrac14\cdot 2,
$$

so $\tfrac14e=\tfrac32$ and $e=6$.

## 6.5 The law of total variance

The *conditional variance* $\mathrm{Var}(X\mid Y=y)$ is the variance of the conditional distribution of $X$ given $Y=y$. As in Definition 6.2, $\mathrm{Var}(X\mid Y)$ denotes the corresponding random variable.

**Theorem 6.10 (law of total variance).**

$$
\mathrm{Var}(X)=\underbrace{E\big[\mathrm{Var}(X\mid Y)\big]}_{\text{within groups}}+\underbrace{\mathrm{Var}\big(E[X\mid Y]\big)}_{\text{between groups}}.
$$

**Interpretation.** Partition the population according to the value of $Y$. The total variability of $X$ is the average variability within each group plus the variability of the group means. This is the decomposition underlying analysis of variance (ANOVA). In particular, $E[\mathrm{Var}(X\mid Y)]\le\mathrm{Var}(X)$: conditioning reduces variance on average.

**Example 6.11.** Two equally likely groups have means $160$ and $180$ and common within-group variance $25$.
- The within-group term is $25$.
- The group mean takes the values $160$ and $180$ with probability $\tfrac12$ each, so its variance is $10^2=100$.

Hence $\mathrm{Var}(X)=25+100=125$.

## 6.6 Random sums

Let $S=X_1+\dots+X_N$, where:
- $X_1,X_2,\dots$ are i.i.d. with mean $\mu$ and variance $\sigma^2$;
- $N$ is a non-negative integer-valued random variable, independent of the $X_i$.

**Theorem 6.12 (Wald's identity and the random-sum variance).**

$$
E[S]=\mu\,E[N],\qquad \mathrm{Var}(S)=\sigma^2\,E[N]+\mu^2\,\mathrm{Var}(N).
$$

*Proof.* Given $N=n$, $S$ is a sum of $n$ i.i.d. terms, so

$$
E[S\mid N]=N\mu,\qquad\mathrm{Var}(S\mid N)=N\sigma^2.
$$

- The tower property gives $E[S]=\mu\,E[N]$.
- The law of total variance gives $\mathrm{Var}(S)=E[N\sigma^2]+\mathrm{Var}(N\mu)$. $\square$

The first variance term is due to variability in the summands; the second is due to variability in their number.

## 6.7 Mixed Poisson distributions

Let $\Lambda$ be a random rate and, conditionally on $\Lambda=\lambda$, let $N\sim\mathrm{Poisson}(\lambda)$. Then $E[N\mid\Lambda]=\Lambda$ and $\mathrm{Var}(N\mid\Lambda)=\Lambda$.

**Proposition 6.13.**

$$
E[N]=E[\Lambda],\qquad \mathrm{Var}(N)=E[\Lambda]+\mathrm{Var}(\Lambda).
$$

*Proof.* Apply Theorems 6.5 and 6.10. $\square$

**Example 6.14.** If $\Lambda\sim\mathrm{Exp}(1)$, then $E[\Lambda]=\mathrm{Var}(\Lambda)=1$, so $E[N]=1$ and $\mathrm{Var}(N)=2$.

**Remark.** A mixed Poisson variable has variance exceeding its mean. This is called *overdispersion*. A plain Poisson has equal mean and variance. Count data with variance well above the mean, such as insurance claims or default counts, are therefore often modelled with a random rate.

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

## Exercises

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
