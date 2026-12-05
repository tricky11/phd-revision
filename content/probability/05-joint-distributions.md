---
id: prob-05
subject: probability
order: 5
title: "Joint distributions, conditional distributions, independence, covariance"
minutes: 30
summary: "Joint, marginal and conditional distributions; independence of random variables; uncorrelated is not independent."
---

## Joint, marginal, conditional

The **joint PMF** $p_{X,Y}(x,y)=P(X=x,Y=y)$ (or joint PDF $f_{X,Y}$ with double integrals for probabilities). **Marginals** come from summing or integrating out the other variable: $p_X(x)=\sum_y p_{X,Y}(x,y)$. The **conditional** distribution is $p_{X\mid Y}(x\mid y)=p_{X,Y}(x,y)/p_Y(y)$.

$X$ and $Y$ are **independent** iff $p_{X,Y}(x,y)=p_X(x)p_Y(y)$ for all $(x,y)$ (for densities, the joint density factorises into a function of $x$ times a function of $y$ and the support is a product set). Equivalent: $p_{X\mid Y}(x\mid y)=p_X(x)$.

Example: $p(0,0)=0.3,\ p(0,1)=0.2,\ p(1,0)=0.1,\ p(1,1)=0.4$.

```quiz
type: numeric
q: $(X,Y)$ has joint PMF $p(0,0)=0.3$, $p(0,1)=0.2$, $p(1,0)=0.1$, $p(1,1)=0.4$ (all other pairs have probability 0). Find $P(X=1)$.
ans: 0.5
tol: 0.001
exp: $0.1 + 0.4 = 0.5$.
diff: 1
tag: marginal
```

```quiz
type: numeric
q: $(X,Y)$ has joint PMF $p(0,0)=0.3$, $p(0,1)=0.2$, $p(1,0)=0.1$, $p(1,1)=0.4$ (all other pairs have probability 0). Find $P(Y=1\mid X=1)$.
ans: 0.8
tol: 0.001
exp: $p(1,1)/P(X=1) = 0.4/0.5 = 0.8$.
diff: 1
tag: conditional
```

```quiz
type: tf
q: $(X,Y)$ has joint PMF $p(0,0)=0.3$, $p(0,1)=0.2$, $p(1,0)=0.1$, $p(1,1)=0.4$ (all other pairs have probability 0). True or false: $X$ and $Y$ are independent.
ans: false
exp: $P(Y=1)=0.6$ but $P(Y=1\mid X=1)=0.8$, so conditioning on $X$ changes the distribution of $Y$.
diff: 2
tag: independence
```

## Covariance, correlation, and the big warning

$\mathrm{Cov}(X,Y)=E[XY]-E[X]E[Y]$ and $\rho=\mathrm{Cov}/(\sigma_X\sigma_Y)\in[-1,1]$. Independent $\Rightarrow$ uncorrelated. **The converse is false.** Take $X\sim N(0,1)$ and $Y=X^2$: $\mathrm{Cov}(X,Y)=E[X^3]-0=0$ but $Y$ is a function of $X$. Correlation only measures linear dependence.

For the PMF above, $E[XY]=P(X=1,Y=1)=0.4$, so $\mathrm{Cov}=0.4-0.5\cdot0.6=0.1$.

```quiz
type: numeric
q: $(X,Y)$ has joint PMF $p(0,0)=0.3$, $p(0,1)=0.2$, $p(1,0)=0.1$, $p(1,1)=0.4$ (all other pairs have probability 0). Compute $\mathrm{Cov}(X,Y)$.
ans: 0.1
tol: 0.001
exp: $E[XY]=0.4$, $E[X]=0.5$, $E[Y]=0.6$, so $\mathrm{Cov}(X,Y)=0.4-0.3=0.1$.
diff: 2
tag: covariance
```

```quiz
type: mcq
q: Which is an example of uncorrelated but dependent variables?
opt: $X\sim N(0,1)$ and $Y=2X$
opt*: $X\sim N(0,1)$ and $Y=X^2$
opt: $X$ and $Y$ two independent fair coins
opt: $X\sim N(0,1)$ and $Y=-X$
exp: $\mathrm{Cov}(X, X^2) = E[X^3] = 0$ by symmetry, yet $Y$ is completely determined by $X$. The other pairs are either perfectly correlated or truly independent.
diff: 2
tag: covariance
```

```quiz
type: explain
q: Distinguish "uncorrelated" from "independent". Give an example that separates them, and say what extra condition makes them equivalent.
model: Independent means the joint distribution factorises, which implies $\mathrm{Cov} = 0$ whenever the moments exist. Uncorrelated only means $\mathrm{Cov} = 0$, a statement about linear dependence. Example: $X\sim N(0,1)$, $Y=X^2$ has $\mathrm{Cov}(X,Y)=E[X^3]=0$ but $Y$ is determined by $X$. For variables that are jointly Gaussian, uncorrelated does imply independent.
rubric: Independence implies uncorrelated, not conversely
rubric: Gives a valid counterexample such as $Y = X^2$ and verifies $\mathrm{Cov} = 0$
rubric: States that jointly Gaussian (not merely marginally Gaussian) is the condition for equivalence
diff: 3
tag: independence
```

```quiz
type: mcq
q: $\mathrm{Var}(X+Y)$ equals
opt: $\mathrm{Var}(X)+\mathrm{Var}(Y)$ always
opt*: $\mathrm{Var}(X)+\mathrm{Var}(Y)+2\,\mathrm{Cov}(X,Y)$
opt: $\mathrm{Var}(X)\mathrm{Var}(Y)$
opt: $\mathrm{Var}(X)-\mathrm{Var}(Y)$
exp: Expand $E\big[(X+Y-E[X]-E[Y])^2\big]$. The cross term is twice the covariance.
diff: 1
tag: variance
```

```cards
front: Marginal and conditional from a joint PMF
back: $p_X(x)=\sum_y p(x,y)$; $p(x\mid y)=p(x,y)/p_Y(y)$.
front: Independence of random variables
back: Joint PMF/PDF factorises: $p(x,y)=p_X(x)\,p_Y(y)$ for all $x,y$.
front: Covariance and correlation
back: $\mathrm{Cov}(X,Y)=E[XY]-E[X]E[Y]$; $\rho=\mathrm{Cov}(X,Y)/(\sigma_X\sigma_Y)\in[-1,1]$.
front: Uncorrelated but dependent example
back: $X\sim N(0,1)$, $Y=X^2$: $\mathrm{Cov}(X,Y)=E[X^3]=0$ but $Y$ is a function of $X$.
```
