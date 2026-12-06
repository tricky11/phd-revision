---
id: algo-09
subject: algorithms
order: 9
title: "Data structures fix-list: amortized cost, trees, hashing, heaps, sorting bounds"
minutes: 40
summary: "The data-structure facts you slipped on, plus the rest of the syllabus in one place."
---

## Amortized analysis

Amortized cost is the average cost per operation over a worst-case *sequence*. **Dynamic array**: doubling when full. Copies cost $1+2+4+\dots+n/2<n$, so $n$ appends cost $O(n)$ total, amortized $O(1)$ each. Growing by a constant $c$ instead copies about $n^2/(2c)$ elements in total, so each append costs $\Theta(n)$ amortized. Potential method: $\Phi=2\cdot\text{size}-\text{capacity}$ gives amortized cost 3 per append.

```quiz
type: mcq
q: A dynamic array grows by adding a fixed 10 slots when full. The total cost of $n$ appends is
opt: $\Theta(n)$
opt: $\Theta(n\log n)$
opt*: $\Theta(n^2)$
opt: $\Theta(\sqrt n)$
exp: Each resize copies the current contents and there are $n/10$ resizes, giving a quadratic sum. Geometric growth is what makes the cost linear.
diff: 2
tag: amortized
```

## Balanced trees

**AVL**: balance factor of every node in $\{-1,0,1\}$. The minimum node count satisfies $N(h)=N(h-1)+N(h-2)+1$ (Fibonacci-like), so $N(h)\ge\varphi^h$ and height $\le1.44\log_2 n$. *Insertion needs at most one rebalancing (a single or a double rotation); deletion can need $O(\log n)$ rotations along the path to the root.* **Red-black**: height $\le2\log_2(n+1)$; at most 2 rotations on insertion and 3 on deletion; fewer rotations than AVL but a looser balance. **$B$-tree** of minimum degree $t$: height $O(\log_t n)$, nodes sized to a disk page. **Splay trees**: amortized $O(\log n)$ with no balance info. **Skip lists**: expected $O(\log n)$ by randomisation.

```quiz
type: mcq
q: Which statement about AVL trees is correct?
opt: Insertion may need $O(\log n)$ rotations, deletion at most one
opt*: Insertion needs at most one (single or double) rotation, deletion may need $O(\log n)$
opt: Both need exactly one rotation
opt: They never need rotations
exp: After an insertion, a single rebalance restores the height of the subtree, so nothing above changes. After a deletion the subtree height can shrink, and the imbalance can propagate upwards.
diff: 3
tag: avl
```

```quiz
type: explain
q: Why does an AVL tree on $n$ nodes have height $O(\log n)$?
model: Let $N(h)$ be the minimum number of nodes in an AVL tree of height $h$. The root has two subtrees whose heights differ by at most 1, so in the sparsest case their heights are $h-1$ and $h-2$, giving $N(h) = N(h-1) + N(h-2) + 1$. This grows like the Fibonacci numbers, so $N(h)$ is at least $\varphi^h$ for the golden ratio $\varphi=(1+\sqrt5)/2$. Hence $n \ge \varphi^h$, so $h \le \log_{\varphi} n$, about $1.44 \log_{2} n$.
rubric: Sets up $N(h) = N(h-1) + N(h-2) + 1$ for the sparsest AVL tree
rubric: Recognises the Fibonacci growth (exponential in $h$)
rubric: Inverts to get $h = O(\log n)$, constant about 1.44
diff: 3
tag: avl
```

## Hashing

With **chaining** and load factor $\alpha=n/m$, under simple uniform hashing the *expected* cost of an unsuccessful search is $\Theta(1+\alpha)$ (not $O(m)$; $m$ is only the worst case if everything lands in one chain). **Open addressing** (linear probing, double hashing) stores keys in the table itself; linear probing suffers **primary clustering** (long runs of occupied cells grow and attract more keys). **Deletion** in open addressing must mark a slot as a tombstone, otherwise it would cut the probe sequence of other keys. Resize (double and rehash) when $\alpha$ gets too high; amortized $O(1)$ again.

```quiz
type: mcq
q: With chaining and load factor $\alpha=n/m$ under simple uniform hashing, the expected cost of an unsuccessful search is
opt: $O(m)$
opt: $O(\log n)$
opt*: $\Theta(1+\alpha)$
opt: $\Theta(n)$
exp: You compute the hash (constant) and then scan a chain whose expected length is $\alpha$.
diff: 2
tag: hashing
```

```quiz
type: fill
q: Linear probing suffers from primary {{c}}, and deleting a key requires placing a {{t}} so later probes continue past the slot.
blank: c | clustering
blank: t | tombstone | deleted marker | marker
exp: Without a tombstone, a search for another key would stop at the emptied slot and miss it.
diff: 2
tag: hashing
```

## Heaps and sorting

**Heap**: array-based complete binary tree with the heap property; insert and extract-min $O(\log n)$. **Build-heap** by sifting down from the middle to the root costs $\sum_h \frac{n}{2^{h+1}}\cdot h=O(n)$, because most nodes are near the bottom and sift only a short distance. (Inserting $n$ items one by one is $O(n\log n)$.) **Heapsort**: $O(n\log n)$, in place.

**Comparison-sort lower bound**: a decision tree must have at least $n!$ leaves, so height $\ge\log_2 n!\ge\frac n2\log_2\frac n2=\Omega(n\log n)$. In fact $\log_2 n!=\Theta(n\log n)$, not "more than $n\log n$". It is beaten only by non-comparison sorts: **counting sort** $O(n+k)$, **radix sort** $O(d(n+k))$, assuming bounded integer keys. **Union-find** with union by rank and path compression: $O(\alpha(n))$ amortized per operation.

```quiz
type: mcq
q: Building a binary heap from $n$ arbitrary elements by sifting down from the middle takes
opt: $\Theta(n\log n)$
opt*: $\Theta(n)$
opt: $\Theta(\log n)$
opt: $\Theta(n^2)$
exp: Nodes at height $h$ number about $n/2^{h+1}$ and each sifts at most $h$ levels; the sum converges to $O(n)$.
diff: 2
tag: heap
```

```quiz
type: tf
q: Any comparison-based sorting algorithm needs $\Omega(n\log n)$ comparisons in the worst case.
ans: true
exp: A decision tree with $n!$ leaves has height at least $\log_2(n!)$ = $\Theta(n \log n)$. Counting or radix sort escape the bound by not comparing keys.
diff: 1
tag: sorting-bound
```

```quiz
type: explain
q: Prove the $\Omega(n\log n)$ comparison-sort lower bound and name a sort that beats it and the assumption it uses.
model: Any comparison sort corresponds to a binary decision tree whose leaves are the possible output orderings; there must be at least $n!$ leaves because every permutation must be reachable. A binary tree with $L$ leaves has height at least $\log_{2} L$, so the worst case needs at least $\log_2(n!)$ comparisons, and $\log_2(n!)\ge(n/2)\log_2(n/2)=\Omega(n\log n)$. Counting sort and radix sort beat this because they do not compare keys; they assume keys are integers from a bounded range (or fixed-width digits).
rubric: Uses a decision tree with at least $n!$ leaves
rubric: Concludes height $\ge\log_2(n!)$ = $\Omega(n \log n)$ with justification
rubric: Names counting or radix sort and the bounded-integer-key assumption
diff: 3
tag: sorting-bound
```

```cards
front: Dynamic array with doubling
back: Amortized $O(1)$ per append; total copies $< n$. Fixed increments: $\Theta(n^2)$ total.
front: AVL rotations
back: Insert: at most one rebalance. Delete: up to $O(\log n)$ rotations. Height $\le 1.44 \log n$.
front: Red-black trees
back: Height $\le 2 \log(n+1)$; $\le 2$ rotations on insert, $\le 3$ on delete.
front: Chaining, expected unsuccessful search
back: $\Theta(1 + \alpha)$, $\alpha = n/m$.
front: Build-heap
back: $O(n)$ by sifting down from the middle.
front: Comparison sort lower bound
back: $\log_2(n!)$ = $\Theta(n \log n)$; counting/radix escape with bounded integer keys.
front: Union-find
back: Union by rank + path compression: $O(\alpha(n))$ amortized.
```
