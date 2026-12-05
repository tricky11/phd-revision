---
id: algo-07
subject: algorithms
order: 7
title: "NP-completeness and reductions"
minutes: 30
summary: "Definitions done right (NP is about verification), how to read and write a reduction, and the standard chain of NP-complete problems."
---

## P, NP, NP-complete

- **P**: decision problems solvable in polynomial time.
- **NP**: decision problems whose YES-instances have a certificate checkable in polynomial time (equivalently, solvable in polynomial time by a non-deterministic machine). **NP contains P**; it is not "the problems that cannot be solved in polynomial time".
- **NP-hard**: at least as hard as every problem in NP (every NP problem reduces to it). **NP-complete**: NP-hard and in NP.
- $\text{NP}\subseteq\text{EXP}$: try all certificates. If any NP-complete problem is in P, then $P=NP$.

**Polynomial reduction** $A\le_p B$: a polynomial-time map $f$ with $x\in A\iff f(x)\in B$. If you can solve $B$ quickly you can solve $A$ quickly; so a reduction from a known-hard $A$ to $B$ proves $B$ is hard. **The direction is the classic trap**: to show $B$ is NP-hard, reduce a known NP-hard problem *to* $B$.

```quiz
type: mcq
q: Which statement about NP is correct?
opt: NP is the class of problems that cannot be solved in polynomial time
opt*: NP is the class of decision problems whose yes-answers can be verified in polynomial time given a certificate
opt: NP is the class of problems that need exponential memory
opt: NP and P are disjoint
exp: P is a subset of NP: if you can solve it in polynomial time you can certainly verify it. Whether the inclusion is strict is the P vs NP question.
diff: 1
tag: np
```

```quiz
type: mcq
q: To prove a problem $B$ is NP-hard you should
opt: Reduce $B$ to a known NP-hard problem
opt*: Reduce a known NP-hard problem to $B$
opt: Give an exponential algorithm for $B$
opt: Show that $B$ is in NP
exp: If a known-hard $A$ reduces to $B$, a fast algorithm for $B$ would give a fast algorithm for $A$. Membership in NP is separate and needed only for NP-completeness.
diff: 2
tag: reductions
```

```quiz
type: fill
q: A problem is NP-complete if it is in {{a}} and every problem in NP {{b}} to it in polynomial time.
blank: a | NP
blank: b | reduces | can be reduced | is reducible
exp: Both conditions are needed.
diff: 1
tag: np
```

## The standard chain and two reductions to know

Cook–Levin: SAT is NP-complete (encode the computation tableau of a polynomial-time non-deterministic machine as a CNF formula). Then SAT $\le_p$ 3-SAT $\le_p$ Independent Set $\le_p$ Vertex Cover; also Hamiltonian cycle, TSP, subset sum / knapsack, graph colouring.

**Independent Set $\le_p$ Vertex Cover**: $S$ is independent in $G$ iff $V\setminus S$ is a vertex cover. So $G$ has an independent set of size $k$ iff it has a vertex cover of size $n-k$.

**3-SAT $\le_p$ Independent Set**: for each clause make a triangle of its three literals; connect each literal to its negation in other clauses. A formula with $m$ clauses is satisfiable iff the graph has an independent set of size $m$ (one literal per clause, never both $x$ and $\neg x$).

```quiz
type: explain
q: Show that Independent Set reduces to Vertex Cover in polynomial time and prove the reduction correct in both directions.
model: Given $(G, k)$, output $(G, n-k)$ where $n$ is the number of vertices. If $S$ is an independent set of size $k$ then no edge has both endpoints in $S$, so every edge has at least one endpoint in $V$ minus $S$, which is therefore a vertex cover of size $n-k$. Conversely, if $C$ is a vertex cover of size $n-k$, then $V$ minus $C$ has size $k$ and contains no edge (otherwise that edge would be uncovered), so it is an independent set of size $k$. The map is trivially polynomial.
rubric: States the map $(G, k)$ to $(G, n-k)$
rubric: Proves independent set implies vertex cover (the complement)
rubric: Proves the converse direction
diff: 3
tag: reductions
```

```quiz
type: mcq
q: In the standard reduction of 3-SAT to Independent Set, the target independent-set size is
opt: Number of variables
opt*: Number of clauses
opt: Number of literals
opt: Number of edges
exp: One literal is chosen from each clause triangle, and conflicting literals are joined by edges.
diff: 2
tag: reductions
```

```quiz
type: tf
q: If someone finds a polynomial-time algorithm for any single NP-complete problem, then $P=NP$.
ans: true
exp: Every NP problem reduces to it in polynomial time, so all of NP would be in P.
diff: 1
tag: np
```

```cards
front: NP (verifier definition)
back: Yes-instances have polynomial-size certificates verifiable in polynomial time. P is contained in NP.
front: NP-complete
back: In NP and NP-hard (every NP problem reduces to it).
front: Direction of a reduction
back: To show $B$ is hard, reduce a known-hard $A$ to $B$ ($A\le_p B$).
front: IS $\le_p$ VC
back: $S$ independent iff $V$ minus $S$ is a vertex cover; $k \leftrightarrow n-k$.
front: Cook-Levin
back: SAT is NP-complete; encode a machine's computation tableau as a CNF formula.
```
