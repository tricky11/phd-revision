---
id: prob-01
subject: probability
order: 1
title: "Axioms, conditioning, Bayes, independence"
minutes: 25
summary: "The foundations: axioms, conditional probability, total probability, Bayes' rule and what independence really means."
---

## The axioms and what follows

A probability model is a sample space $\Omega$, a collection of events, and a function $P$ with three axioms: $P(A)\ge 0$; $P(\Omega)=1$; and for disjoint events $P(\bigcup_i A_i)=\sum_i P(A_i)$ (countable additivity).

Everything else is a consequence:

- $P(A^c)=1-P(A)$ and $P(\emptyset)=0$.
- Monotonicity: $A\subseteq B \Rightarrow P(A)\le P(B)$.
- Inclusion–exclusion: $P(A\cup B)=P(A)+P(B)-P(A\cap B)$.
- Union bound: $P(\bigcup_i A_i)\le\sum_i P(A_i)$ (no independence needed).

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

## Conditional probability, total probability, Bayes

For $P(B)>0$: $P(A\mid B)=\dfrac{P(A\cap B)}{P(B)}$. Conditioning restricts the sample space to $B$ and renormalises. We are told $B$ happened, so outcomes outside $B$ are impossible. Of what is left, the fraction where $A$ also happens is $P(A\cap B)/P(B)$. Rearranged, this is the multiplication rule $P(A\cap B)=P(A\mid B)P(B)$.

If $B_1,\dots,B_k$ partition $\Omega$ (they are disjoint and together cover every outcome, like "sick" and "healthy"), then the **law of total probability** says $P(A)=\sum_i P(A\mid B_i)P(B_i)$, and **Bayes' rule** says

$$
P(B_j\mid A)=\frac{P(A\mid B_j)P(B_j)}{\sum_i P(A\mid B_i)P(B_i)}.
$$

**What the pieces mean.**
- $P(B_j)$ is the **prior**: how plausible the explanation $B_j$ was before seeing the evidence $A$.
- $P(A\mid B_j)$ is the **likelihood**: how well $B_j$ predicts the evidence.
- $P(B_j\mid A)$ is the **posterior**.
- The denominator is $P(A)$, from total probability. It just rescales so the posteriors add to 1.

In words: posterior $\propto$ likelihood $\times$ prior.

Worked example: a disease has prevalence 1%. A test is positive for 99% of the sick and for 5% of the healthy. Then

$$
P(+)=0.99\cdot0.01+0.05\cdot0.99=0.0594,\qquad P(\text{sick}\mid +)=\frac{0.0099}{0.0594}\approx 0.167.
$$

**The same calculation with counts**, which is the easiest way to explain it out loud. Out of 10,000 people:
- 100 are sick, and 99 of them test positive.
- 9,900 are healthy, and 5% of them, 495, test positive anyway.

Of the $99+495=594$ positives only 99 are sick, about one in six. A positive test is mostly a false alarm because the healthy group is so much larger.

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

## Independence

Events are **independent** if $P(A\cap B)=P(A)P(B)$, equivalently $P(A\mid B)=P(A)$ when $P(B)>0$. Three or more events are **mutually independent** if every sub-collection factorises; pairwise independence is weaker. Events can be **conditionally independent** given $C$ ($P(A\cap B\mid C)=P(A\mid C)P(B\mid C)$) without being independent, and vice versa.

Classic traps: disjoint events with positive probabilities are never independent (the intersection is empty, so the product rule fails), and independence is not about causation.

Example of pairwise-but-not-mutual: toss two fair coins; let $A$ = first is heads, $B$ = second is heads, $C$ = both tosses agree. Each event has probability $\tfrac12$ and each pair is independent: $P(A\cap B)=P(A\cap C)=P(B\cap C)=\tfrac14=\tfrac12\cdot\tfrac12$. Yet $A\cap B$ forces $C$, so $P(A\cap B\cap C)=\tfrac14\ne\tfrac18$. Knowing two of the events determines the third.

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
