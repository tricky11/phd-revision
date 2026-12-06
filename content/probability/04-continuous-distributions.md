---
id: prob-04
subject: probability
order: 4
title: "Continuous random variables: Uniform, Exponential, Normal"
minutes: 30
summary: "Probability density functions, the uniform and exponential distributions, the memoryless property, minima of exponentials, and the normal distribution with standardisation."
---

## 4.1 Densities

**Definition 4.1.** A random variable $X$ is *continuous* with *probability density function* (PDF) $f_X$ if $f_X\ge 0$, $\int_{-\infty}^{\infty}f_X(x)\,dx=1$, and

$$
P(a\le X\le b)=\int_a^b f_X(x)\,dx\qquad\text{for all } a\le b.
$$

**Interpretation.** $f_X(x)$ is probability per unit length near $x$: for small $\Delta>0$,

$$
P(x\le X\le x+\Delta)\approx f_X(x)\,\Delta.
$$

Consequences:
- A density is not a probability and may exceed $1$.
- Every single point has probability zero, $P(X=x)=0$. Strict and non-strict inequalities therefore give the same probabilities.

**Relation to the CDF.** $F_X(x)=\int_{-\infty}^x f_X(t)\,dt$, and $f_X=F_X'$ wherever the derivative exists.

**Expectation.** Sums are replaced by integrals: $E[X]=\int x\,f_X(x)\,dx$ and $E[g(X)]=\int g(x)\,f_X(x)\,dx$.

```quiz
type: tf
q: A probability density function can take values larger than 1.
ans: true
exp: Only the integral has to equal 1. $\mathrm{Uniform}(0,\tfrac12)$ has density 2 on its support.
diff: 1
tag: pdf
```

## 4.2 The uniform distribution

**Definition 4.2.** $X\sim\mathrm{Uniform}(a,b)$ has constant density $1/(b-a)$ on $[a,b]$ and zero elsewhere. Its mean is the midpoint $(a+b)/2$, and its variance is $(b-a)^2/12$.

## 4.3 The exponential distribution

**Definition 4.3.** $X\sim\mathrm{Exp}(\lambda)$, with *rate* $\lambda>0$, has
- density $f_X(x)=\lambda e^{-\lambda x}$ for $x\ge 0$;
- CDF $F_X(x)=1-e^{-\lambda x}$;
- survival function $P(X>x)=e^{-\lambda x}$.

It models the waiting time until the first event when events occur at constant rate $\lambda$, for example the first arrival of a Poisson process.

**Proposition 4.4.** $E[X]=1/\lambda$ and $\mathrm{Var}(X)=1/\lambda^2$.

*Proof of the mean.* For a non-negative random variable, $E[X]=\int_0^\infty P(X>x)\,dx$. Hence

$$
E[X]=\int_0^\infty e^{-\lambda x}\,dx=\frac1\lambda.
$$

The variance follows from $E[X^2]=2/\lambda^2$. $\square$

**Remark (conventions).** Some texts and software, numpy among them, parameterise the exponential by the *scale* $\beta=1/\lambda$, which equals the mean.

**Theorem 4.5 (memorylessness).** For $s,t\ge 0$, $P(X>s+t\mid X>s)=P(X>t)$.

*Proof.* The event $\{X>s+t\}$ is contained in $\{X>s\}$, so

$$
P(X>s+t\mid X>s)=\frac{e^{-\lambda(s+t)}}{e^{-\lambda s}}=e^{-\lambda t}=P(X>t).\qquad\square
$$

The exponential is the only continuous memoryless distribution. The geometric distribution is its discrete analogue.

**Proposition 4.6 (minimum of independent exponentials).** If $X_i\sim\mathrm{Exp}(\lambda_i)$, $i=1,\dots,n$, are independent, then $\min_i X_i\sim\mathrm{Exp}\big(\sum_i\lambda_i\big)$.

*Proof.* The minimum exceeds $t$ if and only if every $X_i$ exceeds $t$, so by independence

$$
P\big(\min_i X_i>t\big)=\prod_i e^{-\lambda_i t}=e^{-(\sum_i\lambda_i)t}.\qquad\square
$$

```quiz
type: numeric
q: $X\sim\mathrm{Exp}(2)$. Find $P(X>1)$ to 4 decimals.
ans: 0.1353
tol: 0.0002
exp: $e^{-2 \cdot 1} = 0.1353$.
diff: 1
tag: exponential
```

```quiz
type: numeric
q: $X\sim\mathrm{Exp}(2)$ and you already know $X>3$. Find $P(X>4\mid X>3)$ to 4 decimals.
ans: 0.1353
tol: 0.0002
exp: Memorylessness: the answer equals $P(X>1) = e^{-2}$.
diff: 2
tag: exponential
```

```quiz
type: fill
q: The mean of $\mathrm{Exp}(\lambda)$ is {{m}} and its variance is {{v}}. For independent $X_1\sim\mathrm{Exp}(\lambda_1)$ and $X_2\sim\mathrm{Exp}(\lambda_2)$, the minimum $\min(X_1,X_2)$ is exponential with rate {{r}}.
blank: m | 1/lambda | 1/\lambda
blank: v | 1/lambda^2 | 1/\lambda^2 | 1/lambda²
blank: r | lambda1+lambda2 | \lambda_1+\lambda_2 | lambda_1+lambda_2 | λ1+λ2 | λ₁+λ₂
exp: Mean and variance follow from the integral; the minimum's survival function multiplies, so rates add.
diff: 2
tag: exponential
```

```quiz
type: numeric
q: $X\sim\mathrm{Uniform}(0,10)$. Find $\mathrm{Var}(X)$ to 3 decimals.
ans: 8.333
tol: 0.01
exp: $(b-a)^2/12=100/12=8.333$.
diff: 1
tag: uniform
```

```quiz
type: explain
q: State and prove the memoryless property of the exponential distribution, then name the discrete analogue.
model: For $X\sim\mathrm{Exp}(\lambda)$, $P(X>t)=e^{-\lambda t}$. Then $P(X>s+t\mid X>s)$ = $P(X>s+t)/P(X>s) = e^{-\lambda(s+t)}/e^{-\lambda s} = e^{-\lambda t} = P(X>t)$, so the time already waited does not change the distribution of the remaining wait. The geometric distribution is the discrete analogue.
rubric: Writes the survival function $e^{-\lambda t}$
rubric: Uses the ratio $P(X>s+t)/P(X>s)$ (the event $X>s+t$ is inside $X>s$)
rubric: Concludes the result equals $P(X>t)$ and names the geometric
diff: 2
tag: exponential
```

## 4.4 The normal distribution

**Definition 4.7.** $X\sim N(\mu,\sigma^2)$ has density

$$
f_X(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\Big(-\frac{(x-\mu)^2}{2\sigma^2}\Big),\qquad x\in\mathbb R.
$$

The second parameter is the variance $\sigma^2$, not the standard deviation. For example, $N(0,4)$ has standard deviation $2$.

The density is symmetric about $\mu$. Its exponent is $-\tfrac12z^2$, where $z=(x-\mu)/\sigma$ is the number of standard deviations from the mean, so the density decays rapidly beyond two or three standard deviations.

**Standardisation.** If $X\sim N(\mu,\sigma^2)$, then $Z=(X-\mu)/\sigma\sim N(0,1)$, the *standard normal*, whose CDF is denoted $\Phi$. Consequently

$$
P(X\le x)=\Phi\Big(\frac{x-\mu}{\sigma}\Big).
$$

For example, if $X\sim N(100,15^2)$, then $P(X\le 130)=\Phi(2)\approx 0.977$.

**Reference values.** Approximately 68%, 95% and 99.7% of the probability lies within $1$, $2$ and $3$ standard deviations of the mean. Also $\Phi(1.96)\approx 0.975$.

**Proposition 4.8.**
- Affine maps preserve normality: $aX+b\sim N(a\mu+b,\ a^2\sigma^2)$ for $a\ne 0$.
- A sum of independent normal random variables is normal, with mean the sum of the means and variance the sum of the variances.

```quiz
type: mcq
q: $X\sim N(0,1)$ and $Y=2X+3$. Writing $N(\mu,\sigma^2)$ for the normal distribution with mean $\mu$ and variance $\sigma^2$, $Y$ is
opt: $N(3,2)$
opt*: $N(3,4)$
opt: $N(5,4)$
opt: $N(3,16)$
exp: Mean $2\cdot 0+3 = 3$; variance $2^2 \cdot 1 = 4$.
diff: 1
tag: normal
```

```quiz
type: mcq
q: For $Z\sim N(0,1)$, $P(Z\le 1.96)$ is approximately
opt: 0.90
opt: 0.95
opt*: 0.975
opt: 0.99
exp: 1.96 is the two-sided 95% point, so one-sided it is 0.975.
diff: 1
tag: normal
```

```cards
front: Exponential: pdf, CDF, mean
back: $f(x)=\lambda e^{-\lambda x}$; $F(x)=1-e^{-\lambda x}$; mean $1/\lambda$, variance $1/\lambda^2$.
front: Memoryless property
back: $P(X>s+t\mid X>s)=P(X>t)$. Exponential (continuous), geometric (discrete).
front: $\mathrm{Uniform}(a,b)$ mean and variance
back: $(a+b)/2$ and $(b-a)^2/12$.
front: Standardising a normal
back: $Z=(X-\mu)/\sigma$ is $N(0,1)$. Independent normals add means and variances.
```
