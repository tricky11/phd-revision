---
id: algo-06
subject: algorithms
order: 6
title: "Randomized and streaming algorithms"
minutes: 30
summary: "Las Vegas versus Monte Carlo, randomized quicksort, Karger's min cut, then reservoir sampling, Misra-Gries and Count-Min."
---

## Randomized algorithms

A **Las Vegas** algorithm always returns a correct answer and its running time is random (randomized quicksort). A **Monte Carlo** algorithm runs in bounded time but may return a wrong answer with small probability (Karger's min cut); repeating independently drives the error down exponentially.

**Randomized quicksort.** Let $z_1<z_2<\dots<z_n$ be the elements in sorted order, so $z_i$ is the element of rank $i$.

**When are two elements compared?** Consider the block $z_i,z_{i+1},\dots,z_j$, which has $j-i+1$ elements.
- As long as no pivot has been chosen from this block, all of it stays together in one subarray.
- The first pivot chosen from the block decides the matter. If it is $z_i$ or $z_j$, the two are compared (every element is compared with the pivot).
- If it is any element strictly between them, they are sent to different sides and never compared.
- Each element of the block is equally likely to be that first pivot, so

  $$
  P(z_i\text{ and }z_j\text{ are compared})=\frac{2}{j-i+1}.
  $$

**Counting.** Let $I_{ij}$ indicate that $z_i$ and $z_j$ are compared. By linearity of expectation,

$$
E[\text{comparisons}]=\sum_{i<j}\frac{2}{j-i+1}\le 2n\,H_n\approx2n\ln n\approx1.39\,n\log_2n,
$$

where $H_n=1+\tfrac12+\dots+\tfrac1n\approx\ln n$ is the $n$-th harmonic number. This is the indicator-variable method again.

**Karger's contraction**: repeatedly contract a uniformly random edge until two super-vertices remain; the surviving edges form a cut. One run returns a fixed minimum cut with probability at least $\frac{2}{n(n-1)}$; running $\binom n2\ln n$ times independently fails with probability at most $1/n$.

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

## Streaming algorithms

Model: one pass over a huge stream with memory far smaller than the input.

- **Reservoir sampling** (uniform sample of size $k$ from a stream of unknown length): keep the first $k$ items. For item $i>k$, with probability $k/i$ let it replace a uniformly random reservoir item. After $n$ items, each item is in the reservoir with probability exactly $k/n$.
  - Item $i$ enters with probability $k/i$.
  - At each later step $j$ it is evicted with probability $\frac kj\cdot\frac1k=\frac1j$.
  - So it survives with probability $\frac{k}{i}\prod_{j=i+1}^n\frac{j-1}{j}=\frac ki\cdot\frac in=\frac kn$.
- **Misra–Gries** (heavy hitters): keep $k-1$ counters. On an item with a counter, increment; if free counter exists, start one; otherwise decrement all counters. Any item with frequency $>n/k$ survives, and counts under-estimate by at most $n/k$.
- **Count-Min sketch**: a $d\times w$ array of counters with $d$ hash functions; on each item increment one counter per row; estimate is the minimum over rows. It never under-estimates, and with $w=\lceil e/\varepsilon\rceil$, $d=\lceil\ln(1/\delta)\rceil$ the over-estimate is at most $\varepsilon n$ with probability $\ge1-\delta$.
- **Distinct elements**: Flajolet–Martin / HyperLogLog hash items and use the maximum number of leading zeros as a cardinality estimate, using $O(\log\log n)$ bits per register.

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
