---
id: algo-02
subject: algorithms
order: 2
title: "Greedy algorithms and the exchange argument"
minutes: 30
summary: "Interval scheduling with a full proof, then MST, Dijkstra and Huffman as greedy algorithms."
---

## Interval scheduling

Given intervals $(s_i,f_i)$, choose a maximum set of pairwise non-overlapping ones. The correct greedy rule is **earliest finish time first**: sort by $f_i$, repeatedly take the compatible interval that finishes first. Time $O(n\log n)$.

Wrong rules and why: *earliest start* fails because one very long early interval can block many short ones; *shortest first* fails because a short interval can overlap two long disjoint ones that together are better.

**Proof by exchange.** Let $g_1,g_2,\dots$ be greedy's choices and $o_1,o_2,\dots$ an optimal solution sorted by finish time, agreeing as long as possible. Suppose they first differ at index $k$. Since $g_k$ finishes no later than $o_k$ and $o_{k-1}=g_{k-1}$, replacing $o_k$ by $g_k$ keeps the solution feasible (it still ends before $o_{k+1}$ starts) and the same size. Repeat to turn the optimum into greedy's solution without losing size, so greedy is optimal.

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

## Other greedy classics

- **Minimum spanning tree.** *Cut property*: for any cut, the lightest crossing edge is in some MST. Kruskal: sort edges, add an edge if it joins two components (union-find), $O(m\log n)$. Prim: grow one tree using the lightest edge leaving it, $O(m\log n)$ with a heap.
- **Dijkstra** (non-negative weights): repeatedly finalise the closest unfinalised vertex; $O((n+m)\log n)$ with a binary heap. It fails with negative edges because a finalised distance can later be beaten.
- **Huffman coding**: repeatedly merge the two least frequent symbols; optimal prefix code, $O(n\log n)$.
- **Interval partitioning** (fewest rooms): the answer equals the maximum depth of overlap.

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
