---
id: algo-04
subject: algorithms
order: 4
title: "Dynamic programming"
minutes: 35
summary: "The recipe, then weighted interval scheduling, LCS, knapsack (and why it is pseudo-polynomial) and edit distance."
---

## The recipe

DP applies when a problem has **optimal substructure** and **overlapping subproblems**. Recipe: (1) define the subproblem (the state) precisely, (2) write the recurrence, (3) give the base cases, (4) choose an evaluation order (or memoise), (5) read the answer, (6) count states $\times$ work per state.

The two conditions mean:
- **Optimal substructure:** an optimal solution is built from optimal solutions of smaller subproblems.
- **Overlapping subproblems:** a plain recursion would solve the same subproblems many times, so we store each answer once in a table.

**Weighted interval scheduling.** Interval $j$ has value $v_j$. Sort the intervals by finish time and let $p(j)$ be the last interval that finishes before interval $j$ starts, with $p(j)=0$ if there is none. Let $\mathrm{OPT}(j)$ be the best total value using only intervals $1,\dots,j$. Either the optimum uses interval $j$, in which case the rest must come from intervals $1,\dots,p(j)$, or it does not:

$$
\mathrm{OPT}(j)=\max\big\{v_j+\mathrm{OPT}(p(j)),\ \mathrm{OPT}(j-1)\big\},\qquad \mathrm{OPT}(0)=0.
$$

Sorting and computing every $p(j)$ by binary search cost $O(n\log n)$; the table itself is $O(n)$.

**Longest common subsequence.** For strings $x=x_1\dots x_m$ and $y=y_1\dots y_n$, let $L[i][j]$ be the length of the LCS of the prefixes $x_1\dots x_i$ and $y_1\dots y_j$:

$$
L[i][j]=\begin{cases}L[i-1][j-1]+1 & \text{if } x_i=y_j,\\ \max\big(L[i-1][j],\ L[i][j-1]\big) & \text{otherwise,}\end{cases}\qquad L[i][0]=L[0][j]=0.
$$

If the last characters match, use them. Otherwise one of them is not in the LCS, so drop it. Time and space are $O(mn)$. For $x=\texttt{ABCBDAB}$ and $y=\texttt{BDCABA}$ the LCS length is 4, for example $\texttt{BCBA}$.

**Edit distance.** $D[i][j]$ is the minimum number of insertions, deletions and substitutions needed to turn $x_1\dots x_i$ into $y_1\dots y_j$:

$$
D[i][j]=\min\big\{D[i-1][j]+1,\ D[i][j-1]+1,\ D[i-1][j-1]+[x_i\ne y_j]\big\}.
$$

The three options are: delete $x_i$; insert $y_j$; or match or substitute. Here $[x_i\ne y_j]$ is 1 if the characters differ and 0 otherwise. The base cases are $D[i][0]=i$ and $D[0][j]=j$.

```quiz
type: numeric
q: Length of the LCS of ABCBDAB and BDCABA?
ans: 4
tol: 0.001
exp: One LCS is BCBA, of length 4.
diff: 2
tag: lcs
```

```quiz
type: fill
q: Intervals $1,\dots,n$ are sorted by finish time and interval $j$ has value $v_j$. In weighted interval scheduling, $\mathrm{OPT}(j)$ is the best total value using intervals $1,\dots,j$, and $\mathrm{OPT}(j)=\max\{{{a}},\ \mathrm{OPT}(j-1)\}$, where $p(j)$ is the last interval that finishes before $j$ starts.
blank: a | v_j + OPT(p(j)) | v_j+OPT(p(j)) | vj + OPT(p(j))
exp: Either take interval $j$ (and then only compatible earlier intervals) or skip it.
diff: 2
tag: weighted-intervals
```

```quiz
type: order
q: Put the steps of designing a dynamic programme in a sensible order.
item: Define the subproblem (state) precisely
item: Write the recurrence relating a state to smaller states
item: Give the base cases
item: Choose an evaluation order or memoise
item: Extract the answer and count states times work per state
exp: Most mistakes come from a vague state definition; write what $\mathrm{OPT}(i,j)$ means in words first.
diff: 1
tag: dp-recipe
```

## Knapsack and pseudo-polynomial time


In the 0-1 knapsack problem, each item can be taken at most once. Item $i$ has integer weight $w_i$ and value $v_i$, and the capacity is $W$. Let $K[i][c]$ be the best value using items $1,\dots,i$ with capacity $c$. Either skip item $i$, or take it (only if $w_i\le c$) and fill the remaining capacity optimally:

$$
K[i][c]=\max\big\{K[i-1][c],\ v_i+K[i-1][c-w_i]\big\},\qquad K[0][c]=0.
$$

The table has $(n+1)(W+1)$ entries at $O(1)$ each, so time and space are $O(nW)$.

This is **pseudo-polynomial**: polynomial in the *numeric value* $W$, but $W$ occupies only $\log W$ bits of input, so the running time is exponential in the input size. That is why the algorithm does not show $\mathrm{P}=\mathrm{NP}$: knapsack is (weakly) NP-complete. It also has an **FPTAS** (scale and round the values) giving a $(1-\varepsilon)$-approximation in time polynomial in $n$ and $1/\varepsilon$.

Example: items $(w,v)$: $(1,1),(3,4),(4,5),(5,7)$, $W=7$. Best is items 2 and 3: weight 7, value 9.

```quiz
type: numeric
q: Items $(w,v)$: (1,1), (3,4), (4,5), (5,7) and capacity $W=7$. What is the best total value?
ans: 9
tol: 0.001
exp: Weights $3+4=7$ give value 9; weights $1+5=6$ give 8; nothing better fits.
diff: 2
tag: knapsack
```

```quiz
type: mcq
q: The $O(nW)$ knapsack algorithm is called pseudo-polynomial because
opt: It uses randomisation
opt*: $W$ is a number whose encoding takes only $\log W$ bits, so $nW$ is exponential in the input size
opt: It only works for small $n$
opt: It is an approximation algorithm
exp: Polynomial in the value of $W$, not in the length of its encoding.
diff: 2
tag: knapsack
```

```quiz
type: explain
q: Knapsack has an $O(nW)$ algorithm. Why does this not prove $\mathrm{P}=\mathrm{NP}$? Is knapsack NP-hard? What does an FPTAS give you?
model: $W$ is given in binary, so the input length is about $n$ plus $\log W$ bits; $nW$ is exponential in $\log W$, so $O(nW)$ is pseudo-polynomial, not polynomial. Knapsack (decision version) is NP-complete, though only weakly: it is hard only when the numbers are large. An FPTAS rounds the values to a coarser scale and runs the DP on the rounded values, returning a solution within a factor $(1-\varepsilon)$ of optimal in time polynomial in $n$ and $1/\varepsilon$.
rubric: Explains that $W$ takes $\log W$ bits so $nW$ is exponential in input size
rubric: States knapsack is NP-complete (weakly)
rubric: Describes the FPTAS: a $(1-\varepsilon)$ approximation in $\mathrm{poly}(n,1/\varepsilon)$
diff: 3
tag: knapsack
```

```quiz
type: mcq
q: Which problem is solved by the recurrence $D[i][j]=\min\{D[i-1][j]+1,\ D[i][j-1]+1,\ D[i-1][j-1]+[x_i\ne y_j]\}$?
opt: Longest common subsequence
opt*: Edit distance
opt: Knapsack
opt: Shortest path
exp: The three terms are deletion, insertion and substitution or match.
diff: 1
tag: edit-distance
```

```cards
front: DP requirements
back: Optimal substructure and overlapping subproblems.
front: Knapsack DP
back: $K[i][c]=\max(K[i-1][c], v_i+K[i-1][c-w_i])$; $O(nW)$, pseudo-polynomial.
front: LCS recurrence
back: Match: $L[i-1][j-1]+1$; else $\max(L[i-1][j], L[i][j-1])$.
front: Pseudo-polynomial
back: Polynomial in the numeric value of the input, exponential in its bit length.
```
