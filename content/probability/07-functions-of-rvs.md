---
id: prob-07
subject: probability
order: 7
title: "Functions of one or two random variables"
minutes: 30
summary: "CDF method, change of variables, sums (convolution), the Jacobian for two variables, max and min."
---

## One variable: $Y=g(X)$

**Method 1 (always works): the CDF method.** Compute $F_Y(y)=P(g(X)\le y)$ in terms of $F_X$, then differentiate.

**Method 2: monotone $g$.** If $g$ is strictly monotone with inverse $h$, then $f_Y(y)=f_X(h(y))\,|h'(y)|$. For linear $Y=aX+b$: $f_Y(y)=\frac1{|a|}f_X\!\big(\frac{y-b}{a}\big)$.

**Not monotone: $Y=X^2$ with $X\sim N(0,1)$.** For $y>0$, $F_Y(y)=P(-\sqrt y\le X\le\sqrt y)=\Phi(\sqrt y)-\Phi(-\sqrt y)$. Differentiating, $f_Y(y)=\frac{1}{\sqrt{2\pi y}}e^{-y/2}$ (a chi-square with 1 degree of freedom). Both branches $\pm\sqrt y$ contribute.

**Inverse-transform sampling**: if $U\sim$ Uniform(0,1) then $F^{-1}(U)$ has CDF $F$. For the exponential, $Y=-\ln(U)/\lambda\sim$ Exp($\lambda$).

```quiz
type: mcq
q: To find the density of $Y=X^2$ when $X\sim N(0,1)$, the safest method is
opt: Apply $f_Y(y)=f_X(\sqrt y)\left|\frac{d\sqrt y}{dy}\right|$ and stop
opt*: Compute $P(X^2\le y)=P(-\sqrt y\le X\le \sqrt y)$ and differentiate
opt: Square the density of $X$
opt: Use $f_Y(y)=f_X(y)^2$
exp: The map is not one-to-one, so both roots contribute. The CDF method handles that automatically.
diff: 2
tag: transform
```

```quiz
type: numeric
q: $X\sim N(0,1)$ and $Y=2X+3$. What is $\mathrm{Var}(Y)$?
ans: 4
tol: 0.0001
exp: $\mathrm{Var}(2X+3)=4\,\mathrm{Var}(X)=4$.
diff: 1
tag: transform
```

```quiz
type: mcq
q: If $U\sim\text{Uniform}(0,1)$, which transformation produces an Exp($\lambda$) variable?
opt: $\lambda U$
opt: $e^{-\lambda U}$
opt*: $-\ln(U)/\lambda$
opt: $1/(\lambda U)$
exp: Invert the CDF $F(x)=1-e^{-\lambda x}$: $x=-\ln(1-u)/\lambda$, and $1-U$ has the same law as $U$.
diff: 2
tag: inverse-transform
```

## Two variables

**Sum of independent variables** (convolution): $f_{X+Y}(z)=\int f_X(x)f_Y(z-x)\,dx$. Sum of two independent Uniform(0,1) is triangular on $[0,2]$. Means and variances add (variances need independence or zero correlation).

**General transform**: for $(U,V)=g(X,Y)$ one-to-one, $f_{U,V}(u,v)=f_{X,Y}(x,y)\,|\det J|$, where $J=\partial(x,y)/\partial(u,v)$ is the Jacobian of the **inverse** map. For $U=X+Y$, $V=X-Y$: $x=\frac{u+v}2,\ y=\frac{u-v}2$ and $|\det J|=\tfrac12$.

**Max and min of i.i.d.**: $P(\max\le t)=F(t)^n$ and $P(\min>t)=(1-F(t))^n$.

```quiz
type: numeric
q: Three i.i.d. Uniform(0,1) variables. Find $P(\max\le 0.5)$.
ans: 0.125
tol: 0.0005
exp: $P(\max\le0.5)=0.5^3=0.125$.
diff: 1
tag: order-stats
```

```quiz
type: fill
q: For $(U,V)=(X+Y,\,X-Y)$ the Jacobian determinant of the inverse map has absolute value {{j}}, so $f_{U,V}(u,v)={{j}}\cdot f_{X,Y}\big(\tfrac{u+v}2,\tfrac{u-v}2\big)$.
blank: j | 1/2 | 0.5
exp: $x=(u+v)/2$, $y=(u-v)/2$ gives a matrix with entries $\tfrac12,\tfrac12,\tfrac12,-\tfrac12$ and determinant $-\tfrac12$.
diff: 3
tag: jacobian
```

```quiz
type: tf
q: If $X$ and $Y$ are independent and each has a density, the density of $X+Y$ is the product $f_X(z)f_Y(z)$.
ans: false
exp: It is the convolution, an integral over all ways to split $z$ into $x$ and $z-x$.
diff: 1
tag: convolution
```

```quiz
type: explain
q: Let $X,Y$ be independent $N(0,1)$. Use the Jacobian method to find the joint density of $U=X+Y$, $V=X-Y$ and conclude whether $U,V$ are independent.
model: The joint density of $(X,Y)$ is $\frac{1}{2\pi}\exp\!\big(-(x^2+y^2)/2\big)$. With $x=(u+v)/2$ and $y=(u-v)/2$ we get $x^2+y^2 = (u^2+v^2)/2$, and $|\det J|$ = $\tfrac{1}{2}$. So $f_{U,V}(u,v)=\frac{1}{4\pi}\exp\!\big(-(u^2+v^2)/4\big)$, which factorises into a function of $u$ times a function of $v$, namely the product of two $N(0,2)$ densities. Hence $U$ and $V$ are independent $N(0,2)$.
rubric: Writes the inverse map and the Jacobian $\tfrac{1}{2}$
rubric: Simplifies $x^2+y^2$ to $(u^2+v^2)/2$
rubric: Concludes the density factorises, so $U$ and $V$ are independent $N(0,2)$
diff: 3
tag: jacobian
```

```cards
front: CDF method
back: $F_Y(y)=P(g(X)\le y)$ in terms of $F_X$, then differentiate. Safe for non-monotone $g$.
front: Monotone transform
back: $f_Y(y)=f_X(h(y))\,|h'(y)|$ where $h$ is the inverse of $g$.
front: Density of $X+Y$ (independent)
back: Convolution: $f_{X+Y}(z)=\int f_X(x)f_Y(z-x)\,dx$.
front: Max and min of $n$ i.i.d.
back: $P(\max\le t)=F(t)^n$; $P(\min>t)=(1-F(t))^n$.
front: Inverse transform sampling
back: $F^{-1}(U)$ has CDF $F$; for the exponential, $-\ln(U)/\lambda$.
```
