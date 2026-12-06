---
id: algo-03
subject: algorithms
order: 3
title: "Divide and conquer"
minutes: 25
summary: "The divide-and-conquer pattern and its recurrences: merge sort, counting inversions, Karatsuba multiplication, Strassen's algorithm, closest pair, and linear-time selection."
---

## 3.1 The divide-and-conquer paradigm

A *divide-and-conquer* algorithm divides an instance into smaller instances of the same problem, solves them recursively, and combines their solutions. Its running time satisfies a recurrence

$$
T(n)=aT(n/b)+f(n),
$$

where $f(n)$ is the cost of dividing and combining (Section 1.3). The central design problem is usually to make the combine step inexpensive.

## 3.2 Standard examples

**Merge sort.** $T(n)=2T(n/2)+n=\Theta(n\log n)$.

**Counting inversions.** An *inversion* is a pair $i<j$ with $A[i]>A[j]$. The count is obtained as a by-product of merge sort. While two sorted halves are merged, whenever an element of the right half is output ahead of the $r$ elements remaining in the left half, it forms an inversion with each of them, so $r$ is added to the count. The running time is $\Theta(n\log n)$.

**Karatsuba multiplication.** Two $n$-digit numbers can be multiplied with three recursive multiplications of half-length numbers instead of four.
- Write $x=a\cdot10^{n/2}+b$ and $y=c\cdot10^{n/2}+d$. Then

  $$
  xy=ac\cdot10^{n}+(ad+bc)\cdot10^{n/2}+bd.
  $$

- The middle coefficient requires no product of its own, since

  $$
  ad+bc=(a+b)(c+d)-ac-bd.
  $$

- Three products therefore suffice: $ac$, $bd$ and $(a+b)(c+d)$. This gives $T(n)=3T(n/2)+O(n)=\Theta(n^{\log_2 3})\approx n^{1.585}$.

**Strassen's algorithm.** Two $n\times n$ matrices are multiplied using seven products of half-size matrices instead of eight: $T(n)=7T(n/2)+O(n^2)=\Theta(n^{\log_2 7})\approx n^{2.81}$.

**Closest pair of points.** Split the points in the plane by $x$-coordinate, recurse on each half, then examine a narrow strip around the dividing line. Only a constant number of neighbours per strip point need checking, so the total time is $O(n\log n)$.

```quiz
type: mcq
q: Karatsuba's algorithm achieves $\Theta(n^{\log_2 3})$ by
opt: Using FFT
opt*: Replacing four half-size multiplications by three
opt: Sorting the digits
opt: Using randomisation
exp: Computing $(a+b)(c+d)$ and subtracting $ac$ and $bd$ gives the middle term with one extra multiplication instead of two.
diff: 1
tag: karatsuba
```

```quiz
type: fill
q: Counting inversions with merge sort runs in time $\Theta({{t}})$; the key is counting inversions {{w}} the merge step.
blank: t | n log n | n\log n
blank: w | during | in | inside
exp: Each element moved from the right half jumps over all remaining left-half elements, which are the inversions it forms.
diff: 2
tag: inversions
```

```quiz
type: numeric
q: Matrix multiplication: how many half-size multiplications does Strassen use per recursion level (instead of 8)?
ans: 7
tol: 0.001
exp: Seven, giving $T(n)=7T(n/2)+O(n^2)=\Theta(n^{\log_{2} 7})$.
diff: 1
tag: strassen
```

## 3.3 Selection in linear time

**Problem 3.1.** Given $n$ elements and an integer $k$, find the $k$-th smallest.

**Quickselect** chooses a pivot, partitions the input around it, and recurses on the side containing the $k$-th element. With a random pivot the expected time is $O(n)$, but the worst case is $O(n^2)$.

**Algorithm 3.2 (median of medians).** This algorithm guarantees a good pivot.
1. Divide the input into groups of 5 and find the median of each group.
2. Recursively find the median $m$ of these $n/5$ medians, at cost $T(n/5)$.
3. Partition around $m$ and recurse on the appropriate side.

**Lemma 3.3.** At least $\tfrac{3n}{10}$ elements are at most $m$, and at least $\tfrac{3n}{10}$ are at least $m$.

*Proof.* Half of the $n/5$ group medians are at most $m$. Each of these medians has two further elements of its group below it, so at least $3\cdot\tfrac{n}{10}=\tfrac{3n}{10}$ elements are at most $m$. The other bound is symmetric. $\square$

**Theorem 3.4.** Median of medians runs in $O(n)$ time in the worst case.

*Proof.* By Lemma 3.3 the recursive call in step 3 is on at most $\tfrac{7n}{10}$ elements, so

$$
T(n)\le T(n/5)+T(7n/10)+cn.
$$

Since $\tfrac15+\tfrac7{10}=\tfrac9{10}<1$, the total work on each level of the recursion tree is at most $\tfrac9{10}$ of the work on the level above. The total is a geometric series dominated by its first term, so $T(n)=O(n)$. $\square$

```quiz
type: mcq
q: Why does the median-of-medians recurrence $T(n)\le T(n/5)+T(7n/10)+cn$ solve to $O(n)$?
opt: Because the two subproblems have equal size
opt*: Because $\tfrac15+\tfrac7{10}<1$, so the total size shrinks geometrically each level
opt: Because it uses randomisation
opt: Because the combine step is free
exp: The total work forms a geometric series with ratio $\tfrac{9}{10}$ dominated by the $cn$ term at the top.
diff: 3
tag: selection
```

```quiz
type: explain
q: Compare quickselect and median of medians. When would you use each?
model: Quickselect picks a random pivot, partitions, and recurses into the one side that contains the target rank; its expected time is $O(n)$ but the worst case is $O(n^2)$. Median of medians chooses a pivot guaranteed to be between the 30th and 70th percentile, which gives a worst-case $O(n)$ bound, but with a large constant. In practice quickselect (often with a random or median-of-three pivot) is used, and median of medians is used where a worst-case guarantee matters.
rubric: States expected $O(n)$ and worst-case $O(n^2)$ for quickselect
rubric: Explains the guaranteed good pivot in median of medians and its $O(n)$ bound
rubric: Mentions the practical trade-off (constants)
diff: 3
tag: selection
```

```cards
front: Merge sort recurrence
back: $T(n)=2T(n/2)+n = \Theta(n \log n)$.
front: Karatsuba
back: Three half-size multiplications: $\Theta(n^{\log_{2} 3}) \approx n^{1.585}$.
front: Counting inversions
back: Modify merge: each right-half element output counts the remaining left-half elements. $O(n \log n)$.
front: Median of medians
back: Pivot guaranteed to discard $\ge 30\%$; $T(n)\le T(n/5)+T(7n/10)+cn = O(n)$.
```
