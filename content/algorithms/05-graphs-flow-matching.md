---
id: algo-05
subject: algorithms
order: 5
title: "Graph algorithms, network flow and matching"
minutes: 35
summary: "Traversals and shortest paths, then max-flow min-cut, bipartite matching, Hall's theorem and König's theorem."
---

## Traversals and shortest paths

- **BFS**: shortest paths in unweighted graphs, $O(n+m)$. **DFS** and edge classification give topological order of a DAG and strongly connected components, $O(n+m)$.
- **Dijkstra**: non-negative weights, $O((n+m)\log n)$ with a heap.
- **Bellman–Ford**: negative edges allowed, $O(nm)$; if the $n$-th relaxation round still improves a distance, there is a negative cycle reachable from the source. It is a DP over the number of edges used.
- **Floyd–Warshall**: all pairs, $O(n^3)$, DP over the set of allowed intermediate vertices.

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

## Maximum flow and minimum cut

**Flow networks.** A flow network is a directed graph with a capacity $c(e)\ge0$ on each edge, a source $s$ and a sink $t$. A **flow** assigns each edge an amount $f(e)$ with:
- $0\le f(e)\le c(e)$ (capacity);
- flow in equals flow out at every vertex other than $s$ and $t$ (conservation).

The **value** $\lvert f\rvert$ of a flow is the net amount leaving $s$.

**Cuts.** An $s$–$t$ **cut** $(S,\,V\setminus S)$ splits the vertices into a set $S$ containing $s$ and the rest, which contains $t$. Its capacity is the total capacity of the edges going from $S$ to $V\setminus S$. Every unit of flow must cross every cut, so **any flow value is at most any cut capacity**.

**Residual graph.** This records how the current flow could still change. For each edge $u\to v$ with flow $f$ and capacity $c$:
- a forward edge $u\to v$ with residual capacity $c-f$: room to push more;
- a backward edge $v\to u$ with capacity $f$: we may cancel flow already sent.

Backward edges let the algorithm undo earlier bad choices.

**Ford–Fulkerson.** Repeatedly find an $s$–$t$ path in the residual graph (an *augmenting path*) and push as much flow along it as its smallest residual capacity allows.
- With integer capacities each augmentation adds at least 1, so it takes at most $\lvert f^*\rvert$ rounds, $O(m\,\lvert f^*\rvert)$ in total, where $f^*$ is a maximum flow. That is pseudo-polynomial.
- **Edmonds–Karp** always picks a shortest augmenting path (by BFS) and runs in $O(nm^2)$.

**Max-flow min-cut theorem.** The value of a maximum flow equals the capacity of a minimum $s$–$t$ cut. When no augmenting path remains, let $S$ be the vertices reachable from $s$ in the residual graph. Every edge leaving $S$ is full and every edge entering $S$ is empty, so the flow value equals the capacity of $(S,\,V\setminus S)$. By the inequality above, that flow is maximum and that cut is minimum.

**Integrality.** If all capacities are integers, there is a maximum flow in which every edge carries an integer amount.

Example: edges $s\to a\,(3)$, $s\to b\,(2)$, $a\to b\,(1)$, $a\to t\,(2)$, $b\to t\,(3)$. The cut $\{s\}$ has capacity 5, and a flow of value 5 exists, so the maximum flow is 5.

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

## Bipartite matching

A **matching** is a set of edges no two of which share a vertex. In a bipartite graph with sides $L$ and $R$, a maximum matching reduces to max-flow:
- add an edge from the source to each vertex of $L$;
- direct each $L$–$R$ edge from $L$ to $R$;
- add an edge from each vertex of $R$ to the sink;
- give every edge capacity 1.

An integral flow sends at most one unit through each vertex, so the middle edges carrying flow form a matching, and vice versa.

**Hall's theorem.** Write $N(S)$ for the set of neighbours of $S$. A bipartite graph has a matching that covers every vertex of $L$ iff $\lvert N(S)\rvert\ge\lvert S\rvert$ for every $S\subseteq L$.
- Necessity is obvious: $S$ cannot be matched into fewer than $\lvert S\rvert$ partners.
- Sufficiency follows from max-flow min-cut.

**König's theorem.** A **vertex cover** is a set of vertices touching every edge. In a bipartite graph, the size of a maximum matching equals the size of a minimum vertex cover.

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
