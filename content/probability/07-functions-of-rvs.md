---
id: prob-07
subject: probability
order: 7
title: "Functions of one or two random variables"
minutes: 45
summary: "Given the distribution of X, find the distribution of Y = g(X): the CDF method, the change-of-variables formula and what it means, inverse-transform sampling, sums (convolution), max and min, and the Jacobian for two variables."
---

## What problem are we solving?

You know the distribution of a random variable $X$: its density $f_X$ or its CDF $F_X$. You then build a new random variable from it with an ordinary function $g$, for example

$$
Y=X^2,\qquad Y=e^X,\qquad Y=-\ln X,\qquad Y=aX+b.
$$

The question of this lesson is: **what is the distribution of $Y$?** That means finding $F_Y(y)=P(Y\le y)$ or the density $f_Y(y)$.

This comes up constantly:

- Log-returns are often modelled as normal. The price is then $e^{\text{normal}}$, and we want its distribution (the lognormal).
- A computer only gives you $\mathrm{Uniform}(0,1)$ random numbers. To simulate any other distribution you transform them.
- Squaring a standard normal gives the chi-square distribution that appears in every test statistic.
- Adding waiting times, taking the first or last of several failure times, or changing coordinates are all functions of random variables.

**Notation.**
- Capital letters ($X$, $Y$) are random variables. Lower-case letters ($x$, $y$) are ordinary numbers, the values they can take.
- $F_Y(y)=P(Y\le y)$ is an ordinary function of the number $y$.
- $f_Y=F_Y'$ is the density.
- $g$ is the function we apply, and $h=g^{-1}$ is its inverse when it has one.

**First check whether you need the distribution at all.** If you only want the mean, use the *law of the unconscious statistician* (LOTUS):

$$
E[g(X)]=\int_{-\infty}^{\infty}g(x)\,f_X(x)\,dx.
$$

This does not need $f_Y$. The methods below are for when you need the whole distribution of $Y$, for probabilities, quantiles or simulation.

## Method 1: the CDF method (always works)

**Idea.** Densities do not transform in an obvious way, but probabilities of events do. The event $\{Y\le y\}$ is exactly the event $\{g(X)\le y\}$, which is a statement about $X$, and we know how to compute probabilities about $X$.

**Recipe.**
1. Fix a number $y$ and write $F_Y(y)=P(Y\le y)=P\big(g(X)\le y\big)$.
2. Solve the inequality $g(x)\le y$ for $x$. This gives a set of $x$-values, for example an interval.
3. Compute the probability that $X$ lands in that set, using $F_X$ or by integrating $f_X$.
4. Differentiate: $f_Y(y)=\dfrac{d}{dy}F_Y(y)$. Also state for which $y$ the answer holds (the range of $Y$).

**Example 1 (one-to-one).** $X\sim\mathrm{Uniform}(0,1)$ and $Y=X^2$. Then $Y$ also lies in $(0,1)$. For $0<y<1$,

$$
F_Y(y)=P(X^2\le y)=P\big(X\le\sqrt y\big)=\sqrt y,
$$

because $X\ge 0$ and $P(X\le t)=t$ for a uniform variable. Differentiating,

$$
f_Y(y)=\frac{1}{2\sqrt y},\qquad 0<y<1.
$$

Sanity checks: $\int_0^1\frac{1}{2\sqrt y}\,dy=1$. The density is large near 0 because squaring a number below 1 makes it smaller, so values of $Y$ pile up near 0.

**Example 2 (not one-to-one).** $X\sim N(0,1)$ and $Y=X^2$. Write $\Phi$ for the standard normal CDF and $\phi(x)=\frac{1}{\sqrt{2\pi}}e^{-x^2/2}$ for its density. For $y>0$ the inequality $x^2\le y$ means $-\sqrt y\le x\le\sqrt y$, so

$$
F_Y(y)=P\big(-\sqrt y\le X\le\sqrt y\big)=\Phi(\sqrt y)-\Phi(-\sqrt y).
$$

Differentiate with the chain rule, using $\frac{d}{dy}\sqrt y=\frac{1}{2\sqrt y}$:

$$
f_Y(y)=\phi(\sqrt y)\cdot\frac{1}{2\sqrt y}+\phi(-\sqrt y)\cdot\frac{1}{2\sqrt y}=\frac{1}{\sqrt{2\pi y}}\,e^{-y/2},\qquad y>0.
$$

This is the **chi-square distribution with one degree of freedom**, written $\chi^2_1$. Two values of $x$, namely $+\sqrt y$ and $-\sqrt y$, map to the same $y$, and each one contributes a term. Forgetting one of them is the classic mistake.

```quiz
type: mcq
q: To find the density of $Y=X^2$ when $X\sim N(0,1)$, the safest method is
opt: Apply $f_Y(y)=f_X(\sqrt y)\left|\frac{d\sqrt y}{dy}\right|$ and stop
opt*: Compute $P(X^2\le y)=P(-\sqrt y\le X\le \sqrt y)$ and differentiate
opt: Square the density of $X$
opt: Use $f_Y(y)=f_X(y)^2$
exp: The map $x\mapsto x^2$ is not one-to-one, so both roots $\pm\sqrt y$ contribute. The CDF method handles that automatically; the first option misses the $-\sqrt y$ branch and gives half the correct density.
diff: 2
tag: transform
```

## Method 2: the change-of-variables formula (monotone $g$)

When $g$ is **strictly increasing or strictly decreasing** on the range of $X$, every $y$ comes from exactly one $x$. We can then run the CDF method once in general and get a formula.

Let $h=g^{-1}$, so that $Y=g(X)$ is the same as $X=h(Y)$.

- **$g$ increasing.** $F_Y(y)=P(g(X)\le y)=P\big(X\le h(y)\big)=F_X\big(h(y)\big)$. Differentiating gives $f_Y(y)=f_X\big(h(y)\big)\,h'(y)$.
- **$g$ decreasing.** The inequality flips: $F_Y(y)=P\big(X\ge h(y)\big)=1-F_X\big(h(y)\big)$. Differentiating gives $f_Y(y)=-f_X\big(h(y)\big)\,h'(y)$, which is positive because $h'(y)<0$.

Both cases are captured by

$$
\boxed{\,f_Y(y)=f_X\big(h(y)\big)\,\big|h'(y)\big|,\qquad h=g^{-1}.\,}
$$

**What the formula means.** Probability is conserved, only moved around. A short interval of length $dy$ around $y$ comes from a short interval of length $dx$ around $x=h(y)$, with $dx=\lvert h'(y)\rvert\,dy$. Both intervals hold the same probability:

$$
f_Y(y)\,dy=f_X(x)\,dx\quad\Longrightarrow\quad f_Y(y)=f_X(x)\,\frac{dx}{dy}=f_X\big(h(y)\big)\,\lvert h'(y)\rvert.
$$

So the density of $Y$ is the density of $X$ at the matching point, times a **stretch factor**.
- If $g$ stretches intervals ($\lvert g'\rvert>1$), the same probability is spread over a longer stretch of the $y$-axis, so the density goes down.
- If $g$ squeezes intervals, the density goes up.

Since $h'(y)=1/g'(x)$, the factor $\lvert h'(y)\rvert$ is exactly one over the local stretching of $g$. The absolute value is there because a density cannot be negative, and the direction of the map does not matter.

**Recipe.**
1. Check that $g$ is strictly monotone on the support of $X$.
2. Solve $y=g(x)$ for $x$, which gives $x=h(y)$.
3. Compute $\lvert h'(y)\rvert$.
4. Substitute into $f_Y(y)=f_X\big(h(y)\big)\lvert h'(y)\rvert$, and state the range of $y$: the image of the support of $X$ under $g$.

**Example: linear maps.** $Y=aX+b$ with $a\neq0$. Then $h(y)=\frac{y-b}{a}$ and $h'(y)=\frac1a$, so

$$
f_Y(y)=\frac{1}{\lvert a\rvert}\,f_X\!\Big(\frac{y-b}{a}\Big).
$$

With $X\sim N(\mu,\sigma^2)$ this gives $Y\sim N(a\mu+b,\ a^2\sigma^2)$: linear maps keep normals normal.

**Example: the lognormal.** $X\sim N(\mu,\sigma^2)$ and $Y=e^X$. Then $h(y)=\ln y$, $h'(y)=1/y$, and for $y>0$

$$
f_Y(y)=\frac{1}{y\,\sigma\sqrt{2\pi}}\exp\!\Big(-\frac{(\ln y-\mu)^2}{2\sigma^2}\Big).
$$

This is the lognormal distribution, the standard model for a price whose log-return is normal. The extra factor $1/y$ is the stretch factor: the exponential stretches large values a lot.

**Many-to-one maps.** If several points $x_1,\dots,x_k$ map to the same $y$ and $g$ is smooth with $g'(x_i)\neq0$, add one term per point:

$$
f_Y(y)=\sum_{i=1}^{k}\frac{f_X(x_i)}{\lvert g'(x_i)\rvert}.
$$

For $Y=X^2$ the points are $x=\pm\sqrt y$ and $\lvert g'(x)\rvert=2\sqrt y$, which reproduces Example 2.

| Situation | What to use |
| --- | --- |
| Any $g$ | CDF method |
| $g$ strictly monotone | $f_Y(y)=f_X(h(y))\,\lvert h'(y)\rvert$ |
| $g$ many-to-one and smooth | Sum the formula over all $x$ with $g(x)=y$ |
| Only $E[g(X)]$ needed | LOTUS, no new distribution needed |

```quiz
type: numeric
q: $X\sim N(0,1)$ and $Y=2X+3$. What is $\mathrm{Var}(Y)$?
ans: 4
tol: 0.0001
exp: $\mathrm{Var}(aX+b)=a^2\,\mathrm{Var}(X)$, so $\mathrm{Var}(2X+3)=4\,\mathrm{Var}(X)=4$. In fact $Y\sim N(3,4)$ by the linear-map formula.
diff: 1
tag: transform
```

## An application: inverse-transform sampling

**Problem.** A computer gives you $U\sim\mathrm{Uniform}(0,1)$. You want a random variable with a given CDF $F$.

**Answer.** Use $X=F^{-1}(U)$.

**Why it works.** This is the CDF method again. Take $F$ continuous and strictly increasing, and recall that $P(U\le u)=u$ for $0\le u\le 1$. Then

$$
P(X\le x)=P\big(F^{-1}(U)\le x\big)=P\big(U\le F(x)\big)=F(x).
$$

So $X$ has CDF $F$.

**Example: the exponential.** $F(x)=1-e^{-\lambda x}$ for $x\ge0$. Solve $u=1-e^{-\lambda x}$ for $x$ to get $x=-\ln(1-u)/\lambda$. Since $1-U$ is also $\mathrm{Uniform}(0,1)$, the simpler $X=-\ln(U)/\lambda$ also has the $\mathrm{Exp}(\lambda)$ distribution.

**The reverse direction.** If $X$ has a continuous CDF $F$, then $F(X)\sim\mathrm{Uniform}(0,1)$. This is the *probability integral transform*. It is why p-values are uniform under the null hypothesis, and it is the starting point for copulas in finance.

```quiz
type: mcq
q: If $U\sim\mathrm{Uniform}(0,1)$, which transformation produces an $\mathrm{Exp}(\lambda)$ random variable?
opt: $\lambda U$
opt: $e^{-\lambda U}$
opt*: $-\ln(U)/\lambda$
opt: $1/(\lambda U)$
exp: Invert the CDF $F(x)=1-e^{-\lambda x}$: $x=-\ln(1-u)/\lambda$. Since $1-U$ has the same distribution as $U$, $-\ln(U)/\lambda$ works too.
diff: 2
tag: inverse-transform
```

## Two variables, part 1: sums and convolution

**Problem.** $X$ and $Y$ are independent with densities $f_X$ and $f_Y$. What is the density of $Z=X+Y$?

**Derivation (CDF method plus conditioning).** Condition on the value of $X$. Given $X=x$, the event $Z\le z$ is $Y\le z-x$. Independence means that conditioning on $X$ does not change the distribution of $Y$, so

$$
F_Z(z)=P(X+Y\le z)=\int_{-\infty}^{\infty}P(Y\le z-x)\,f_X(x)\,dx=\int_{-\infty}^{\infty}F_Y(z-x)\,f_X(x)\,dx.
$$

Differentiate with respect to $z$:

$$
\boxed{\,f_{X+Y}(z)=\int_{-\infty}^{\infty}f_X(x)\,f_Y(z-x)\,dx\,}
$$

This integral is called the **convolution** of $f_X$ and $f_Y$.

**What it means.** To get a total of $z$, the variable $X$ takes some value $x$ and $Y$ has to supply the rest, $z-x$. The formula adds up the density of every way of splitting $z$ into two parts. The discrete version is the same idea with a sum:

$$
P(X+Y=k)=\sum_j P(X=j)\,P(Y=k-j),
$$

which is how you get the distribution of the total of two dice.

**Worked example: two uniforms.** Let $X,Y\sim\mathrm{Uniform}(0,1)$ be independent. The integrand is 1 exactly when $0\le x\le1$ and $0\le z-x\le1$, that is, when $\max(0,z-1)\le x\le\min(1,z)$. The density is the length of that range:

$$
f_Z(z)=\begin{cases} z, & 0\le z\le 1,\\ 2-z, & 1\le z\le 2,\\ 0, &\text{otherwise.}\end{cases}
$$

This is a triangle with its peak at 1: totals near 1 can be made in many ways, totals near 0 or 2 in very few. The hard part of every convolution is getting the limits of integration right. Draw the region where both densities are non-zero.

**Worked example: two exponentials.** Let $X,Y\sim\mathrm{Exp}(\lambda)$ be independent. Both densities vanish for negative arguments, so $x$ runs from 0 to $z$:

$$
f_Z(z)=\int_0^z\lambda e^{-\lambda x}\,\lambda e^{-\lambda(z-x)}\,dx=\lambda^2 z\,e^{-\lambda z},\qquad z\ge0.
$$

This is the $\mathrm{Gamma}(2,\lambda)$ distribution, the waiting time until the second event of a Poisson process.

**Shortcuts worth knowing.**
- Means always add.
- Variances add when the variables are uncorrelated.
- Independent normals sum to a normal, independent $\mathrm{Poisson}(\lambda_1)$ and $\mathrm{Poisson}(\lambda_2)$ sum to $\mathrm{Poisson}(\lambda_1+\lambda_2)$, and independent $\mathrm{Binomial}(n_1,p)$ and $\mathrm{Binomial}(n_2,p)$ sum to $\mathrm{Binomial}(n_1+n_2,p)$.

## Two variables, part 2: maximum and minimum

**Problem.** $X_1,\dots,X_n$ are i.i.d. with CDF $F$ and density $f$. Find the distribution of the largest value $M=\max_i X_i$ and of the smallest $L=\min_i X_i$. They are also written $X_{(n)}$ and $X_{(1)}$, the order statistics.

**The trick: rewrite the event as "all of them".**
- The maximum is at most $t$ exactly when **every** $X_i$ is at most $t$. By independence,

  $$
  P(M\le t)=P(X_1\le t,\dots,X_n\le t)=F(t)^n.
  $$

- The minimum exceeds $t$ exactly when **every** $X_i$ exceeds $t$:

  $$
  P(L>t)=\big(1-F(t)\big)^n,\qquad\text{so}\qquad F_L(t)=1-\big(1-F(t)\big)^n.
  $$

Differentiating gives the densities $f_M(t)=n\,F(t)^{n-1}f(t)$ and $f_L(t)=n\,\big(1-F(t)\big)^{n-1}f(t)$.

**Examples.**
- $n$ i.i.d. $\mathrm{Uniform}(0,1)$: $P(M\le t)=t^n$, so $f_M(t)=nt^{n-1}$ and $E[M]=\int_0^1 t\cdot nt^{n-1}\,dt=\frac{n}{n+1}$. With 3 variables the largest is $\tfrac34$ on average.
- $n$ i.i.d. $\mathrm{Exp}(\lambda)$: $P(L>t)=(e^{-\lambda t})^n=e^{-n\lambda t}$, so the minimum is $\mathrm{Exp}(n\lambda)$. The first of $n$ identical components fails $n$ times sooner on average.

```quiz
type: numeric
q: $X_1,X_2,X_3$ are i.i.d. $\mathrm{Uniform}(0,1)$. Find $P\big(\max(X_1,X_2,X_3)\le 0.5\big)$.
ans: 0.125
tol: 0.0005
exp: The maximum is at most 0.5 exactly when all three are, so $P=0.5^3=0.125$.
diff: 1
tag: order-stats
```

## Two variables, part 3: general transformations and the Jacobian

**Problem.** $(X,Y)$ has joint density $f_{X,Y}$. We define two new variables $U=g_1(X,Y)$ and $V=g_2(X,Y)$ and want their joint density $f_{U,V}$. This is the two-dimensional version of Method 2, and the idea is the same: probability is conserved, so the density changes by a stretch factor. In two dimensions the stretch factor measures how the map changes **areas**, and that is what a Jacobian determinant measures.

**Recipe.**
1. Check that the map $(x,y)\mapsto(u,v)$ is one-to-one on the region where $f_{X,Y}>0$.
2. Solve for the inverse map: write $x=x(u,v)$ and $y=y(u,v)$.
3. Compute the Jacobian determinant of the **inverse** map:

   $$
   J(u,v)=\det\begin{pmatrix}\dfrac{\partial x}{\partial u} & \dfrac{\partial x}{\partial v}\\[6pt] \dfrac{\partial y}{\partial u} & \dfrac{\partial y}{\partial v}\end{pmatrix}=\frac{\partial x}{\partial u}\frac{\partial y}{\partial v}-\frac{\partial x}{\partial v}\frac{\partial y}{\partial u}.
   $$

4. Substitute, and work out the region of $(u,v)$ values where the result is non-zero:

   $$
   f_{U,V}(u,v)=f_{X,Y}\big(x(u,v),\,y(u,v)\big)\,\lvert J(u,v)\rvert.
   $$

5. If you only need $U$, integrate out the other variable: $f_U(u)=\int f_{U,V}(u,v)\,dv$. A common trick is to invent a convenient companion variable, such as $V=X$, just so you can use the method.

**Why it works.** A tiny rectangle of area $du\,dv$ around $(u,v)$ comes from a tiny region around $(x,y)$ of area $\lvert J\rvert\,du\,dv$. Both hold the same probability, so $f_{U,V}\,du\,dv=f_{X,Y}\,\lvert J\rvert\,du\,dv$. If it is easier, compute the Jacobian of the forward map $\partial(u,v)/\partial(x,y)$ and take the reciprocal: $\lvert J\rvert=1/\big\lvert\det\partial(u,v)/\partial(x,y)\big\rvert$.

**Worked example: sum and difference.** Let $U=X+Y$ and $V=X-Y$. Adding and subtracting the two equations gives the inverse map

$$
x=\frac{u+v}{2},\qquad y=\frac{u-v}{2}.
$$

The partial derivatives are $\frac{\partial x}{\partial u}=\frac12$, $\frac{\partial x}{\partial v}=\frac12$, $\frac{\partial y}{\partial u}=\frac12$ and $\frac{\partial y}{\partial v}=-\frac12$, so

$$
J=\tfrac12\cdot\big(-\tfrac12\big)-\tfrac12\cdot\tfrac12=-\tfrac12,\qquad \lvert J\rvert=\tfrac12,
$$

$$
f_{U,V}(u,v)=\tfrac12\,f_{X,Y}\Big(\frac{u+v}{2},\,\frac{u-v}{2}\Big).
$$

Geometrically the map rotates the plane by $45^\circ$ and stretches lengths by $\sqrt2$, so areas double and the density halves. The forward Jacobian gives the same answer: $\det\begin{pmatrix}1&1\\1&-1\end{pmatrix}=-2$, and the reciprocal of $2$ is $\frac12$.

**Convolution is a special case.** Take $U=X+Y$ and the helper $V=X$. The inverse is $x=v$, $y=u-v$, and $\lvert J\rvert=1$, so $f_{U,V}(u,v)=f_X(v)\,f_Y(u-v)$ for independent $X$ and $Y$. Integrating out $v$ gives exactly the convolution formula.

```quiz
type: fill
q: For $(U,V)=(X+Y,\,X-Y)$ the Jacobian determinant of the inverse map has absolute value {{j}}, so $f_{U,V}(u,v)={{j}}\cdot f_{X,Y}\big(\tfrac{u+v}2,\tfrac{u-v}2\big)$.
blank: j | 1/2 | 0.5
exp: The inverse map is $x=(u+v)/2$, $y=(u-v)/2$. Its matrix of partial derivatives has entries $\tfrac12,\tfrac12,\tfrac12,-\tfrac12$, with determinant $-\tfrac12$.
diff: 3
tag: jacobian
```

```quiz
type: tf
q: If $X$ and $Y$ are independent and each has a density, the density of $X+Y$ is the product $f_X(z)f_Y(z)$.
ans: false
exp: It is the convolution $\int f_X(x)\,f_Y(z-x)\,dx$, which adds up every way of splitting $z$ into $x$ and $z-x$. The product $f_X(x)f_Y(y)$ is the joint density of the pair, not the density of the sum.
diff: 1
tag: convolution
```

```quiz
type: explain
q: Let $X,Y$ be independent $N(0,1)$. Use the Jacobian method to find the joint density of $U=X+Y$, $V=X-Y$ and conclude whether $U,V$ are independent.
model: The joint density of $(X,Y)$ is $\frac{1}{2\pi}\exp\!\big(-(x^2+y^2)/2\big)$. With $x=(u+v)/2$ and $y=(u-v)/2$ we get $x^2+y^2 = (u^2+v^2)/2$, and $\lvert J\rvert=\tfrac{1}{2}$. So $f_{U,V}(u,v)=\frac{1}{4\pi}\exp\!\big(-(u^2+v^2)/4\big)$. This factorises into a function of $u$ times a function of $v$, namely the product of two $N(0,2)$ densities. Hence $U$ and $V$ are independent, each $N(0,2)$.
rubric: Writes the inverse map and the Jacobian $\tfrac{1}{2}$
rubric: Simplifies $x^2+y^2$ to $(u^2+v^2)/2$
rubric: Concludes the density factorises, so $U$ and $V$ are independent $N(0,2)$
diff: 3
tag: jacobian
```

## Practice

```quiz
type: numeric
q: $X\sim\mathrm{Uniform}(0,1)$ and $Y=X^2$. Using the CDF method, find the density $f_Y(y)$ at $y=0.25$.
ans: 1
tol: 0.001
exp: $F_Y(y)=P(X\le\sqrt y)=\sqrt y$ for $0<y<1$, so $f_Y(y)=\frac{1}{2\sqrt y}$. At $y=0.25$ this is $\frac{1}{2\cdot0.5}=1$.
diff: 2
tag: transform
```

```quiz
type: mcq
q: $X\sim\mathrm{Exp}(1)$, with density $e^{-x}$ for $x\ge0$, and $Y=2X$. What is the density of $Y$ for $y\ge 0$?
opt: $2e^{-2y}$
opt*: $\tfrac12 e^{-y/2}$
opt: $e^{-y/2}$
opt: $2e^{-y/2}$
exp: $h(y)=y/2$ and $\lvert h'(y)\rvert=\tfrac12$, so $f_Y(y)=f_X(y/2)\cdot\tfrac12=\tfrac12e^{-y/2}$. Doubling stretches the axis, so the density is halved and spread out. $Y\sim\mathrm{Exp}(1/2)$, with mean 2.
diff: 2
tag: transform
```

```quiz
type: numeric
q: $X$ and $Y$ are independent $\mathrm{Uniform}(0,1)$. Find the density of $Z=X+Y$ at $z=1.5$.
ans: 0.5
tol: 0.001
exp: The convolution gives the triangle density, $f_Z(z)=2-z$ for $1\le z\le2$, which is $0.5$ at $z=1.5$. Directly: $x$ must lie in $[z-1,1]=[0.5,1]$, an interval of length $0.5$.
diff: 2
tag: convolution
```

```quiz
type: numeric
q: $X_1,X_2,X_3$ are i.i.d. $\mathrm{Uniform}(0,1)$. Find $E\big[\max(X_1,X_2,X_3)\big]$.
ans: 0.75
tol: 0.001
exp: $P(M\le t)=t^3$, so $f_M(t)=3t^2$ on $[0,1]$ and $E[M]=\int_0^1 3t^3\,dt=\tfrac34$. In general $E[M]=\frac{n}{n+1}$.
diff: 2
tag: order-stats
```

```quiz
type: numeric
q: Five machines fail independently, each after an $\mathrm{Exp}(\lambda)$ time with $\lambda=0.1$ per year. What is the expected time until the first failure, in years?
ans: 2
tol: 0.001
exp: $P(\min>t)=(e^{-0.1t})^5=e^{-0.5t}$, so the minimum is $\mathrm{Exp}(0.5)$ with mean $1/0.5=2$ years.
diff: 2
tag: order-stats
```

```quiz
type: order
q: Put the steps of the CDF method for $Y=g(X)$ in order.
item: Write $F_Y(y)=P(g(X)\le y)$ for a fixed $y$
item: Solve $g(x)\le y$ for the set of $x$ values
item: Compute the probability that $X$ lies in that set using $F_X$ or $f_X$
item: Differentiate in $y$ to get $f_Y(y)$ and state the range of $y$
exp: Translate the event about $Y$ into an event about $X$, compute it, then differentiate.
diff: 1
tag: transform
```

```cards
front: CDF method
back: $F_Y(y)=P(g(X)\le y)$: solve $g(x)\le y$ for $x$, compute the probability with $F_X$, then differentiate. Works for any $g$, including non-monotone ones.
front: Monotone transform
back: $f_Y(y)=f_X(h(y))\,\lvert h'(y)\rvert$ with $h=g^{-1}$. The factor $\lvert h'(y)\rvert$ is the stretch factor: probability is conserved, so $f_Y\,dy=f_X\,dx$.
front: Density of $X+Y$ (independent)
back: Convolution: $f_{X+Y}(z)=\int f_X(x)\,f_Y(z-x)\,dx$, summing over every way of splitting $z$.
front: Max and min of $n$ i.i.d.
back: $P(\max_i X_i\le t)=F(t)^n$; $P(\min_i X_i>t)=(1-F(t))^n$.
front: Inverse transform sampling
back: $F^{-1}(U)$ has CDF $F$; for the exponential, $-\ln(U)/\lambda$.
front: Many-to-one transform
back: $f_Y(y)=\sum_i f_X(x_i)/\lvert g'(x_i)\rvert$ over all $x_i$ with $g(x_i)=y$. For $Y=X^2$: roots $\pm\sqrt y$.
front: Lognormal
back: $X\sim N(\mu,\sigma^2)$, $Y=e^X$: $f_Y(y)=\frac{1}{y\sigma\sqrt{2\pi}}\exp\!\big(-\frac{(\ln y-\mu)^2}{2\sigma^2}\big)$ for $y>0$.
front: Two-variable change of variables
back: $f_{U,V}(u,v)=f_{X,Y}(x(u,v),y(u,v))\,\lvert J\rvert$, where $J=\det\partial(x,y)/\partial(u,v)$ is the Jacobian of the inverse map.
front: Probability integral transform
back: If $X$ has continuous CDF $F$, then $F(X)\sim\mathrm{Uniform}(0,1)$.
```
