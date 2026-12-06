---
id: algo-10
subject: algorithms
order: 10
title: "Interview drill: design, proofs and finance-flavoured problems"
minutes: 40
summary: "Oral review questions on algorithm design and proof, including problems drawn from quantitative finance, each with a model answer and a rubric."
---

## 10.1 Structure of an algorithm-design answer

A complete oral answer to an algorithm-design question normally covers six points, in order:
1. A restatement of the problem, including the input size.
2. A brute-force solution and its cost.
3. The applicable technique: greedy, dynamic programming, divide and conquer, network flow, or another.
4. The algorithm and its running time.
5. The key correctness argument, in two or three sentences.
6. A limitation of the solution or a possible improvement.

## 10.2 Oral review questions

Each question below should be answered aloud before the model answer is consulted; the rubric lists the points a complete answer covers.

```quiz
type: explain
q: How do you prove a greedy algorithm correct? Give the two standard templates.
model: Two templates. Exchange argument: take an optimal solution that agrees with greedy as long as possible; if they differ, swap the optimum's first differing choice for greedy's choice and show the result is still feasible and no worse, so greedy can be assumed optimal, then induct. Greedy stays ahead: show by induction that after each step greedy's partial solution is at least as good as any other solution's partial solution by a measurable criterion (for example the finish time of the $k$-th interval), and conclude at the end. A cut-property style argument is the variant used for minimum spanning trees.
rubric: Names the exchange argument and describes the swap
rubric: Names stays-ahead with an induction on steps
rubric: Applies at least one template to an example such as interval scheduling or MST
diff: 2
tag: greedy
```

```quiz
type: explain
q: Compute the maximum drawdown of a price series of length $n$ in $O(n)$ time. Why is a naive approach $O(n^2)$ and how do you fix it?
model: Maximum drawdown is the largest drop from a running peak to a later price, $\max_j\big(\max_{i\le j}P_i-P_j\big)$. Checking all pairs $i<j$ is $O(n^2)$. In one pass keep the running maximum so far and, at each time, compute the running maximum minus the current price; track the largest such value. This is a simple DP or greedy: the best peak before time $j$ is the running maximum, so each step is $O(1)$, total $O(n)$ time and $O(1)$ memory.
rubric: Defines drawdown as running peak minus current price
rubric: Observes the best peak before $j$ is the running maximum
rubric: Gives the one-pass $O(n)$ algorithm
diff: 2
tag: finance
```

```quiz
type: explain
q: You have $k$ sorted streams of timestamped ticks (total $N$ ticks). How do you merge them into one sorted stream and what does it cost?
model: Use a min-heap holding the current head of each stream, keyed by timestamp. Repeatedly extract the smallest, output it, and push the next tick from the same stream. Each of the $N$ ticks costs one extract and one insert on a heap of size at most $k$, so the time is $O(N \log k)$ with $O(k)$ extra memory. This beats concatenating and sorting, which is $O(N \log N)$, and works in a streaming fashion.
rubric: Uses a heap of size $k$ keyed by timestamp
rubric: States the $O(N \log k)$ time
rubric: Notes $O(k)$ memory and streaming behaviour
diff: 2
tag: heap
```

```quiz
type: explain
q: Why can't we simply use dynamic programming to solve TSP in polynomial time? What is the best exact algorithm and its cost?
model: A DP state must capture which cities have been visited, and the subproblem count grows with the number of subsets of cities. The Held-Karp algorithm defines $C(S, j)$ as the shortest path that starts at city 1, visits exactly the set $S$ and ends at $j$, with a recurrence over the previous city. There are $n\cdot2^n$ states and $O(n)$ work per state, so the time is $O(n^2 2^n)$: exponential, and much better than the $n!$ of brute force, but not polynomial. TSP is NP-hard, so a polynomial algorithm would imply $\mathrm{P}=\mathrm{NP}$.
rubric: Identifies that the state must record the visited subset
rubric: Names Held-Karp and its $O(n^2 2^n)$ time
rubric: Links the hardness to NP-completeness
diff: 3
tag: dp
```

```quiz
type: explain
q: Explain the template for proving that a new problem $B$ is NP-complete. Use it for Vertex Cover given that Independent Set is NP-complete.
model: Step 1: show $B$ is in NP by describing a polynomial-size certificate and a polynomial-time verifier. Step 2: choose a known NP-complete problem A and give a polynomial-time map $f$ such that $x$ is a yes-instance of A if and only if $f(x)$ is a yes-instance of $B$, proving both directions. For Vertex Cover: a certificate is the set of vertices, checkable by testing each edge. Reduce Independent Set to Vertex Cover by mapping $(G, k)$ to $(G, n-k)$, using the fact that $S$ is independent exactly when $V\setminus S$ is a vertex cover.
rubric: Shows membership in NP via certificate and verifier
rubric: Reduces from a known NP-complete problem (right direction) with both directions proved
rubric: Applies it correctly to Vertex Cover with the $n-k$ complement argument
diff: 3
tag: reductions
```

```quiz
type: explain
q: Compare Dijkstra, Bellman–Ford and Floyd–Warshall. Which would you use for currency arbitrage detection and why?
model: Dijkstra is the fastest single-source method, $O((n+m) \log n)$, but needs non-negative weights. Bellman-Ford handles negative weights in $O(nm)$ and detects negative cycles. Floyd-Warshall solves all pairs in $O(n^3)$. Arbitrage is a cycle of exchange rates whose product exceeds 1; taking weights equal to minus log of each rate turns that into a negative-weight cycle, so Bellman-Ford (or Floyd-Warshall for all pairs) detects it, whereas Dijkstra cannot be used because the weights can be negative.
rubric: Gives the three running times and the negative-weight limitation of Dijkstra
rubric: Transforms the product of rates into a sum using minus log
rubric: Chooses Bellman-Ford (or Floyd-Warshall) for negative-cycle detection
diff: 3
tag: finance
```

```quiz
type: explain
q: Explain how to use the max-flow min-cut theorem to solve bipartite matching and state what Hall's condition adds.
model: Build a flow network with a source joined to every left vertex, every left-right edge directed to the right, and every right vertex joined to a sink, all with capacity 1. By integrality an integral maximum flow exists, and the edges carrying flow in the middle layer form a maximum matching. Hall's condition ($|N(S)| \ge |S|$ for all subsets $S$ of the left side) is exactly the statement that the minimum cut has capacity at least $|L|$, so it characterises when the left side can be fully matched.
rubric: Builds the unit-capacity network and argues integrality
rubric: Maps flow to matching
rubric: Relates Hall's condition to the min cut
diff: 3
tag: matching
```

```cards
front: Greedy proof templates
back: Exchange argument; greedy stays ahead; cut property (MST).
front: Maximum drawdown in $O(n)$
back: Track the running maximum $M_j=\max_{i\le j}P_i$; the drawdown at $j$ is $M_j-P_j$; keep the largest. One pass, $O(n)$.
front: $k$-way merge
back: Min-heap of stream heads: $O(N \log k)$.
front: Held-Karp TSP
back: DP over (subset, last city): $O(n^2 2^n)$.
front: Arbitrage detection
back: Edge weights $-\log(\text{rate})$; a negative cycle means an arbitrage; use Bellman–Ford.
```
