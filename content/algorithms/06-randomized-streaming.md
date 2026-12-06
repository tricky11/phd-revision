---
id: algo-06
subject: algorithms
order: 6
title: "Randomized and streaming algorithms"
minutes: 30
summary: "Las Vegas and Monte Carlo algorithms, the analysis of randomized quicksort, Karger's minimum-cut algorithm, and streaming algorithms: reservoir sampling, Misra–Gries, Count-Min and distinct-element estimation."
---

## 6.1 Las Vegas and Monte Carlo algorithms

**Definition 6.1.**
- A *Las Vegas* algorithm always returns a correct answer; its running time is random. Randomized quicksort is an example.
- A *Monte Carlo* algorithm runs within a fixed time bound but may return an incorrect answer with small probability. Karger's minimum-cut algorithm is an example.

For a Monte Carlo algorithm with one-sided error, independent repetition reduces the failure probability exponentially in the number of repetitions.

## 6.2 Randomized quicksort

Randomized quicksort chooses each pivot uniformly at random from the current subarray. Let $z_1<z_2<\dots<z_n$ denote the elements in sorted order, so that $z_i$ has rank $i$.

**Lemma 6.2.** For $i<j$,

$$
P(z_i\text{ and }z_j\text{ are compared})=\frac{2}{j-i+1}.
$$

*Proof.* Consider the block $z_i,z_{i+1},\dots,z_j$ of $j-i+1$ elements.
- Until a pivot is chosen from this block, the whole block remains within one subarray.
- If the first pivot chosen from the block is $z_i$ or $z_j$, the two elements are compared, since every element is compared with the pivot.
- If it is any element strictly between them, they are sent to different subarrays and are never compared.

Each element of the block is equally likely to be the first pivot chosen from it, so the probability is $2/(j-i+1)$. $\square$

**Theorem 6.3.** The expected number of comparisons made by randomized quicksort is at most $2nH_n\approx 1.39\,n\log_2 n$, where $H_n=1+\tfrac12+\dots+\tfrac1n\approx\ln n$ is the $n$-th harmonic number.

*Proof.* Let $I_{ij}$ indicate that $z_i$ and $z_j$ are compared. The number of comparisons is $\sum_{i<j}I_{ij}$. By linearity of expectation and Lemma 6.2,

$$
E[\text{comparisons}]=\sum_{i<j}\frac{2}{j-i+1}\le 2n\,H_n\approx2n\ln n. \qquad\square
$$

The proof is an instance of the *indicator-variable method*: express a count as a sum of indicators and apply linearity of expectation, which requires no independence.

## 6.3 Karger's minimum-cut algorithm

**Algorithm 6.4 (Karger's contraction).** Repeatedly choose an edge uniformly at random and contract it, merging its endpoints into a single vertex and discarding self-loops. Stop when two vertices remain; the edges between them form a cut.

**Theorem 6.5.**
- A single run returns a given minimum cut with probability at least $\dfrac{2}{n(n-1)}$.
- Consequently, $\binom n2\ln n$ independent runs all fail with probability at most $1/n$.

```quiz
type: mcq
q: Randomized quicksort is a
opt*: Las Vegas algorithm: always correct, random running time
opt: Monte Carlo algorithm: bounded time, may be wrong
opt: Approximation algorithm
opt: Deterministic algorithm
exp: The output is always a correctly sorted array; only the number of comparisons is random.
diff: 1
tag: randomized
```

```quiz
type: fill
q: In randomized quicksort, the elements of rank $i<j$ are compared with probability {{p}}, so the expected comparison count is about {{c}}.
blank: p | 2/(j-i+1) | 2/(j - i + 1)
blank: c | 2n ln n | 2 n ln n | 1.39 n log n | 1.39 n log2 n
exp: They are compared iff one of them is the first pivot among the $j-i+1$ elements between them.
diff: 3
tag: quicksort
```

```quiz
type: tf
q: Karger's algorithm returns a minimum cut with probability 1 in a single run.
ans: false
exp: One run succeeds with probability at least $2/(n(n-1))$; you repeat it about $n^2 \ln n$ times to get high probability.
diff: 1
tag: karger
```

## 6.4 The streaming model

In the *streaming model*, the input arrives as a sequence of $n$ items that may be read once, in order, using memory far smaller than $n$.

## 6.5 Reservoir sampling

**Algorithm 6.6.** To maintain a uniform random sample of size $k$ from a stream of unknown length:
- store the first $k$ items in the reservoir;
- for item $i>k$, with probability $k/i$ replace a uniformly chosen reservoir item by item $i$.

**Theorem 6.7.** After $n$ items, each item is in the reservoir with probability exactly $k/n$.

*Proof.* Consider item $i>k$.
- It enters the reservoir with probability $k/i$.
- At each later step $j$ it is evicted with probability $\frac kj\cdot\frac1k=\frac1j$.
- It therefore survives to the end with probability

  $$
  \frac{k}{i}\prod_{j=i+1}^n\frac{j-1}{j}=\frac ki\cdot\frac in=\frac kn.
  $$

For $i\le k$ the same product starting from $j=k+1$ gives $\frac kn$. $\square$

## 6.6 Frequency estimation

**Algorithm 6.8 (Misra–Gries heavy hitters).** Maintain at most $k-1$ counters, each attached to an item.
- If the arriving item has a counter, increment it.
- Otherwise, if fewer than $k-1$ counters are in use, start a counter for it at $1$.
- Otherwise, decrement every counter and discard those that reach zero.

**Guarantee.** Every item with frequency greater than $n/k$ retains a counter at the end, and every count underestimates the true frequency by at most $n/k$.

**Algorithm 6.9 (Count-Min sketch).** Maintain a $d\times w$ array of counters and $d$ hash functions, one per row. For each arriving item, increment one counter in each row, at the position given by that row's hash. The estimate of an item's frequency is the minimum of its $d$ counters.

**Guarantee.** The estimate never underestimates. With $w=\lceil e/\varepsilon\rceil$ and $d=\lceil\ln(1/\delta)\rceil$, it overestimates by at most $\varepsilon n$ with probability at least $1-\delta$.

## 6.7 Distinct elements

The Flajolet–Martin algorithm and its refinement HyperLogLog estimate the number of distinct items. Each item is hashed, and the maximum number of leading zeros observed among the hash values serves as a logarithmic estimate of the cardinality. Each register needs only $O(\log\log n)$ bits.

```quiz
type: mcq
q: With reservoir sampling of size $k$, after $n$ stream items, each item is in the reservoir with probability
opt: $1/n$
opt*: $k/n$
opt: $k/2$
opt: $1/k$
exp: Item $i$ enters with probability $k/i$ and then survives each later step with probability $1 - 1/j$; the product telescopes to $k/n$.
diff: 2
tag: reservoir
```

```quiz
type: mcq
q: Misra–Gries with $k-1$ counters guarantees that
opt: Every item is counted exactly
opt*: Every item with frequency greater than $n/k$ is among the stored items
opt: Only the most frequent item is stored
opt: The sketch uses $O(n)$ space
exp: Each decrement-all event removes $k$ distinct items' worth of count, so at most $n/k$ decrements occur.
diff: 3
tag: misra-gries
```

```quiz
type: explain
q: Design a one-pass algorithm to find all items that make up more than 1% of a huge stream using little memory. State the memory and the guarantee.
model: Use Misra-Gries with $k = 100$, that is 99 counters. For each item: if it has a counter, increment it; else if a counter is free, start it at 1; otherwise decrement every counter and drop zeros. Any item with frequency above $n/100$ is guaranteed to remain in the table at the end, and its stored count under-estimates the true count by at most $n/100$. A second pass (or a Count-Min sketch) can verify candidates and remove false positives. Memory is $O(k)$ counters, independent of $n$.
rubric: Chooses Misra-Gries (or Count-Min) with $k$ about 100
rubric: Describes the increment, start, and decrement-all rules
rubric: States the guarantee (freq $> n/k$ retained, error at most $n/k$) and $O(k)$ memory
diff: 3
tag: heavy-hitters
```

```cards
front: Las Vegas vs Monte Carlo
back: Las Vegas: always correct, random time. Monte Carlo: fixed time, may err with small probability.
front: Expected comparisons in randomized quicksort
back: About $2n\ln n$; the elements of ranks $i<j$ are compared with probability $\frac{2}{j-i+1}$.
front: Karger min cut
back: Contract random edges; success $\ge 2/(n(n-1))$; repeat $\approx n^2 \ln n$ times.
front: Reservoir sampling
back: Replace with probability $k/i$ for item $i$; each item ends up with probability $k/n$.
front: Count-Min sketch
back: $d\times w$ counters; estimate $=\min$ over rows; over-estimates by at most $\varepsilon n$ with probability $1-\delta$.
```
