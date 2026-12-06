---
id: algo-08
subject: algorithms
order: 8
title: "Approximation algorithms and linear programming"
minutes: 35
summary: "The vertex cover 2-approximation with its proof (you left this blank), set cover, TSP, FPTAS, then LP duality and rounding."
---

## Approximation

An algorithm is an **$\alpha$-approximation** if on every instance it returns a solution within a factor $\alpha$ of the optimum (cost $\le\alpha\cdot \mathrm{OPT}$ for minimisation). The proof pattern is always: find a *lower bound* on $\mathrm{OPT}$ that is easy to compute, and show your output is at most $\alpha$ times it.

**Vertex cover, factor 2.** Compute a maximal matching $M$ (greedily pick edges with no shared endpoint until none left) and output all $2|M|$ endpoints. *Feasible*: if some edge were uncovered, both of its endpoints would be unmatched and the edge could be added to $M$, contradicting maximality. *Ratio*: any cover must contain at least one endpoint of each matching edge, and matching edges are disjoint, so $\mathrm{OPT}\ge|M|$. Hence $\mathrm{ALG}=2|M|\le2\,\mathrm{OPT}$.

Other results: **Set cover** greedy (pick the set covering most uncovered elements) is an $H_n\approx\ln n$ approximation, and that is essentially tight. **Metric TSP**: build an MST, double the edges, shortcut the Euler tour: factor 2 (Christofides improves it to 1.5). General TSP has no constant-factor approximation unless $\mathrm{P}=\mathrm{NP}$. **Knapsack** has an FPTAS.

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

## Linear programming

An LP: $\min c^\top x$ subject to $Ax\ge b,\ x\ge0$. The feasible set is a polyhedron; an optimum, if it exists, is attained at a vertex. The simplex method walks vertices (exponential worst case, excellent in practice); ellipsoid and interior-point methods solve LPs in polynomial time.

**Duality.** The primal problem

$$
\min_x\ c^\top x\quad\text{s.t.}\quad Ax\ge b,\ x\ge0
$$

has the dual

$$
\max_y\ b^\top y\quad\text{s.t.}\quad A^\top y\le c,\ y\ge0.
$$

**Where the dual comes from.** Each dual variable $y_i\ge0$ multiplies the $i$-th primal constraint. Adding them up gives $y^\top Ax\ge y^\top b$. If $A^\top y\le c$, then for every feasible $x\ge0$,

$$
c^\top x\ \ge\ y^\top Ax\ \ge\ b^\top y.
$$

So every feasible $y$ certifies a lower bound $b^\top y$ on the primal minimum, and the dual searches for the best such bound.

- *Weak duality* is exactly this inequality: every dual-feasible value is at most every primal-feasible value.
- *Strong duality:* if either problem has a finite optimum, both do and the optima are equal.

Max-flow and min-cut are a primal–dual pair. In approximation algorithms, a dual solution is the standard way to prove a lower bound on $\mathrm{OPT}$.

**LP relaxation and rounding** for vertex cover:
1. **Integer program.** Write $x_v=1$ if vertex $v$ is in the cover and $0$ otherwise. Then the problem is $\min\sum_v x_v$ subject to $x_u+x_v\ge1$ for each edge $\{u,v\}$, with $x_v\in\{0,1\}$. This is still NP-hard.
2. **Relax.** Allow fractional values $0\le x_v\le1$ and solve the resulting LP in polynomial time. The relaxation has more feasible solutions, so its optimum $\mathrm{LP}^*$ satisfies $\mathrm{LP}^*\le\mathrm{OPT}$.
3. **Round.** Output $C=\{v: x_v\ge\tfrac12\}$.
   - *Feasible:* each edge has $x_u+x_v\ge1$, so at least one endpoint has $x\ge\frac12$.
   - *Cost:* every chosen vertex had $x_v\ge\frac12$, so $\lvert C\rvert\le2\sum_v x_v=2\,\mathrm{LP}^*\le2\,\mathrm{OPT}$.

This is another 2-approximation.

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
