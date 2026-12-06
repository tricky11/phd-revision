---
id: algo-01
subject: algorithms
order: 1
title: "Asymptotics and solving recurrences"
minutes: 25
summary: "Asymptotic notation, the Master theorem including the extended case with logarithmic factors, and recursion trees."
---

## 1.1 Asymptotic notation

Asymptotic notation compares growth rates of functions, disregarding constant factors and small inputs.

**Definition 1.1.** Let $f$ and $g$ be positive functions of $n$.
- $f(n)=O(g(n))$ if there are constants $c>0$ and $n_0$ such that $f(n)\le c\,g(n)$ for all $n\ge n_0$. This is an asymptotic upper bound: $f$ grows no faster than $g$.
- $f(n)=\Omega(g(n))$ if there are constants $c>0$ and $n_0$ such that $f(n)\ge c\,g(n)$ for all $n\ge n_0$. This is an asymptotic lower bound.
- $f(n)=\Theta(g(n))$ if both hold, so that $f$ and $g$ have the same growth rate.

**Examples.**
- $3n^2+10n=\Theta(n^2)$.
- $n=O(n^2)$, but $n\neq\Omega(n^2)$.

**Standard hierarchy.** In increasing order of growth:

$$
1,\ \log n,\ \sqrt n,\ n,\ n\log n,\ n^2,\ n^3,\ 2^n,\ n!.
$$

Any positive power of $n$ eventually dominates any power of $\log n$; for instance $n^{0.01}$ eventually exceeds $\log^{100}n$.

```quiz
type: mcq
q: Which ordering is correct (slowest growing first)?
opt: $n\log n,\ n,\ \log n,\ n^2$
opt*: $\log n,\ n,\ n\log n,\ n^2$
opt: $n,\ \log n,\ n^2,\ n\log n$
opt: $\log n,\ n\log n,\ n,\ n^2$
exp: Logs grow slower than any polynomial, and $n \log n$ sits between $n$ and $n^2$.
diff: 1
tag: asymptotics
```

## 1.2 Divide-and-conquer recurrences

**Interpretation.** The recurrence

$$
T(n)=aT(n/b)+f(n),\qquad a\ge1,\ b>1,
$$

describes an algorithm that divides a problem of size $n$ into $a$ subproblems of size $n/b$, solves them recursively, and spends $f(n)$ on dividing and combining.

**Lemma 1.2 (recursion-tree structure).** In the recursion tree of this recurrence:
- level $j$ contains $a^j$ nodes, each for a subproblem of size $n/b^j$;
- the depth is $\log_b n$;
- the number of leaves is $a^{\log_b n}=n^{\log_b a}$.

The last identity holds because both sides equal $e^{\ln a\,\ln n/\ln b}$.

The quantity $n^{\log_b a}$ is thus the total cost of the leaves, and $f(n)$ is the cost at the root. The Master theorem determines which end of the tree dominates.

## 1.3 The Master theorem

**Theorem 1.3 (Master theorem).** Let $T(n)=aT(n/b)+f(n)$ with $a\ge1$ and $b>1$, and compare $f(n)$ with $n^{\log_b a}$.

1. If $f(n)=O(n^{\log_b a-\varepsilon})$ for some $\varepsilon>0$, then $T(n)=\Theta(n^{\log_b a})$. The leaves dominate.
2. If $f(n)=\Theta(n^{\log_b a}\log^k n)$ for some $k\ge0$, then $T(n)=\Theta(n^{\log_b a}\log^{k+1}n)$. Every level contributes about equally.
3. If $f(n)=\Omega(n^{\log_b a+\varepsilon})$ for some $\varepsilon>0$, and $af(n/b)\le cf(n)$ for some $c<1$ and all large $n$, then $T(n)=\Theta(f(n))$. The root dominates.

**Example 1.4.**

| Recurrence | $n^{\log_b a}$ | Case | Solution |
| --- | --- | --- | --- |
| $2T(n/2)+n$ (merge sort) | $n$ | 2, $k=0$ | $\Theta(n\log n)$ |
| $T(n/2)+1$ (binary search) | $1$ | 2, $k=0$ | $\Theta(\log n)$ |
| $4T(n/2)+n$ | $n^2$ | 1 | $\Theta(n^2)$ |
| $3T(n/2)+n$ | $n^{\log_2 3}$ | 1 | $\Theta(n^{\log_2 3})$ |

**Example 1.5 (logarithmic factor).** Consider $T(n)=2T(n/2)+n\log n$. Here $n^{\log_b a}=n$ and $f(n)=n\log^1 n$, so case 2 applies with $k=1$, and

$$
T(n)=\Theta(n\log^2 n).
$$

**Remark.** Many textbooks state case 2 only for $k=0$. That restricted form does not cover Example 1.5, because $n\log n$ is larger than $n$ but not *polynomially* larger, so case 3 does not apply either. The extended case 2 above, or a direct recursion-tree argument, resolves it.

```quiz
type: mcq
q: Solve $T(n)=4T(n/2)+n$.
opt: $\Theta(n)$
opt: $\Theta(n\log n)$
opt*: $\Theta(n^2)$
opt: $\Theta(n^2\log n)$
exp: $n^{\log_{2} 4} = n^2$ and $f(n) = n$ is polynomially smaller, so case 1.
diff: 1
tag: master
```

```quiz
type: mcq
q: Solve $T(n)=2T(n/2)+n\log n$.
opt: $\Theta(n\log n)$
opt*: $\Theta(n\log^2 n)$
opt: $\Theta(n^2)$
opt: $\Theta(n)$
exp: Extended case 2 with $k=1$: $\log n$ levels, each costing roughly $n \log n$. Total $n \log^2 n$.
diff: 3
tag: master
```

```quiz
type: fill
q: For $T(n)=aT(n/b)+f(n)$, the critical function is $n$ raised to the power {{e}}. If $f$ is polynomially larger (plus the regularity condition) the answer is $\Theta$ of {{f}}.
blank: e | log_b a | \log_b a
blank: f | f(n) | f
exp: Compare $f(n)$ to $n^{\log_{b} a}$; when $f$ wins polynomially, the root dominates.
diff: 2
tag: master
```

## 1.4 Recursion trees

When the Master theorem does not apply, the recursion tree can be summed directly, level by level.

**Example 1.6.** Let $T(n)=T(n/3)+T(2n/3)+n$.
- The subproblem sizes on each level sum to at most $n$, so each level costs at most $n$.
- The shortest root-to-leaf path has length $\log_3 n$, and the longest has length $\log_{3/2}n$.
- Both are $\Theta(\log n)$, so $T(n)=\Theta(n\log n)$.

This recurrence is also covered by the Akra–Bazzi theorem, which generalises the Master theorem to unequal subproblem sizes.

```quiz
type: explain
q: Solve $T(n)=T(n/3)+T(2n/3)+n$ using a recursion tree.
model: Each level of the recursion tree splits the problem into pieces whose sizes add up to $n$, so the work per level is at most $n$. The tree has depth between $\log_3 n$ (shortest path, always taking $n/3$) and $\log_{3/2} n$ (longest path, always taking $2n/3$), both $\Theta(\log n)$. Total work is therefore $O(n \log n)$, and since the top $\log_{3} n$ levels are full, it is also $\Omega(n \log n)$. So $T(n)=\Theta(n \log n)$.
rubric: Observes that the work per level is about $n$
rubric: Bounds the depth between $\log_{3} n$ and $\log_{3/2} n$
rubric: Concludes $\Theta(n \log n)$
diff: 3
tag: recursion-tree
```

```cards
front: Master theorem comparison
back: Compare $f(n)$ with $n^{\log_{b} a}$: smaller poly $\to$ leaves dominate; equal (times $\log^k$) $\to$ multiply by a $\log$ factor; larger poly $\to$ root dominates.
front: $2T(n/2)+n \log n$
back: $\Theta(n \log^2 n)$ (case 2 with $k=1$).
front: When Master theorem fails
back: Draw the recursion tree, sum per level, bound the depth.
front: Karatsuba / Strassen recurrences
back: $3T(n/2)+n = \Theta(n^{\log_{2} 3})$; $7T(n/2)+n^2 = \Theta(n^{\log_{2} 7})$.
```
