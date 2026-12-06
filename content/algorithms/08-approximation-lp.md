---
id: algo-08
subject: algorithms
order: 8
title: "Approximation algorithms and linear programming"
minutes: 35
summary: "Approximation ratios, the 2-approximation for vertex cover with its proof, set cover, TSP and FPTAS, then linear programming duality and LP rounding."
---

## 8.1 Approximation ratios

**Definition 8.1.** For a minimisation problem, an algorithm is an *$\alpha$-approximation* if on every instance it returns a feasible solution of cost $\mathrm{ALG}\le\alpha\cdot\mathrm{OPT}$, where $\mathrm{OPT}$ is the optimal cost.

**Proof pattern.** Since $\mathrm{OPT}$ is unknown, an approximation guarantee is proved by identifying a quantity $\mathrm{LB}$ that is easy to relate to the output and satisfies $\mathrm{LB}\le\mathrm{OPT}$, then showing $\mathrm{ALG}\le\alpha\cdot\mathrm{LB}$.

## 8.2 Vertex cover

**Algorithm 8.2.** Compute a *maximal* matching $M$, by repeatedly selecting an edge that shares no endpoint with the edges already selected until no such edge remains. Output all $2\lvert M\rvert$ endpoints of the edges of $M$.

**Theorem 8.3.** Algorithm 8.2 is a 2-approximation for minimum vertex cover.

*Proof.*
- *Feasibility.* Suppose some edge were uncovered. Then neither of its endpoints is matched, so the edge could be added to $M$, contradicting maximality.
- *Lower bound.* Any vertex cover contains at least one endpoint of each edge of $M$. The edges of $M$ share no endpoints, so $\mathrm{OPT}\ge\lvert M\rvert$.
- *Ratio.* $\mathrm{ALG}=2\lvert M\rvert\le2\,\mathrm{OPT}$. $\square$

## 8.3 Further results

- **Set cover.** The greedy algorithm, which repeatedly selects the set covering the most uncovered elements, is an $H_n\approx\ln n$ approximation. This ratio is essentially the best possible in polynomial time.
- **Metric TSP.** Build a minimum spanning tree, double its edges, take an Euler tour and shortcut repeated vertices; the result is a 2-approximation. Christofides' algorithm improves the factor to $1.5$.
- **General TSP** admits no constant-factor approximation unless $\mathrm{P}=\mathrm{NP}$.
- **Knapsack** admits a fully polynomial-time approximation scheme (FPTAS).

```quiz
type: explain
q: Give a 2-approximation for minimum vertex cover and prove its approximation ratio.
model: Find a maximal matching $M$ and output the set of all endpoints of its edges, which has $2|M|$ vertices. It is a vertex cover because an uncovered edge would have both endpoints unmatched and could be added to $M$, contradicting maximality. Any vertex cover must include at least one endpoint of every edge of $M$, and the edges of $M$ are pairwise disjoint, so $\mathrm{OPT}$ is at least $|M|$. Therefore the output size $2|M|$ is at most 2 $\mathrm{OPT}$.
rubric: Describes the maximal matching algorithm and outputs both endpoints
rubric: Argues that the output covers every edge using maximality
rubric: Shows $\mathrm{OPT} \ge |M|$ because matching edges are disjoint, giving the ratio 2
diff: 3
tag: vertex-cover
```

```quiz
type: mcq
q: The greedy algorithm for set cover (always choose the set covering the most uncovered elements) has approximation ratio
opt: 2
opt*: $H_n\approx\ln n$
opt: 1.5
opt: It has no guarantee
exp: Logarithmic, and by hardness results essentially optimal unless $\mathrm{P}=\mathrm{NP}$.
diff: 2
tag: set-cover
```

```quiz
type: tf
q: For general (non-metric) TSP there is a polynomial-time constant-factor approximation unless $\mathrm{P}=\mathrm{NP}$.
ans: false
exp: General TSP cannot be approximated within any constant factor unless $\mathrm{P}=\mathrm{NP}$; the 2- and 1.5-factors need the triangle inequality.
diff: 3
tag: tsp
```

## 8.4 Linear programming

**Definition 8.4.** A *linear programme* (LP) in standard form is

$$
\min_x\ c^\top x\quad\text{subject to}\quad Ax\ge b,\ x\ge0.
$$

**Properties.**
- The feasible set is a polyhedron. An optimum, if one exists, is attained at a vertex.
- The *simplex method* moves between adjacent vertices. It has exponential worst-case running time but performs very well in practice.
- The *ellipsoid* and *interior-point* methods solve LPs in polynomial time.

## 8.5 Duality

**Definition 8.5.** The *dual* of the LP in Definition 8.4 is

$$
\max_y\ b^\top y\quad\text{subject to}\quad A^\top y\le c,\ y\ge0.
$$

**Derivation.** Multiply the $i$-th primal constraint by $y_i\ge0$ and add the results, obtaining $y^\top Ax\ge y^\top b$. If moreover $A^\top y\le c$, then for every feasible $x\ge0$,

$$
c^\top x\ \ge\ y^\top Ax\ \ge\ b^\top y.
$$

Every dual-feasible $y$ thus certifies the lower bound $b^\top y$ on the primal minimum, and the dual problem seeks the best such bound.

**Theorem 8.6 (weak duality).** Every dual-feasible objective value is at most every primal-feasible objective value.

**Theorem 8.7 (strong duality).** If either the primal or the dual has a finite optimum, then both do, and the two optimal values are equal.

**Remarks.**
- Maximum flow and minimum cut form a primal–dual pair of LPs.
- In approximation algorithms, a dual-feasible solution is the standard means of proving a lower bound on $\mathrm{OPT}$.

## 8.6 LP relaxation and rounding

**Example 8.8 (vertex cover).**
1. *Integer programme.* Let $x_v=1$ if vertex $v$ belongs to the cover and $0$ otherwise. Minimum vertex cover is

   $$
   \min\sum_v x_v\quad\text{subject to}\quad x_u+x_v\ge1\ \text{for each edge }\{u,v\},\quad x_v\in\{0,1\}.
   $$

   This problem is NP-hard.
2. *Relaxation.* Replace $x_v\in\{0,1\}$ by $0\le x_v\le1$ and solve the resulting LP in polynomial time. The relaxation has more feasible solutions, so its optimum satisfies $\mathrm{LP}^*\le\mathrm{OPT}$.
3. *Rounding.* Output $C=\{v: x_v\ge\tfrac12\}$.

**Theorem 8.9.** The rounded set $C$ is a vertex cover with $\lvert C\rvert\le2\,\mathrm{OPT}$.

*Proof.*
- *Feasibility.* Each edge satisfies $x_u+x_v\ge1$, so at least one endpoint has $x\ge\frac12$.
- *Cost.* Each chosen vertex has $x_v\ge\frac12$, so $\lvert C\rvert\le2\sum_v x_v=2\,\mathrm{LP}^*\le2\,\mathrm{OPT}$. $\square$

```quiz
type: mcq
q: Weak duality for an LP says that
opt: Primal and dual optima are always equal
opt*: Any dual-feasible objective value bounds the primal optimum (it is a lower bound for a minimisation primal)
opt: The dual has more variables than the primal
opt: The dual is always infeasible
exp: Every feasible dual solution certifies a lower bound on the primal minimum. Equality at the optimum is strong duality.
diff: 2
tag: lp-duality
```

```quiz
type: fill
q: In the LP relaxation rounding for vertex cover we include every vertex with $x_v\ge{{t}}$, which loses a factor of at most {{f}}.
blank: t | 1/2 | 0.5
blank: f | 2
exp: Each edge constraint forces one endpoint to have value at least $\tfrac{1}{2}$, and rounding at most doubles each value.
diff: 2
tag: rounding
```

```quiz
type: tf
q: An LP optimum, when it exists, can always be found at a vertex of the feasible polyhedron.
ans: true
exp: For a linear objective over a polyhedron with at least one vertex (e.g. $x \ge 0$), a vertex is optimal whenever an optimum exists.
diff: 2
tag: lp-geometry
```

```cards
front: Vertex cover 2-approximation
back: Maximal matching, output both endpoints. $\mathrm{OPT} \ge |M|$, $\mathrm{ALG} = 2|M|$.
front: Greedy set cover ratio
back: $H_n \approx \ln n$.
front: Metric TSP
back: MST, double edges, shortcut: factor 2; Christofides 1.5. General TSP: no constant factor.
front: LP duality
back: Weak: dual objective $\le$ primal objective. Strong: equal at the optimum.
front: LP rounding for VC
back: Relax $x_v\in\{0,1\}$ to $x_v\in[0,1]$, solve the LP, take every $v$ with $x_v \ge \tfrac12$: a 2-approximation.
```
