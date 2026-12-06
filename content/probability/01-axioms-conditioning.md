---
id: prob-01
subject: probability
order: 1
title: "Axioms, conditioning, Bayes, independence"
minutes: 25
summary: "Probability spaces and the Kolmogorov axioms, their elementary consequences, conditional probability, the law of total probability, Bayes' rule, and independence of events."
---

## 1.1 Probability spaces and the axioms

**Definition 1.1 (probability space).** A *probability space* consists of:
- a *sample space* $\Omega$, the set of all possible outcomes;
- a collection of subsets of $\Omega$ called *events*;
- a *probability measure* $P$, which assigns a number to each event.

**The Kolmogorov axioms.** $P$ satisfies:
1. *Non-negativity:* $P(A)\ge 0$ for every event $A$.
2. *Normalisation:* $P(\Omega)=1$.
3. *Countable additivity:* if $A_1,A_2,\dots$ are pairwise disjoint, then $P\big(\bigcup_i A_i\big)=\sum_i P(A_i)$.

**Proposition 1.2 (elementary consequences).** For all events $A$, $B$ and $A_1,A_2,\dots$:
- $P(A^c)=1-P(A)$, and $P(\emptyset)=0$.
- *Monotonicity:* if $A\subseteq B$, then $P(A)\le P(B)$.
- *Inclusion–exclusion:* $P(A\cup B)=P(A)+P(B)-P(A\cap B)$.
- *Union bound (Boole's inequality):* $P\big(\bigcup_i A_i\big)\le\sum_i P(A_i)$. No independence assumption is needed.

*Proof sketch.* Each identity follows from additivity applied to a disjoint decomposition.
- $\Omega=A\cup A^c$ gives the complement rule.
- $B=A\cup(B\setminus A)$ gives monotonicity.
- $A\cup B=A\cup(B\setminus A)$, together with $B=(A\cap B)\cup(B\setminus A)$, gives inclusion–exclusion. $\square$

```quiz
type: mcq
q: Which of the following is NOT one of the three axioms of probability?
opt: $P(A)\ge 0$ for every event $A$
opt: $P(\Omega)=1$
opt*: $P(A\cap B)=P(A)P(B)$ for all events $A,B$
opt: $P(A\cup B)=P(A)+P(B)$ for disjoint $A,B$
exp: The product rule is independence, which is a property of particular events, not an axiom.
diff: 1
tag: axioms
```

```quiz
type: numeric
q: $P(A)=0.5$, $P(B)=0.4$ and $P(A\cap B)=0.2$. Find $P(A\cup B)$.
ans: 0.7
tol: 0.001
exp: Inclusion-exclusion: $0.5 + 0.4 - 0.2 = 0.7$.
diff: 1
tag: axioms
```

```quiz
type: fill
q: By additivity, $P(A^c)=1-{{x}}$, and for any events $P(A\cup B)\le P(A)+{{y}}$.
blank: x | P(A) | P(A)
blank: y | P(B) | P(B)
exp: The complement rule and the union bound.
diff: 1
tag: axioms
```

## 1.2 Conditional probability

**Definition 1.3.** For events $A$, $B$ with $P(B)>0$, the *conditional probability of $A$ given $B$* is

$$
P(A\mid B)=\frac{P(A\cap B)}{P(B)}.
$$

Conditioning on $B$ restricts the sample space to $B$ and renormalises. Outcomes outside $B$ receive probability zero, and the conditional probability of $A$ is the proportion of $B$'s probability that lies in $A$.

Rearranging the definition gives the *multiplication rule*

$$
P(A\cap B)=P(A\mid B)\,P(B).
$$

## 1.3 Total probability and Bayes' rule

A collection $B_1,\dots,B_k$ of events is a *partition* of $\Omega$ if the events are pairwise disjoint and $\bigcup_i B_i=\Omega$.

**Theorem 1.4 (law of total probability).** If $B_1,\dots,B_k$ partition $\Omega$ and each $P(B_i)>0$, then

$$
P(A)=\sum_{i=1}^k P(A\mid B_i)\,P(B_i).
$$

**Theorem 1.5 (Bayes' rule).** Under the same assumptions, and if $P(A)>0$,

$$
P(B_j\mid A)=\frac{P(A\mid B_j)\,P(B_j)}{\sum_{i=1}^k P(A\mid B_i)\,P(B_i)}.
$$

**Terminology.**
- $P(B_j)$ is the *prior* probability of $B_j$.
- $P(A\mid B_j)$ is the *likelihood* of the evidence $A$ under $B_j$.
- $P(B_j\mid A)$ is the *posterior* probability.

The denominator equals $P(A)$ by Theorem 1.4 and serves only to normalise. In short: posterior $\propto$ likelihood $\times$ prior.

**Example 1.6 (diagnostic testing).** A disease has prevalence $0.01$. A test is positive with probability $0.99$ for a diseased person (the *sensitivity*), and with probability $0.05$ for a healthy person (the *false-positive rate*). Then

$$
P(+)=0.99\cdot0.01+0.05\cdot0.99=0.0594,\qquad P(\text{sick}\mid +)=\frac{0.0099}{0.0594}\approx 0.167.
$$

The same computation can be phrased in natural frequencies. In a population of 10,000:
- 100 people are diseased, of whom 99 test positive;
- 9,900 are healthy, of whom 495 test positive.

Only 99 of the 594 positives are diseased. The posterior is small because the healthy group, and hence the number of false positives, is large compared with the diseased group. This is the *base-rate effect*.

```quiz
type: numeric
q: Prevalence 1%, sensitivity 99%, false-positive rate 5%. Compute $P(\text{sick}\mid +)$ (give 3 decimals).
ans: 0.167
tol: 0.003
exp: $0.0099 / (0.0099 + 0.0495) = 1/6 = 0.1667$.
diff: 2
tag: bayes
```

```quiz
type: mcq
q: A family has two children. Given that at least one is a boy, the probability that both are boys is:
opt: $\tfrac{1}{2}$
opt*: $\tfrac{1}{3}$
opt: $\tfrac{1}{4}$
opt: $\tfrac{2}{3}$
exp: Equally likely outcomes BB, BG, GB remain once GG is removed, so $\tfrac{1}{3}$. If you are told the OLDER child is a boy, only BB and BG remain and the answer is $\tfrac{1}{2}$. Different conditioning events carry different information.
diff: 2
tag: conditioning
```

```quiz
type: explain
q: Why do "at least one is a boy" and "the older one is a boy" give different answers? Answer in two or three sentences.
model: The first event rules out only GG and leaves BB, BG, GB, so BB has probability $\tfrac{1}{3}$. The second event pins down a specific child, ruling out GB as well, leaving BB and BG, so the probability is $\tfrac{1}{2}$. Conditioning removes outcomes inconsistent with the information, and the two statements remove different sets of outcomes.
rubric: Lists the remaining sample space in each case
rubric: Says the information in the two statements is different
diff: 2
tag: conditioning
```

## 1.4 Independence

**Definition 1.7.** Events $A$ and $B$ are *independent* if $P(A\cap B)=P(A)\,P(B)$. When $P(B)>0$ this is equivalent to $P(A\mid B)=P(A)$: knowing that $B$ occurred does not change the probability of $A$.

**Definition 1.8.** Events $A_1,\dots,A_n$ are *mutually independent* if

$$
P\Big(\bigcap_{i\in S}A_i\Big)=\prod_{i\in S}P(A_i)\quad\text{for every subset } S\subseteq\{1,\dots,n\}.
$$

They are *pairwise independent* if this holds for every subset $S$ with two elements. Pairwise independence is strictly weaker than mutual independence.

**Definition 1.9.** $A$ and $B$ are *conditionally independent given $C$* if $P(A\cap B\mid C)=P(A\mid C)\,P(B\mid C)$. Conditional independence neither implies nor is implied by independence.

**Remarks.**
- *Disjoint events are dependent.* If $A$ and $B$ are disjoint with $P(A),P(B)>0$, then $P(A\cap B)=0\ne P(A)\,P(B)$. Occurrence of one excludes the other.
- *Independence is not causation.* Independence is a property of the probability measure, not of any causal mechanism.

**Example 1.10 (pairwise but not mutually independent).** Toss two fair coins independently. Let $A$ be the event that the first coin shows heads, $B$ that the second shows heads, and $C$ that the two coins agree.
- Each event has probability $\tfrac12$.
- Each pair is independent: $P(A\cap B)=P(A\cap C)=P(B\cap C)=\tfrac14$.
- However $A\cap B\subseteq C$, so $P(A\cap B\cap C)=\tfrac14\ne\tfrac18$. Any two of the events determine the third.

```quiz
type: tf
q: Two events with positive probability that are disjoint can still be independent.
ans: false
exp: If $A$ and $B$ are disjoint then $P(A\cap B)=0$, which differs from $P(A)P(B)>0$, so they are dependent (knowing one occurred tells you the other did not).
diff: 1
tag: independence
```

```quiz
type: mcq
q: Toss two fair coins independently. Let $A$ = the first coin is heads, $B$ = the second coin is heads, and $C$ = the two coins show the same face. Which statement is correct?
opt: $A$, $B$, $C$ are mutually independent
opt*: $A$, $B$, $C$ are pairwise independent but not mutually independent
opt: No two of them are independent
opt: Only $A$ and $B$ are independent
exp: Every pair has probability $1/4=(1/2)(1/2)$, but $P(A\cap B\cap C)=\tfrac14$, not $\tfrac18$.
diff: 3
tag: independence
```

```cards
front: Three axioms of probability
back: Non-negativity; $P(\Omega)=1$; countable additivity for disjoint events.
front: Bayes' rule
back: $P(B\mid A)=P(A\mid B)P(B)/P(A)$, with $P(A)$ from total probability over a partition.
front: Independence of $A$ and $B$
back: $P(A\cap B)=P(A)P(B)$, equivalently $P(A\mid B)=P(A)$. Not the same as disjoint.
front: Pairwise vs mutual independence
back: Mutual needs every sub-collection to factorise; pairwise only needs pairs.
```
