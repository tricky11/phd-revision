---
id: algo-05
subject: algorithms
order: 5
title: "Graph algorithms, network flow and matching"
minutes: 35
summary: "Graph traversal and shortest-path algorithms, the max-flow min-cut theorem and Ford–Fulkerson, bipartite matching, Hall's theorem and König's theorem."
---

## 5.1 Traversal and shortest paths

Throughout, a graph has $n$ vertices and $m$ edges.

| Algorithm | Problem | Conditions | Time |
| --- | --- | --- | --- |
| Breadth-first search | Single-source shortest paths | Unweighted | $O(n+m)$ |
| Depth-first search | Topological order, strongly connected components | Directed | $O(n+m)$ |
| Dijkstra | Single-source shortest paths | Non-negative weights | $O((n+m)\log n)$ with a heap |
| Bellman–Ford | Single-source shortest paths | Negative weights allowed | $O(nm)$ |
| Floyd–Warshall | All-pairs shortest paths | No negative cycles | $O(n^3)$ |

**Remarks.**
- Bellman–Ford is a dynamic programme over the number of edges a path may use. Shortest paths use at most $n-1$ edges, so $n-1$ rounds of relaxation suffice. If an $n$-th round still improves some distance, a negative cycle is reachable from the source.
- Floyd–Warshall is a dynamic programme over the set of vertices permitted as intermediate points.
- Depth-first search classifies edges (tree, back, forward, cross). A directed graph is acyclic exactly when there are no back edges, and the reverse order of finishing times is a topological order.

```quiz
type: mcq
q: Which algorithm handles negative edge weights and detects negative cycles?
opt: Dijkstra
opt: BFS
opt*: Bellman–Ford
opt: Prim
exp: Bellman-Ford relaxes all edges $n-1$ times; a further improvement signals a negative cycle.
diff: 1
tag: shortest-paths
```

```quiz
type: match
q: Match each algorithm to its running time on a graph with $n$ vertices and $m$ edges.
pair: BFS => $O(n+m)$
pair: Dijkstra with binary heap => $O((n+m) \log n)$
pair: Bellman–Ford => $O(nm)$
pair: Floyd–Warshall => $O(n^3)$
exp: BFS is linear; Dijkstra adds a $\log n$ factor for the heap; Bellman-Ford does $n-1$ passes over $m$ edges; Floyd-Warshall has three nested loops.
diff: 1
tag: shortest-paths
```

## 5.2 Flow networks and cuts

**Definition 5.1.** A *flow network* is a directed graph with a capacity $c(e)\ge0$ on each edge, a *source* $s$ and a *sink* $t$. A *flow* assigns each edge an amount $f(e)$ subject to:
- the *capacity constraint* $0\le f(e)\le c(e)$;
- *conservation*: at every vertex other than $s$ and $t$, flow in equals flow out.

The *value* $\lvert f\rvert$ of the flow is the net amount leaving $s$.

**Definition 5.2.** An *$s$–$t$ cut* $(S,\,V\setminus S)$ partitions the vertices into a set $S$ containing $s$ and its complement containing $t$. Its *capacity* is the total capacity of the edges directed from $S$ to $V\setminus S$.

**Lemma 5.3 (weak duality).** The value of every flow is at most the capacity of every $s$–$t$ cut.

*Proof sketch.* Every unit of flow travels from $s$ to $t$ and must therefore cross every cut from the $s$ side to the $t$ side. $\square$

## 5.3 The Ford–Fulkerson method

**Definition 5.4.** The *residual graph* of a flow records how the flow could still change. Each edge $u\to v$ with flow $f$ and capacity $c$ contributes:
- a *forward* edge $u\to v$ with residual capacity $c-f$, the room to send more;
- a *backward* edge $v\to u$ with residual capacity $f$, the amount of existing flow that may be cancelled.

Backward edges allow the algorithm to undo earlier choices.

**Algorithm 5.5 (Ford–Fulkerson).** While the residual graph contains an $s$–$t$ path (an *augmenting path*), send along it as much flow as its smallest residual capacity allows.

**Running time.**
- With integer capacities each augmentation increases the flow value by at least $1$. There are at most $\lvert f^*\rvert$ augmentations, where $f^*$ is a maximum flow, for $O(m\,\lvert f^*\rvert)$ time in total. This bound is pseudo-polynomial.
- The *Edmonds–Karp* rule, which always augments along a shortest path found by breadth-first search, runs in $O(nm^2)$ time.

**Theorem 5.6 (max-flow min-cut).** The maximum value of an $s$–$t$ flow equals the minimum capacity of an $s$–$t$ cut.

*Proof.* Run Ford–Fulkerson until no augmenting path remains, and let $S$ be the set of vertices reachable from $s$ in the residual graph; $t\notin S$.
- Every edge leaving $S$ is saturated, since otherwise its forward residual edge would extend $S$.
- Every edge entering $S$ carries zero flow, since otherwise its backward residual edge would extend $S$.

The flow value therefore equals the capacity of $(S,\,V\setminus S)$. By Lemma 5.3, this flow is maximum and this cut is minimum. $\square$

**Theorem 5.7 (integrality).** If all capacities are integers, some maximum flow assigns an integer amount to every edge. (Ford–Fulkerson produces one.)

**Example 5.8.** Take edges $s\to a\,(3)$, $s\to b\,(2)$, $a\to b\,(1)$, $a\to t\,(2)$ and $b\to t\,(3)$. The cut $S=\{s\}$ has capacity $5$, and a flow of value $5$ exists, so the maximum flow is $5$.

```quiz
type: numeric
q: Network: $s\to a\,(3)$, $s\to b\,(2)$, $a\to b\,(1)$, $a\to t\,(2)$, $b\to t\,(3)$. What is the maximum flow from $s$ to $t$?
ans: 5
tol: 0.001
exp: Cut $\{s\}$ has capacity $3+2=5$, and 5 is achievable ($a\to t$: 2, $a\to b$: 1, $s\to b$: 2, $b\to t$: 3), so $\text{max flow}=\text{min cut}=5$.
diff: 2
tag: max-flow
```

```quiz
type: tf
q: In a flow network with integer capacities, there is always a maximum flow in which every edge carries an integer amount.
ans: true
exp: The integrality theorem: Ford-Fulkerson augments by integers, so it ends with an integral flow.
diff: 2
tag: max-flow
```

```quiz
type: explain
q: State the max-flow min-cut theorem and explain how to read a minimum cut off a final residual graph.
model: The value of a maximum $s$–$t$ flow equals the minimum capacity over all $s$–$t$ cuts. When Ford-Fulkerson stops, there is no augmenting path, so let $S$ be the set of vertices reachable from $s$ in the residual graph. Every edge from $S$ to the rest is saturated and every edge back into $S$ carries zero flow, so the flow value equals the capacity of the cut $(S,\,V\setminus S)$. Since any flow is at most any cut capacity (weak duality), this cut is a minimum cut and the flow is a maximum flow.
rubric: States max flow = min cut
rubric: Defines $S$ as the vertices reachable from $s$ in the residual graph
rubric: Explains edges leaving $S$ are saturated and incoming edges carry zero flow, giving equality
diff: 3
tag: max-flow
```

## 5.4 Bipartite matching

**Definition 5.9.** A *matching* is a set of edges no two of which share a vertex.

**Reduction to maximum flow.** For a bipartite graph with sides $L$ and $R$:
- add an edge from a new source to each vertex of $L$;
- direct each edge between $L$ and $R$ from $L$ to $R$;
- add an edge from each vertex of $R$ to a new sink;
- give every edge capacity $1$.

By Theorem 5.7 there is an integral maximum flow. It sends at most one unit through each vertex, so the middle edges carrying flow form a matching; conversely every matching yields a flow of the same value. A maximum flow therefore gives a maximum matching.

**Theorem 5.10 (Hall).** Write $N(S)$ for the set of neighbours of $S\subseteq L$. A bipartite graph has a matching covering every vertex of $L$ if and only if $\lvert N(S)\rvert\ge\lvert S\rvert$ for every $S\subseteq L$.

Necessity is immediate, since the vertices of $S$ cannot be matched to fewer than $\lvert S\rvert$ partners. Sufficiency follows from the max-flow min-cut theorem.

**Definition 5.11.** A *vertex cover* is a set of vertices that touches every edge.

**Theorem 5.12 (König).** In a bipartite graph, the size of a maximum matching equals the size of a minimum vertex cover.

```quiz
type: mcq
q: Hall's condition for a matching that covers every vertex of the left side $L$ is
opt: Every vertex has degree at least 1
opt*: $|N(S)|\ge|S|$ for every subset $S\subseteq L$
opt: The graph is connected
opt: $|L|=|R|$
exp: Every subset of the left side must have at least as many neighbours as members. It is necessary and sufficient.
diff: 2
tag: matching
```

```quiz
type: mcq
q: König's theorem says that in a bipartite graph
opt: Maximum matching equals maximum independent set
opt*: Maximum matching size equals minimum vertex cover size
opt: Every vertex has an even degree
opt: A perfect matching always exists
exp: This is max-flow min-cut specialised to bipartite matching. It fails for general graphs (a triangle has matching 1 but vertex cover 2).
diff: 2
tag: matching
```

```cards
front: Bellman–Ford
back: $O(nm)$; allows negative edges; detects negative cycles. DP over number of edges.
front: Max-flow min-cut
back: Maximum flow value = minimum cut capacity. Min cut = vertices reachable from $s$ in the final residual graph.
front: Bipartite matching via flow
back: Source $\to L\to R\to$ sink, capacity 1 each; integral max flow = max matching.
front: Hall's theorem
back: Left side can be matched iff $\lvert N(S)\rvert \ge \lvert S\rvert$ for all $S\subseteq L$.
front: König's theorem
back: Bipartite graphs: max matching size = min vertex cover size.
```
