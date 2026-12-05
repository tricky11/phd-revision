---
id: prob-06
subject: probability
order: 6
title: "Conditional expectation and the law of total expectation"
minutes: 25
summary: "E[X|Y], the tower property, total variance, and random sums. This is the tool for questions like 'N is Poisson with a random rate'."
---

## Conditional expectation and the tower property

$E[X\mid Y=y]=\sum_x x\,p_{X\mid Y}(x\mid y)$. Written $E[X\mid Y]$ it is a **random variable**, a function of $Y$. The **law of total expectation** (tower property) is
$$E[X]=E\big[E[X\mid Y]\big].$$
It lets you split a hard average into an easy conditional average followed by an average over the conditioning variable.

Example: flip a fair coin; on heads roll one die, on tails roll two dice and add. $E[X]=\tfrac12(3.5)+\tfrac12(7)=5.25$.

Conditioning also solves recursions: for $X\sim$ Geometric($p$), condition on the first trial: $E[X]=p\cdot1+(1-p)(1+E[X])$, so $E[X]=1/p$.

```quiz
type: numeric
q: Flip a fair coin. Heads: roll one fair die. Tails: roll two fair dice and add them. Find $E[\text{result}]$.
ans: 5.25
tol: 0.001
exp: $0.5 \cdot 3.5 + 0.5 \cdot 7 = 5.25$.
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

## Total variance and random sums

**Law of total variance**: $\mathrm{Var}(X)=E[\mathrm{Var}(X\mid Y)]+\mathrm{Var}(E[X\mid Y])$ (expected conditional variance plus variance of the conditional mean).

**Random sum**: if $S=\sum_{i=1}^N X_i$ with $X_i$ i.i.d. and independent of $N$, then $E[S]=E[N]E[X]$ and $\mathrm{Var}(S)=E[N]\mathrm{Var}(X)+\mathrm{Var}(N)(E[X])^2$.

**Mixture example (a question you met)**: let $\Lambda\sim$ Exp(1) and, given $\Lambda$, $N\sim$ Poisson($\Lambda$). Then $E[N]=E[E[N\mid\Lambda]]=E[\Lambda]=1$. For the variance: $E[\mathrm{Var}(N\mid\Lambda)]=E[\Lambda]=1$ and $\mathrm{Var}(E[N\mid\Lambda])=\mathrm{Var}(\Lambda)=1$, so $\mathrm{Var}(N)=2$. A mixed Poisson has variance larger than its mean (overdispersion).

```quiz
type: numeric
q: $\Lambda\sim\text{Exp}(1)$ and, given $\Lambda$, $N\sim\text{Poisson}(\Lambda)$. Find $E[N]$.
ans: 1
tol: 0.0001
exp: $E[N\mid\Lambda]=\Lambda$, so $E[N]=E[\Lambda]=1/1=1$.
diff: 2
tag: tower
```

```quiz
type: numeric
q: $\Lambda\sim\text{Exp}(1)$ and, given $\Lambda$, $N\sim\text{Poisson}(\Lambda)$. Find $\mathrm{Var}(N)$.
ans: 2
tol: 0.0001
exp: $E[\mathrm{Var}(N\mid\Lambda)]=E[\Lambda]=1$ and $\mathrm{Var}(E[N\mid\Lambda])=\mathrm{Var}(\Lambda)=1$, total 2.
diff: 3
tag: total-variance
```

```quiz
type: numeric
q: A shop receives $N$ customers with $E[N]=20$, each spending an independent amount with mean 15. Find the expected total.
ans: 300
tol: 0.01
exp: $E[S]=E[N]E[X]=20\cdot15=300$ (Wald's identity).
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
q: Use conditioning on the first trial to show that a Geometric($p$) random variable has mean $1/p$.
model: Let $X$ be the number of trials to the first success. With probability $p$ the first trial succeeds and $X=1$. Otherwise (probability $1-p$) one trial is wasted and the process restarts, so $X=1+X'$ with $X'$ distributed like $X$. Hence $E[X] = p\cdot 1 + (1-p)(1+E[X])$. Solving gives $p\,E[X]=1$, so $E[X] = 1/p$.
rubric: Conditions on success or failure of the first trial
rubric: Uses the restart (memoryless) argument to write the recursion
rubric: Solves the equation to get $1/p$
diff: 2
tag: tower
```

```cards
front: Law of total expectation
back: $E[X]=E\big[E[X\mid Y]\big]$.
front: Law of total variance
back: $\mathrm{Var}(X)=E[\mathrm{Var}(X\mid Y)]+\mathrm{Var}(E[X\mid Y])$.
front: Random sum $S=X_1+\dots+X_N$
back: $E[S]=E[N]E[X]$; $\mathrm{Var}(S)=E[N]\mathrm{Var}(X)+\mathrm{Var}(N)(E[X])^2$.
front: Mixed Poisson with random rate Lambda
back: $E[N]=E[\Lambda]$; $\mathrm{Var}(N)=E[\Lambda]+\mathrm{Var}(\Lambda)$, so the variance exceeds the mean.
```
