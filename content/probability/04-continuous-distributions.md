---
id: prob-04
subject: probability
order: 4
title: "Continuous random variables: Uniform, Exponential, Normal"
minutes: 30
summary: "PDFs and CDFs, the exponential with its memoryless property (and E[X]), and the normal distribution."
---

## PDF and CDF

A continuous random variable has a **PDF** (density) $f_X(x)\ge0$ with $\int_{-\infty}^{\infty}f_X(x)\,dx=1$. Probabilities are areas under it:

$$
P(a\le X\le b)=\int_a^b f_X(x)\,dx.
$$

**What a density is.** $f_X(x)$ is probability *per unit length* near $x$: for a small $\Delta$, $P(x\le X\le x+\Delta)\approx f_X(x)\,\Delta$. So:
- A density is not a probability and can exceed 1.
- Any single point has probability zero: $P(X=x)=0$ for every $x$. This means $<$ and $\le$ give the same answers.

**CDF and density.** The CDF is $F_X(x)=\int_{-\infty}^x f_X(t)\,dt$, and $f_X=F_X'$ wherever the derivative exists.

**Expectations** replace sums by integrals: $E[X]=\int x\,f_X(x)\,dx$ and $E[g(X)]=\int g(x)\,f_X(x)\,dx$.

```quiz
type: tf
q: A probability density function can take values larger than 1.
ans: true
exp: Only the integral has to equal 1. $\mathrm{Uniform}(0,\tfrac12)$ has density 2 on its support.
diff: 1
tag: pdf
```

## Uniform and Exponential

**$\mathrm{Uniform}(a,b)$**: every point of $[a,b]$ is equally likely, so the density is flat, $1/(b-a)$ on $[a,b]$. The mean is the midpoint $(a+b)/2$ and the variance is $(b-a)^2/12$.

**$\mathrm{Exp}(\lambda)$**: the waiting time until the first event when events occur at a constant rate $\lambda$ per unit time, for example arrivals of a Poisson process.
- Density $\lambda e^{-\lambda x}$ for $x\ge0$.
- CDF $1-e^{-\lambda x}$.
- Survival function $P(X>x)=e^{-\lambda x}$.

The mean is

$$
E[X]=\int_0^\infty x\,\lambda e^{-\lambda x}\,dx=\int_0^\infty P(X>x)\,dx=\frac1\lambda,
$$

and $\mathrm{Var}(X)=1/\lambda^2$.

The middle step uses the tail formula $E[X]=\int_0^\infty P(X>x)\,dx$, valid for any $X\ge0$. A higher rate means shorter waits.

*Convention warning:* here $\lambda$ is a **rate**. Some books and software (for example numpy) parameterise by the **scale** $\beta=1/\lambda$, which is the mean.

**Memoryless property**: $P(X>s+t\mid X>s)=\dfrac{e^{-\lambda(s+t)}}{e^{-\lambda s}}=e^{-\lambda t}=P(X>t)$. The exponential is the only continuous memoryless distribution; the geometric is its discrete analogue.

**Minimum of independent exponentials**: if $X_i\sim\mathrm{Exp}(\lambda_i)$ are independent, then $\min_i X_i\sim\mathrm{Exp}\big(\sum_i\lambda_i\big)$. The minimum exceeds $t$ only if every $X_i$ does, so

$$
P\big(\min_i X_i>t\big)=\prod_i e^{-\lambda_i t}=e^{-(\sum_i\lambda_i)t}.
$$

Competing clocks race, and the rates add.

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

## The Normal distribution

$X\sim N(\mu,\sigma^2)$ has density

$$
f_X(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\Big(-\frac{(x-\mu)^2}{2\sigma^2}\Big).
$$

**Convention:** the second parameter is the **variance** $\sigma^2$, not the standard deviation. So $N(0,4)$ has standard deviation 2.

The density is a bell centred at $\mu$. The exponent is minus half the squared number of standard deviations from the mean, so the density drops off very quickly beyond two or three standard deviations.

**Standardise.** $Z=(X-\mu)/\sigma\sim N(0,1)$, whose CDF is written $\Phi$. Every normal probability reduces to $\Phi$:

$$
P(X\le x)=\Phi\Big(\frac{x-\mu}{\sigma}\Big).
$$

For example, if $X\sim N(100,15^2)$ then $P(X\le130)=\Phi(2)\approx0.977$.

About 68%, 95% and 99.7% of the mass lies within 1, 2 and 3 standard deviations of the mean, and $\Phi(1.96)\approx0.975$.

Linear maps stay normal: $aX+b\sim N(a\mu+b,\,a^2\sigma^2)$. The sum of independent normals is normal, with the means added and the variances added.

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
