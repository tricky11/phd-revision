---
id: algo-01
subject: algorithms
order: 1
title: "Asymptotics and solving recurrences"
minutes: 25
summary: "Big-O, Theta, Omega, the Master theorem including the n log n case you could not solve, and recursion trees."
---

## Asymptotic notation

Asymptotic notation compares growth rates while ignoring constant factors and small inputs:
- $f(n)=O(g(n))$ if there are constants $c>0$ and $n_0$ with $f(n)\le c\,g(n)$ for all $n\ge n_0$. This is an upper bound: $f$ grows no faster than $g$.
- $f(n)=\Omega(g(n))$ if $f(n)\ge c\,g(n)$ for all $n\ge n_0$, for some constant $c>0$. This is a lower bound.
- $f(n)=\Theta(g(n))$ if both hold: the same growth rate.

For example, $3n^2+10n=\Theta(n^2)$, and $n=O(n^2)$ but $n\neq\Omega(n^2)$. A useful ladder, slowest growth first: $1,\ \log n,\ \sqrt n,\ n,\ n\log n,\ n^2,\ n^3,\ 2^n,\ n!$. Polynomial factors dominate logs: $n^{0.01}\gg\log^{100}n$.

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

## The Master theorem

**What the recurrence says.** $T(n)=aT(n/b)+f(n)$ describes an algorithm that splits a problem of size $n$ into $a$ subproblems of size $n/b$, solves them recursively, and spends $f(n)$ on dividing and combining.

**Where $n^{\log_b a}$ comes from.** Draw the recursion tree.
- Level $j$ has $a^j$ nodes, each of size $n/b^j$.
- The tree has depth $\log_b n$, so there are $a^{\log_b n}=n^{\log_b a}$ leaves. Swap the base and exponent: both equal $e^{\ln a\,\ln n/\ln b}$.
- So $n^{\log_b a}$ is the total cost of the leaves, and $f(n)$ is the cost at the root.

The Master theorem asks which end of the tree dominates.

For $T(n)=aT(n/b)+f(n)$ with $a\ge1$ and $b>1$, compare $f(n)$ to $n^{\log_b a}$:

1. If $f(n)=O(n^{\log_b a-\varepsilon})$ for some $\varepsilon>0$: $T(n)=\Theta(n^{\log_b a})$ (the leaves dominate).
2. If $f(n)=\Theta(n^{\log_b a}\log^k n)$ with $k\ge0$: $T(n)=\Theta(n^{\log_b a}\log^{k+1}n)$ (every level costs about the same).
3. If $f(n)=\Omega(n^{\log_b a+\varepsilon})$ and $af(n/b)\le cf(n)$ for some $c<1$: $T(n)=\Theta(f(n))$ (the root dominates).

Examples: merge sort $2T(n/2)+n$ gives $\Theta(n\log n)$; binary search $T(n/2)+1$ gives $\Theta(\log n)$; $4T(n/2)+n$ gives $\Theta(n^2)$; $3T(n/2)+n$ gives $\Theta(n^{\log_2 3})$.

**The case you missed.** $T(n)=2T(n/2)+n\log n$: here $n^{\log_b a}=n$ and $f=n\log^1 n$, which is case 2 with $k=1$, so $T(n)=\Theta(n\log^2 n)$. The *simple* textbook Master theorem (with only $k=0$) does not cover it, because $n\log n$ is not polynomially larger than $n$; the extended case 2 or a recursion tree does.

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

## Recursion trees

When the Master theorem does not fit, draw the tree and sum the cost per level. For $T(n)=T(n/3)+T(2n/3)+n$ each level costs at most $n$, the shortest root-to-leaf path has length $\log_3 n$ and the longest $\log_{3/2}n$. So $T(n)=\Theta(n\log n)$. (This is also an instance of the Akra–Bazzi theorem.)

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
