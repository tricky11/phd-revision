---
id: algo-07
subject: algorithms
order: 7
title: "NP-completeness and reductions"
minutes: 30
summary: "The classes P and NP defined through verification, polynomial-time reductions and their direction, and the standard chain of NP-complete problems with two reductions proved in full."
---

## 7.1 The classes P and NP

**Definition 7.1.**
- **P** is the class of decision problems solvable in polynomial time.
- **NP** is the class of decision problems whose yes-instances have a *certificate* that can be checked in polynomial time. Equivalently, NP consists of the problems solvable in polynomial time by a non-deterministic machine.

**Example 7.2.** For the question "does graph $G$ have a Hamiltonian cycle?", a certificate is the cycle itself. Checking that it visits every vertex exactly once and uses only edges of $G$ takes polynomial time, even though *finding* such a cycle may not.

**Remarks.**
- $\mathrm{P}\subseteq\mathrm{NP}$: a problem solvable in polynomial time needs no certificate. NP is therefore *not* the class of problems that cannot be solved in polynomial time.
- $\mathrm{NP}\subseteq\mathrm{EXP}$, since all candidate certificates can be enumerated and checked.

## 7.2 Reductions

**Definition 7.3.** A *polynomial-time reduction* $A\le_p B$ is a polynomial-time computable map $f$ from instances of $A$ to instances of $B$ such that

$$
x\text{ is a yes-instance of }A\iff f(x)\text{ is a yes-instance of }B.
$$

The notation $A\le_p B$ reads "$A$ is no harder than $B$": a fast algorithm for $B$, composed with $f$, gives a fast algorithm for $A$.

**Definition 7.4.**
- A problem $B$ is *NP-hard* if $A\le_p B$ for every $A\in\mathrm{NP}$.
- $B$ is *NP-complete* if it is NP-hard and belongs to NP.

**Proposition 7.5.** If some NP-complete problem lies in P, then $\mathrm{P}=\mathrm{NP}$.

**Direction of a hardness proof.** To prove that $B$ is NP-hard, a problem $A$ already known to be NP-hard is reduced *to* $B$, that is, one shows $A\le_p B$. Reducing $B$ to a hard problem proves nothing about the hardness of $B$; confusing the two directions is the most common error in such proofs.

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

## 7.3 The standard chain of NP-complete problems

**Theorem 7.6 (Cook–Levin).** SAT is NP-complete.

The proof encodes the computation tableau of a polynomial-time non-deterministic machine as a CNF formula that is satisfiable exactly when the machine accepts.

From SAT, further problems are shown NP-complete by a chain of reductions:

$$
\text{SAT}\le_p\text{3-SAT}\le_p\text{Independent Set}\le_p\text{Vertex Cover}.
$$

Other standard NP-complete problems include Hamiltonian cycle, the decision version of the travelling salesman problem, subset sum and knapsack, and graph colouring.

## 7.4 Two reductions

**Theorem 7.7 (Independent Set $\le_p$ Vertex Cover).** In a graph $G$ with $n$ vertices, a set $S$ is independent if and only if $V\setminus S$ is a vertex cover. Hence $G$ has an independent set of size $k$ if and only if it has a vertex cover of size $n-k$.

*Proof.* $S$ is independent exactly when no edge has both endpoints in $S$, that is, when every edge has at least one endpoint in $V\setminus S$. $\square$

**Definition 7.8.** A *3-SAT formula* is a conjunction of $m$ clauses, each a disjunction of three *literals*; a literal is a variable $x$ or its negation $\neg x$.

**Theorem 7.9 (3-SAT $\le_p$ Independent Set).** Given a 3-SAT formula with $m$ clauses, construct a graph as follows:
- for each clause, a triangle with one vertex per literal;
- an edge between every literal vertex and every vertex labelled with its negation in other clauses.

The formula is satisfiable if and only if the graph has an independent set of size $m$.

*Proof.*
- *Satisfiable $\Rightarrow$ independent set.* Fix a satisfying assignment and choose one true literal in each clause. The $m$ chosen vertices lie in different triangles, and no two are negations of each other because all are true. They form an independent set.
- *Independent set $\Rightarrow$ satisfiable.* An independent set of size $m$ contains exactly one vertex from each triangle and never contains both $x$ and $\neg x$. Setting each chosen literal true is therefore consistent, and it satisfies every clause. $\square$

The construction has polynomial size, so it is a polynomial-time reduction.

```quiz
type: explain
q: Show that Independent Set reduces to Vertex Cover in polynomial time and prove the reduction correct in both directions.
model: Given $(G, k)$, output $(G, n-k)$ where $n$ is the number of vertices. If $S$ is an independent set of size $k$ then no edge has both endpoints in $S$, so every edge has at least one endpoint in $V\setminus S$, which is therefore a vertex cover of size $n-k$. Conversely, if $C$ is a vertex cover of size $n-k$, then $V\setminus C$ has size $k$ and contains no edge (otherwise that edge would be uncovered), so it is an independent set of size $k$. The map is trivially polynomial.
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
q: If someone finds a polynomial-time algorithm for any single NP-complete problem, then $\mathrm{P}=\mathrm{NP}$.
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
back: $S$ independent iff $V\setminus S$ is a vertex cover; $k \leftrightarrow n-k$.
front: Cook-Levin
back: SAT is NP-complete; encode a machine's computation tableau as a CNF formula.
```
