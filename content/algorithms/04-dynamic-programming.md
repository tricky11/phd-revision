---
id: algo-04
subject: algorithms
order: 4
title: "Dynamic programming"
minutes: 35
summary: "The method of dynamic programming, followed by weighted interval scheduling, longest common subsequence, edit distance, and the 0-1 knapsack problem with pseudo-polynomial time."
---

## 4.1 The method

*Dynamic programming* (DP) applies to problems with two properties.

**Definition 4.1.**
- A problem has *optimal substructure* if an optimal solution is composed of optimal solutions to smaller subproblems.
- It has *overlapping subproblems* if a plain recursive solution would solve the same subproblems repeatedly. DP stores each subproblem's answer once, in a table.

**Design procedure.**
1. Define the subproblem (the *state*) precisely.
2. Write the recurrence relating a state to smaller states.
3. Specify the base cases.
4. Choose an evaluation order in which every state is computed after those it depends on, or use memoisation.
5. Identify which entry holds the final answer.
6. Bound the running time by (number of states) $\times$ (work per state).

## 4.2 Weighted interval scheduling

**Problem 4.2.** Interval $j$ has value $v_j$. Select non-overlapping intervals of maximum total value.

**Solution.** Sort the intervals by finish time. Let $p(j)$ be the last interval that finishes before interval $j$ starts, with $p(j)=0$ if there is none. Let $\mathrm{OPT}(j)$ be the best total value using only intervals $1,\dots,j$.

Either an optimal solution uses interval $j$, in which case its remaining intervals come from $1,\dots,p(j)$, or it does not. Hence

$$
\mathrm{OPT}(j)=\max\big\{v_j+\mathrm{OPT}(p(j)),\ \mathrm{OPT}(j-1)\big\},\qquad \mathrm{OPT}(0)=0.
$$

Sorting and computing every $p(j)$ by binary search take $O(n\log n)$ time; filling the table takes $O(n)$.

## 4.3 Longest common subsequence

**Problem 4.3.** Given strings $x=x_1\dots x_m$ and $y=y_1\dots y_n$, find the length of a longest common subsequence (LCS).

**Solution.** Let $L[i][j]$ be the LCS length of the prefixes $x_1\dots x_i$ and $y_1\dots y_j$. Then

$$
L[i][j]=\begin{cases}L[i-1][j-1]+1 & \text{if } x_i=y_j,\\ \max\big(L[i-1][j],\ L[i][j-1]\big) & \text{otherwise,}\end{cases}\qquad L[i][0]=L[0][j]=0.
$$

If the last characters agree, an LCS may use them as its final character. Otherwise at least one of them does not belong to the LCS and may be dropped. Time and space are $O(mn)$.

**Example 4.4.** For $x=\texttt{ABCBDAB}$ and $y=\texttt{BDCABA}$ the LCS length is $4$; one LCS is $\texttt{BCBA}$.

## 4.4 Edit distance

**Definition 4.5.** The *edit distance* between two strings is the minimum number of single-character insertions, deletions and substitutions that transform one into the other.

**Solution.** Let $D[i][j]$ be the edit distance from $x_1\dots x_i$ to $y_1\dots y_j$. Then

$$
D[i][j]=\min\big\{D[i-1][j]+1,\ D[i][j-1]+1,\ D[i-1][j-1]+[x_i\ne y_j]\big\},
$$

with base cases $D[i][0]=i$ and $D[0][j]=j$. Here $[x_i\ne y_j]$ equals $1$ if the characters differ and $0$ otherwise. The three options correspond to:
- deleting $x_i$;
- inserting $y_j$;
- matching $x_i$ with $y_j$, or substituting one for the other.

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

## 4.5 The 0-1 knapsack problem

**Problem 4.6.** Item $i$ has integer weight $w_i$ and value $v_i$, and the knapsack has capacity $W$. Each item may be taken at most once. Maximise the total value subject to total weight at most $W$.

**Solution.** Let $K[i][c]$ be the best value achievable using items $1,\dots,i$ with capacity $c$. Either item $i$ is omitted, or it is taken (possible only if $w_i\le c$) and the remaining capacity is filled optimally:

$$
K[i][c]=\max\big\{K[i-1][c],\ v_i+K[i-1][c-w_i]\big\},\qquad K[0][c]=0.
$$

The table has $(n+1)(W+1)$ entries, each computed in $O(1)$, so time and space are $O(nW)$.

**Example 4.7.** Items $(w,v)$: $(1,1),(3,4),(4,5),(5,7)$, with $W=7$. The optimum takes items 2 and 3, with total weight $7$ and value $9$.

## 4.6 Pseudo-polynomial time

**Definition 4.8.** An algorithm runs in *pseudo-polynomial time* if its running time is polynomial in the numeric values of the input, but not necessarily in the input's length in bits.

The knapsack algorithm is pseudo-polynomial. Its running time $O(nW)$ is polynomial in the value $W$, but $W$ is written with only about $\log W$ bits, so the running time is exponential in the input size.

**Remarks.**
- The algorithm therefore does not show that $\mathrm{P}=\mathrm{NP}$; knapsack is *weakly* NP-complete.
- Knapsack admits a *fully polynomial-time approximation scheme* (FPTAS). Scaling and rounding the values gives a $(1-\varepsilon)$-approximation in time polynomial in $n$ and $1/\varepsilon$.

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
