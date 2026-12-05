---
id: algo-03
subject: algorithms
order: 3
title: "Divide and conquer"
minutes: 25
summary: "Merge sort, counting inversions, Karatsuba, linear-time selection: divide, solve, combine, and read off the recurrence."
---

## The pattern

Divide into smaller instances, solve recursively, combine. The running time is a recurrence $T(n)=aT(n/b)+f(n)$ where $f(n)$ is the divide plus combine cost. The hard part of a design is making the combine step cheap.

- **Merge sort**: $2T(n/2)+n=\Theta(n\log n)$.
- **Counting inversions**: piggy-back on merge sort. While merging two sorted halves, each time an element from the right half is output before the remaining $r$ elements of the left half, add $r$ inversions. $\Theta(n\log n)$.
- **Karatsuba**: multiply $n$-digit numbers with 3 recursive multiplications of half-size numbers instead of 4: $T(n)=3T(n/2)+n=\Theta(n^{\log_2 3})\approx n^{1.585}$.
- **Strassen**: 7 multiplications of half-size matrices: $T(n)=7T(n/2)+n^2=\Theta(n^{\log_2 7})\approx n^{2.81}$.
- **Closest pair** of points in the plane: split by $x$, recurse, then check a strip, $O(n\log n)$.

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

## Selection in linear time

The $k$-th smallest element can be found in $O(n)$ worst case. **Quickselect** picks a pivot, partitions, and recurses on one side: expected $O(n)$, worst case $O(n^2)$. **Median of medians**: split into groups of 5, take the median of each group's median to get a pivot guaranteed to discard at least 30% of the elements, giving $T(n)\le T(n/5)+T(7n/10)+cn$. Since $\tfrac15+\tfrac7{10}<1$, this solves to $O(n)$.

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
