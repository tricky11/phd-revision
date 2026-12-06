---
id: algo-02
subject: algorithms
order: 2
title: "Greedy algorithms and the exchange argument"
minutes: 30
summary: "Interval scheduling with a full exchange-argument proof, followed by minimum spanning trees, Dijkstra's algorithm and Huffman coding as greedy algorithms."
---

## 2.1 Interval scheduling

**Problem 2.1.** Given $n$ intervals $(s_i,f_i)$ with start times $s_i$ and finish times $f_i$, select a largest set of pairwise non-overlapping intervals.

**Algorithm 2.2 (earliest finish time first).** Sort the intervals by finish time $f_i$. Scan them in that order, selecting each interval that does not overlap the intervals already selected. The running time is $O(n\log n)$.

**Rules that fail.**
- *Earliest start time first* fails: one long interval that starts early can exclude many short ones.
- *Shortest interval first* fails: a short interval can overlap two long, mutually disjoint intervals that together form a larger selection.

**Theorem 2.3.** Algorithm 2.2 returns a maximum set of non-overlapping intervals.

*Proof (exchange argument).* Let $g_1,g_2,\dots$ be the greedy selection and $o_1,o_2,\dots$ an optimal selection, both sorted by finish time, chosen to agree with the greedy selection on as long a prefix as possible. Suppose they first differ at index $k$.
- Since $o_{k-1}=g_{k-1}$, the interval $o_k$ was compatible with the greedy choices so far, and greedy chose $g_k$ because it finishes first. Hence $g_k$ finishes no later than $o_k$.
- Replacing $o_k$ by $g_k$ therefore keeps the selection feasible, since $g_k$ still ends before $o_{k+1}$ begins, and does not change its size.

The new optimal selection agrees with the greedy one on a longer prefix, contradicting the choice of $o$. So the optimal selection agrees with greedy throughout, and greedy is optimal. $\square$

The exchange argument is the standard technique for proving greedy algorithms correct: an optimal solution is transformed step by step into the greedy one without loss of quality.

```quiz
type: numeric
q: Intervals: (1,4), (3,5), (0,6), (5,7), (3,9), (5,9), (6,10), (8,11), (8,12), (2,14), (12,16). How many intervals does the earliest-finish greedy choose?
ans: 4
tol: 0.001
exp: Take (1,4), then (5,7), then (8,11), then (12,16): four intervals.
diff: 2
tag: interval-scheduling
```

```quiz
type: mcq
q: Which counterexample defeats the "earliest start time first" rule?
opt: Two disjoint intervals
opt*: One long interval starting first that overlaps several short disjoint intervals
opt: All intervals have the same length
opt: Intervals that all share a start time and finish times differ
exp: Earliest start takes the long interval and blocks the many short ones, which together form a larger set.
diff: 1
tag: interval-scheduling
```

```quiz
type: explain
q: Sketch the exchange argument for the earliest-finish-time rule.
model: Take an optimal solution that agrees with greedy on the first $k-1$ choices. Greedy's $k$-th interval $g_k$ finishes no later than the optimum's $k$-th interval $o_k$, because greedy picks the compatible interval with the earliest finish. Replace $o_k$ by $g_k$. The new solution is still feasible, since $g_k$ ends no later than $o_k$ did and so does not clash with $o_{k+1}$, and it has the same size. It agrees with greedy on $k$ choices. Repeating gives an optimal solution equal to greedy's.
rubric: Starts from an optimal solution agreeing with greedy for a prefix
rubric: Argues $g_k$ finishes no later than $o_k$
rubric: Shows the swap keeps feasibility and size, then inducts
diff: 3
tag: exchange-argument
```

## 2.2 Further greedy algorithms

**Minimum spanning trees.**

**Theorem 2.4 (cut property).** For any partition of the vertices into two sets, a lightest edge crossing the partition belongs to some minimum spanning tree.

Both standard MST algorithms are greedy, and each edge they add is justified by the cut property.
- *Kruskal's algorithm* sorts the edges by weight and adds an edge whenever it joins two different components, tracked with a union–find structure. Time $O(m\log n)$.
- *Prim's algorithm* grows a single tree, repeatedly adding the lightest edge that leaves it. Time $O(m\log n)$ with a binary heap.

**Dijkstra's algorithm.** For graphs with non-negative edge weights, repeatedly *finalise* the unfinalised vertex with the smallest tentative distance, then relax its outgoing edges. Time $O((n+m)\log n)$ with a binary heap. With negative edge weights the algorithm can fail, because a distance already finalised may later be improved through a negative edge.

**Huffman coding.** Repeatedly merge the two least frequent symbols into a single node whose frequency is their sum. The resulting tree gives an optimal prefix-free code. Time $O(n\log n)$.

**Interval partitioning.** The minimum number of resources ("rooms") needed to schedule all intervals equals the maximum number of intervals that overlap at a single point (the *depth*).

```quiz
type: mcq
q: Why does Dijkstra's algorithm fail on graphs with negative edge weights?
opt: It cannot represent negative numbers
opt*: A vertex's distance is finalised too early; a later path through a negative edge could make it shorter
opt: It always finds the longest path
opt: It becomes exponential
exp: The greedy choice that the closest unfinalised vertex is final relies on all edge weights being non-negative.
diff: 2
tag: dijkstra
```

```quiz
type: fill
q: Kruskal's algorithm sorts the edges and uses a {{d}} data structure to check whether an edge joins two components. Its running time is $O({{t}})$.
blank: d | union-find | disjoint set | disjoint-set
blank: t | m log n | m\log n | E log V | m log m
exp: Sorting dominates: $O(m \log n)$.
diff: 1
tag: mst
```

```quiz
type: tf
q: If a greedy rule is optimal for one optimisation problem (for example earliest-finish-time for interval scheduling), then the same style of greedy rule is optimal for every other optimisation problem on graphs.
ans: false
exp: Greedy correctness is proved problem by problem (exchange or stays-ahead arguments). The same rule can fail for a variant, for example nearest-neighbour for TSP.
diff: 1
tag: greedy
```

```cards
front: Interval scheduling rule
back: Sort by finish time; take each compatible interval. Optimal by exchange argument.
front: Cut property (MST)
back: The lightest edge crossing any cut belongs to some MST.
front: Dijkstra requirement
back: Non-negative edge weights. $O((n+m) \log n)$ with a binary heap.
front: Huffman coding
back: Merge the two least frequent symbols repeatedly; builds an optimal prefix code.
```
