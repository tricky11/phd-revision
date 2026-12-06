---
id: algo-09
subject: algorithms
order: 9
title: "Data structures fix-list: amortized cost, trees, hashing, heaps, sorting bounds"
minutes: 40
summary: "Amortized analysis, balanced search trees, hashing, heaps, the comparison-sorting lower bound and union–find."
---

## 9.1 Amortized analysis

**Definition 9.1.** The *amortized cost* of an operation is the total cost of a worst-case sequence of operations divided by the number of operations.

**Example 9.2 (dynamic array).** An array that doubles its capacity when full copies $1+2+4+\dots+n/2<n$ elements over $n$ appends. The total cost is $O(n)$, so each append costs $O(1)$ amortized.

**Remark.** If the capacity instead grows by a constant $c$, about $n^2/(2c)$ elements are copied in total, and the amortized cost per append is $\Theta(n)$.

**Potential method.** With the potential $\Phi=2\cdot\text{size}-\text{capacity}$, the amortized cost (actual cost plus change in $\Phi$) of every append is at most $3$.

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

## 9.2 Balanced search trees

**AVL trees.** The *balance factor* of every node (height of the left subtree minus height of the right) lies in $\{-1,0,1\}$.
- The minimum number of nodes $N(h)$ in an AVL tree of height $h$ satisfies $N(h)=N(h-1)+N(h-2)+1$, a Fibonacci-like recurrence. Hence $N(h)\ge\varphi^h$, where $\varphi$ is the golden ratio, and the height is at most about $1.44\log_2 n$.
- Insertion requires at most one rebalancing, a single or double rotation.
- Deletion may require $O(\log n)$ rotations along the path to the root.

**Red–black trees.**
- Height at most $2\log_2(n+1)$.
- At most $2$ rotations per insertion and $3$ per deletion: fewer rotations than AVL trees, at the price of looser balance.

**Other structures.**
- A *B-tree* of minimum degree $t$ has height $O(\log_t n)$; its nodes are sized to a disk page.
- *Splay trees* achieve $O(\log n)$ amortized cost per operation without storing balance information.
- *Skip lists* achieve $O(\log n)$ expected cost per operation through randomisation.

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

## 9.3 Hashing

**Chaining.** Let $n$ keys be stored in a table of $m$ slots, with *load factor* $\alpha=n/m$. Under simple uniform hashing, the expected cost of an unsuccessful search is $\Theta(1+\alpha)$. The bound $O(n)$ applies only in the worst case, when all keys fall into one chain.

**Open addressing.** Keys are stored in the table itself, and a collision is resolved by probing a sequence of slots (linear probing, double hashing).
- Linear probing suffers from *primary clustering*: long runs of occupied slots form, and they attract further keys and grow.
- A deleted key must be replaced by a *tombstone* marker. Emptying the slot would break the probe sequences of other keys that passed through it.

**Resizing.** When $\alpha$ exceeds a threshold, the table is doubled and all keys are rehashed. By the argument of Example 9.2, the amortized cost per insertion remains $O(1)$.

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

## 9.4 Heaps

A binary *heap* is a complete binary tree, stored in an array, in which every node's key is at most its children's keys (for a min-heap). Insert and extract-min take $O(\log n)$ time.

**Proposition 9.3 (build-heap).** Building a heap by sifting down each node, from the last internal node back to the root, takes $O(n)$ time.

*Proof.* At most $n/2^{h+1}$ nodes have height $h$, and sifting one of them down costs $O(h)$. The total is

$$
\sum_{h\ge0}\frac{n}{2^{h+1}}\cdot h=O(n).
$$

Most nodes lie near the bottom of the tree and move only a short distance. $\square$

By contrast, inserting $n$ items one at a time costs $O(n\log n)$. *Heapsort* builds a heap and repeatedly extracts the minimum, sorting in place in $O(n\log n)$ time.

## 9.5 Sorting lower bound and union–find

**Theorem 9.4.** Every comparison-based sorting algorithm makes $\Omega(n\log n)$ comparisons in the worst case.

*Proof.* The algorithm corresponds to a binary decision tree that must distinguish all $n!$ input orders, so it has at least $n!$ leaves. Its height is therefore at least

$$
\log_2 n!\ \ge\ \frac n2\log_2\frac n2=\Omega(n\log n). \qquad\square
$$

In fact $\log_2 n!=\Theta(n\log n)$.

**Non-comparison sorts.** The bound applies only to comparison sorts. For integer keys from a bounded range:
- *counting sort* takes $O(n+k)$ time for keys in $\{0,\dots,k\}$;
- *radix sort* takes $O(d(n+k))$ time for $d$-digit keys in base $k$.

**Union–find.** With *union by rank* and *path compression*, a sequence of operations costs $O(\alpha(n))$ amortized per operation, where $\alpha$ is the inverse Ackermann function. For all practical $n$, $\alpha(n)\le4$.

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
