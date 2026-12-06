---
id: prob-07
subject: probability
order: 7
title: "Functions of one or two random variables"
minutes: 45
summary: "The distribution of Y = g(X): the CDF method, the change-of-variables formula, inverse-transform sampling, convolution of independent sums, order statistics (maximum and minimum), and the Jacobian method for two variables."
---

## 7.1 The problem

Let $X$ be a random variable with known distribution, given by its density $f_X$ or its CDF $F_X$, and let $g$ be a function. The random variable $Y=g(X)$ has a distribution determined by that of $X$. The task of this chapter is to compute $F_Y(y)=P(Y\le y)$ or the density $f_Y$. Typical instances are

$$
Y=X^2,\qquad Y=e^X,\qquad Y=-\ln X,\qquad Y=aX+b.
$$

**Applications.**
- If a log-return is normally distributed, the corresponding price ratio $e^X$ has a lognormal distribution.
- Simulation transforms $\mathrm{Uniform}(0,1)$ variates into variates with other distributions.
- The square of a standard normal variable has the chi-square distribution used in hypothesis testing.
- Sums of waiting times, extremes of failure times, and coordinate changes are all functions of random variables.

**Notation.**
- Capital letters denote random variables, and lower-case letters denote real numbers.
- $F_Y(y)=P(Y\le y)$ is an ordinary function of $y$, and $f_Y=F_Y'$.
- When $g$ is invertible, $h=g^{-1}$ denotes its inverse.

**Remark (when the distribution is not needed).** If only the mean of $Y$ is required, the law of the unconscious statistician gives it directly:

$$
E[g(X)]=\int_{-\infty}^{\infty}g(x)\,f_X(x)\,dx.
$$

The methods below are needed when the full distribution of $Y$ is required: for probabilities, quantiles or simulation.

## 7.2 The CDF method

**Principle.** Densities do not transform in an obvious way, but events do. The event $\{Y\le y\}$ coincides with the event $\{g(X)\le y\}$, whose probability can be computed from the distribution of $X$.

**Procedure 7.1 (CDF method).**
1. Fix $y$ and write $F_Y(y)=P(Y\le y)=P\big(g(X)\le y\big)$.
2. Solve the inequality $g(x)\le y$ for $x$, obtaining a set $A_y$ (often an interval).
3. Compute $F_Y(y)=P(X\in A_y)$ from $F_X$ or by integrating $f_X$ over $A_y$.
4. Differentiate to obtain $f_Y(y)=F_Y'(y)$, and state the range of $y$ on which the formula holds.

The procedure applies to any function $g$.

**Example 7.2 (a one-to-one map).** Let $X\sim\mathrm{Uniform}(0,1)$ and $Y=X^2$, so that $Y\in(0,1)$. For $0<y<1$, since $X\ge 0$ and $P(X\le t)=t$,

$$
F_Y(y)=P(X^2\le y)=P\big(X\le\sqrt y\big)=\sqrt y.
$$

Differentiating,

$$
f_Y(y)=\frac{1}{2\sqrt y},\qquad 0<y<1.
$$

The density integrates to $1$ and is unbounded near $0$. Squaring maps $[0,1]$ onto itself while compressing values towards $0$.

**Example 7.3 (a two-to-one map; the chi-square distribution).** Let $X\sim N(0,1)$, with CDF $\Phi$ and density $\phi(x)=\frac{1}{\sqrt{2\pi}}e^{-x^2/2}$, and let $Y=X^2$. For $y>0$, the inequality $x^2\le y$ is equivalent to $-\sqrt y\le x\le\sqrt y$, so

$$
F_Y(y)=P\big(-\sqrt y\le X\le\sqrt y\big)=\Phi(\sqrt y)-\Phi(-\sqrt y).
$$

By the chain rule, with $\frac{d}{dy}\sqrt y=\frac{1}{2\sqrt y}$,

$$
f_Y(y)=\phi(\sqrt y)\cdot\frac{1}{2\sqrt y}+\phi(-\sqrt y)\cdot\frac{1}{2\sqrt y}=\frac{1}{\sqrt{2\pi y}}\,e^{-y/2},\qquad y>0.
$$

This is the *chi-square distribution with one degree of freedom*, $\chi^2_1$. Each $y>0$ has two preimages, $\pm\sqrt y$, and each contributes one term. Omitting the term for $-\sqrt y$ yields half the correct density.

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

## 7.3 The change-of-variables formula

When $g$ is strictly monotone on the support of $X$, each value $y$ has exactly one preimage. Carrying out the CDF method in general then gives a formula.

**Theorem 7.4 (change of variables, one dimension).** Let $g$ be strictly monotone and differentiable on the support of $X$, with differentiable inverse $h=g^{-1}$. Then

$$
f_Y(y)=f_X\big(h(y)\big)\,\big\lvert h'(y)\big\rvert
$$

for $y$ in the image of the support of $X$, and $f_Y(y)=0$ elsewhere.

*Proof.*
- If $g$ is increasing, then $F_Y(y)=P\big(X\le h(y)\big)=F_X\big(h(y)\big)$, and differentiation gives $f_Y(y)=f_X\big(h(y)\big)\,h'(y)$.
- If $g$ is decreasing, the inequality reverses: $F_Y(y)=P\big(X\ge h(y)\big)=1-F_X\big(h(y)\big)$. Hence $f_Y(y)=-f_X\big(h(y)\big)\,h'(y)$, which is non-negative since $h'<0$.

Both cases are expressed by the absolute value. $\square$

**Interpretation.** The formula expresses conservation of probability. An interval of length $dy$ about $y$ is the image of an interval of length $dx=\lvert h'(y)\rvert\,dy$ about $x=h(y)$, and both carry the same probability:

$$
f_Y(y)\,dy=f_X(x)\,dx.
$$

The factor $\lvert h'(y)\rvert=1/\lvert g'(x)\rvert$ is therefore a *local stretch factor*.
- Where $g$ stretches intervals ($\lvert g'\rvert>1$), probability is spread over a longer interval and the density decreases.
- Where $g$ compresses intervals, the density increases.

**Procedure 7.5.**
1. Verify that $g$ is strictly monotone on the support of $X$.
2. Solve $y=g(x)$ to obtain $x=h(y)$.
3. Compute $\lvert h'(y)\rvert$.
4. Substitute into Theorem 7.4 and determine the range of $y$.

**Example 7.6 (affine maps).** Let $Y=aX+b$ with $a\ne 0$. Then $h(y)=(y-b)/a$ and $h'(y)=1/a$, so

$$
f_Y(y)=\frac{1}{\lvert a\rvert}\,f_X\!\Big(\frac{y-b}{a}\Big).
$$

In particular, if $X\sim N(\mu,\sigma^2)$, then $Y\sim N(a\mu+b,\ a^2\sigma^2)$.

**Example 7.7 (the lognormal distribution).** Let $X\sim N(\mu,\sigma^2)$ and $Y=e^X$. Then $h(y)=\ln y$ and $h'(y)=1/y$, so for $y>0$

$$
f_Y(y)=\frac{1}{y\,\sigma\sqrt{2\pi}}\exp\!\Big(-\frac{(\ln y-\mu)^2}{2\sigma^2}\Big).
$$

This is the *lognormal distribution*, the standard model for a price whose logarithmic return is normal. The factor $1/y$ is the stretch factor of the exponential map.

**Corollary 7.8 (many-to-one maps).** Suppose $g$ is differentiable and each $y$ has finitely many preimages $x_1,\dots,x_k$ with $g'(x_i)\ne 0$. Then

$$
f_Y(y)=\sum_{i=1}^{k}\frac{f_X(x_i)}{\lvert g'(x_i)\rvert}.
$$

For $Y=X^2$ the preimages are $\pm\sqrt y$ and $\lvert g'(\pm\sqrt y)\rvert=2\sqrt y$, which recovers Example 7.3.

**Summary of methods.**

| Situation | Method |
| --- | --- |
| Arbitrary $g$ | CDF method (Procedure 7.1) |
| $g$ strictly monotone | $f_Y(y)=f_X(h(y))\,\lvert h'(y)\rvert$ (Theorem 7.4) |
| $g$ smooth and many-to-one | Sum over preimages (Corollary 7.8) |
| Only $E[g(X)]$ required | Law of the unconscious statistician |

```quiz
type: numeric
q: $X\sim N(0,1)$ and $Y=2X+3$. What is $\mathrm{Var}(Y)$?
ans: 4
tol: 0.0001
exp: $\mathrm{Var}(aX+b)=a^2\,\mathrm{Var}(X)$, so $\mathrm{Var}(2X+3)=4\,\mathrm{Var}(X)=4$. In fact $Y\sim N(3,4)$ by the linear-map formula.
diff: 1
tag: transform
```

## 7.4 Inverse-transform sampling

**Theorem 7.9.** Let $F$ be a continuous, strictly increasing CDF, and let $U\sim\mathrm{Uniform}(0,1)$. Then $X=F^{-1}(U)$ has CDF $F$.

*Proof.* Since $P(U\le u)=u$ for $u\in[0,1]$,

$$
P(X\le x)=P\big(F^{-1}(U)\le x\big)=P\big(U\le F(x)\big)=F(x).\qquad\square
$$

The result holds for general $F$ if $F^{-1}$ is replaced by the generalised inverse $F^{-1}(u)=\inf\{x:F(x)\ge u\}$.

**Example 7.10.** For $\mathrm{Exp}(\lambda)$, $F(x)=1-e^{-\lambda x}$. Solving $u=F(x)$ gives $x=-\ln(1-u)/\lambda$. Since $1-U\sim\mathrm{Uniform}(0,1)$, the variable $-\ln(U)/\lambda$ also has the $\mathrm{Exp}(\lambda)$ distribution.

**Theorem 7.11 (probability integral transform).** If $X$ has a continuous CDF $F$, then $F(X)\sim\mathrm{Uniform}(0,1)$.

This explains why p-values are uniformly distributed under the null hypothesis. It is also the basis of copula models.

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

## 7.5 Sums of independent random variables

**Theorem 7.12 (convolution formula).** If $X$ and $Y$ are independent with densities $f_X$ and $f_Y$, then $Z=X+Y$ has density

$$
f_Z(z)=\int_{-\infty}^{\infty}f_X(x)\,f_Y(z-x)\,dx.
$$

This integral is the *convolution* of $f_X$ and $f_Y$, written $f_X*f_Y$.

*Proof.* Condition on $X=x$. By independence, $P(X+Y\le z\mid X=x)=F_Y(z-x)$, so

$$
F_Z(z)=\int_{-\infty}^{\infty}F_Y(z-x)\,f_X(x)\,dx.
$$

Differentiating under the integral sign with respect to $z$ gives the result. $\square$

**Interpretation.** For $Z$ to equal $z$, $X$ takes some value $x$ and $Y$ must take the complementary value $z-x$. The formula integrates over all such decompositions. The discrete analogue is

$$
P(X+Y=k)=\sum_j P(X=j)\,P(Y=k-j),
$$

which gives, for example, the distribution of the total of two dice.

**Example 7.13 (sum of two uniforms).** Let $X,Y\sim\mathrm{Uniform}(0,1)$ be independent. The integrand equals $1$ exactly when $0\le x\le 1$ and $0\le z-x\le 1$, that is, when $\max(0,z-1)\le x\le\min(1,z)$. The density is the length of this interval:

$$
f_Z(z)=\begin{cases} z, & 0\le z\le 1,\\ 2-z, & 1\le z\le 2,\\ 0, & \text{otherwise.}\end{cases}
$$

This is the *triangular distribution* on $[0,2]$. Determining the limits of integration, by sketching the region where both factors are non-zero, is the main step in any convolution.

**Example 7.14 (sum of two exponentials).** Let $X,Y\sim\mathrm{Exp}(\lambda)$ be independent. Both densities vanish for negative arguments, so the integral runs over $0\le x\le z$:

$$
f_Z(z)=\int_0^z\lambda e^{-\lambda x}\,\lambda e^{-\lambda(z-x)}\,dx=\lambda^2 z\,e^{-\lambda z},\qquad z\ge 0.
$$

This is the $\mathrm{Gamma}(2,\lambda)$ distribution: the time of the second event of a Poisson process with rate $\lambda$.

**Proposition 7.15 (closed families under independent sums).**
- Means always add.
- Variances add when the summands are uncorrelated.
- Normal plus normal is normal.
- $\mathrm{Poisson}(\lambda_1)$ plus $\mathrm{Poisson}(\lambda_2)$ is $\mathrm{Poisson}(\lambda_1+\lambda_2)$.
- $\mathrm{Binomial}(n_1,p)$ plus $\mathrm{Binomial}(n_2,p)$ is $\mathrm{Binomial}(n_1+n_2,p)$.

## 7.6 Maximum and minimum

Let $X_1,\dots,X_n$ be i.i.d. with CDF $F$ and density $f$. Define $M=\max_i X_i$ and $L=\min_i X_i$, also written $X_{(n)}$ and $X_{(1)}$ (the extreme *order statistics*).

**Proposition 7.16.**

$$
P(M\le t)=F(t)^n,\qquad P(L>t)=\big(1-F(t)\big)^n.
$$

Consequently

$$
f_M(t)=n\,F(t)^{n-1}f(t),\qquad f_L(t)=n\,\big(1-F(t)\big)^{n-1}f(t).
$$

*Proof.*
- $M\le t$ if and only if $X_i\le t$ for every $i$; by independence the probability is $F(t)^n$.
- $L>t$ if and only if $X_i>t$ for every $i$, which gives the second identity.

Differentiation gives the densities. $\square$

**Example 7.17.** For $n$ i.i.d. $\mathrm{Uniform}(0,1)$ variables, $P(M\le t)=t^n$ and $f_M(t)=nt^{n-1}$. Hence

$$
E[M]=\int_0^1 t\cdot nt^{n-1}\,dt=\frac{n}{n+1}.
$$

**Example 7.18.** For $n$ i.i.d. $\mathrm{Exp}(\lambda)$ variables, $P(L>t)=e^{-n\lambda t}$, so $L\sim\mathrm{Exp}(n\lambda)$. The first of $n$ identical components fails at $n$ times the individual rate.

```quiz
type: numeric
q: $X_1,X_2,X_3$ are i.i.d. $\mathrm{Uniform}(0,1)$. Find $P\big(\max(X_1,X_2,X_3)\le 0.5\big)$.
ans: 0.125
tol: 0.0005
exp: The maximum is at most 0.5 exactly when all three are, so $P=0.5^3=0.125$.
diff: 1
tag: order-stats
```

## 7.7 Transformations of two variables: the Jacobian method

Let $(X,Y)$ have joint density $f_{X,Y}$, and define $U=g_1(X,Y)$ and $V=g_2(X,Y)$. The joint density of $(U,V)$ is obtained exactly as in Theorem 7.4. The one-dimensional stretch factor $\lvert h'\rvert$ is replaced by the factor by which the inverse map scales *areas*: the absolute value of its Jacobian determinant.

**Theorem 7.19 (change of variables, two dimensions).** Suppose:
- the map $(x,y)\mapsto(u,v)$ is one-to-one and continuously differentiable on the support of $f_{X,Y}$;
- its inverse is $x=x(u,v)$, $y=y(u,v)$.

Let

$$
J(u,v)=\det\begin{pmatrix}\dfrac{\partial x}{\partial u} & \dfrac{\partial x}{\partial v}\\[6pt] \dfrac{\partial y}{\partial u} & \dfrac{\partial y}{\partial v}\end{pmatrix}=\frac{\partial x}{\partial u}\frac{\partial y}{\partial v}-\frac{\partial x}{\partial v}\frac{\partial y}{\partial u}
$$

be the Jacobian determinant of the inverse map. Then

$$
f_{U,V}(u,v)=f_{X,Y}\big(x(u,v),\,y(u,v)\big)\,\lvert J(u,v)\rvert
$$

on the image of the support, and $0$ elsewhere.

**Interpretation.** A rectangle of area $du\,dv$ about $(u,v)$ is the image of a region of area $\lvert J\rvert\,du\,dv$ about $(x,y)$. Equating probabilities gives $f_{U,V}\,du\,dv=f_{X,Y}\,\lvert J\rvert\,du\,dv$.

Equivalently, $\lvert J\rvert=1/\big\lvert\det\partial(u,v)/\partial(x,y)\big\rvert$, the reciprocal of the forward Jacobian. This is often easier to compute.

**Remarks.**
- *Marginal of one variable.* To obtain only the density of $U$, integrate out $v$: $f_U(u)=\int f_{U,V}(u,v)\,dv$.
- *Auxiliary variables.* An auxiliary variable such as $V=X$ is frequently introduced only to make the map invertible.

**Example 7.20 (sum and difference).** Let $U=X+Y$ and $V=X-Y$. The inverse map is

$$
x=\frac{u+v}{2},\qquad y=\frac{u-v}{2}.
$$

Its partial derivatives are $\tfrac12$, $\tfrac12$, $\tfrac12$ and $-\tfrac12$, so

$$
J=\tfrac12\cdot\big(-\tfrac12\big)-\tfrac12\cdot\tfrac12=-\tfrac12,\qquad f_{U,V}(u,v)=\tfrac12\,f_{X,Y}\Big(\frac{u+v}{2},\,\frac{u-v}{2}\Big).
$$

Geometrically, the forward map rotates the plane by $45^\circ$ and scales lengths by $\sqrt2$, hence areas by $2$. The forward Jacobian, $\det\begin{pmatrix}1&1\\1&-1\end{pmatrix}=-2$, confirms this.

**Example 7.21 (convolution as a special case).** Let $U=X+Y$ and $V=X$, with $X$ and $Y$ independent. The inverse is $x=v$, $y=u-v$, with $\lvert J\rvert=1$, so

$$
f_{U,V}(u,v)=f_X(v)\,f_Y(u-v).
$$

Integrating out $v$ recovers Theorem 7.12.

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

## Exercises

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
