---
id: ml-07
subject: ml
order: 7
title: "Clustering: k-means and hierarchical"
minutes: 25
summary: "The k-means objective and Lloyd's algorithm, initialisation and the choice of k, hierarchical clustering and linkage, and Gaussian mixture models fitted by EM."
---

## 7.1 The k-means problem

**Definition 7.1.** Given unlabelled points $x_1,\dots,x_n\in\mathbb R^d$ and an integer $k$, the *k-means problem* seeks clusters $C_1,\dots,C_k$ with centres $\mu_1,\dots,\mu_k$ that minimise the *within-cluster sum of squares*

$$
J=\sum_{c=1}^k\ \sum_{x_i\in C_c}\|x_i-\mu_c\|^2.
$$

**Algorithm 7.2 (Lloyd's algorithm).** Starting from initial centres, alternate two steps, each of which solves half of the problem exactly:
1. *Assignment:* with the centres fixed, assign each point to the cluster of its nearest centre. This is the optimal assignment for those centres.
2. *Update:* with the clusters fixed, move each centre to the mean of its points. The mean minimises the sum of squared distances to a finite set.

**Proposition 7.3 (convergence).** Neither step increases $J$, and the number of partitions of the points is finite, so Lloyd's algorithm terminates. It terminates at a *local* minimum that depends on the initialisation; finding the global minimum is NP-hard.

**Example 7.4.** In one dimension take points $1,2,9,10$ with initial centres $1$ and $10$. The assignment step yields $\{1,2\}$ and $\{9,10\}$, and the update step moves the centres to $1.5$ and $9.5$.

## 7.2 k-means in practice

- *Initialisation.* *k-means++* chooses each new centre with probability proportional to its squared distance from the nearest centre already chosen, which spreads the centres out. It is combined with several restarts, keeping the solution with the lowest $J$.
- *Cost.* Each iteration takes $O(nkd)$ time.
- *Assumptions.* k-means favours roughly spherical clusters of similar size, and it is sensitive to feature scaling and to outliers.
- *Choice of $k$.* Common criteria are the "elbow" in the plot of $J$ against $k$, the silhouette score, and validation on a downstream task.

```quiz
type: numeric
q: Points 1, 2, 9, 10 with initial centres at 1 and 10. After one Lloyd iteration, what is the new centre of the left cluster?
ans: 1.5
tol: 0.001
exp: The left cluster is {1,2}; its mean is 1.5.
diff: 1
tag: kmeans
```

```quiz
type: order
q: Put the steps of Lloyd's k-means algorithm in order.
item: Initialise the $k$ centres (for example with k-means++)
item: Assign each point to its nearest centre
item: Recompute each centre as the mean of its assigned points
item: Repeat until assignments stop changing
exp: Assignment and update steps each decrease (or keep) the objective, which guarantees convergence to a local minimum.
diff: 1
tag: kmeans
```

```quiz
type: tf
q: k-means is guaranteed to find the global minimum of its objective.
ans: false
exp: It converges only to a local minimum; the result depends on initialisation, so use k-means++ and restarts.
diff: 1
tag: kmeans
```

```quiz
type: mcq
q: Which is a weakness of k-means?
opt: It needs labels
opt*: It assumes roughly spherical, equally sized clusters and is sensitive to outliers
opt: It cannot be run on large data
opt: It always returns one cluster
exp: The mean and Euclidean distance favour compact round clusters; outliers pull centres.
diff: 2
tag: kmeans
```

## 7.3 Hierarchical clustering

*Agglomerative* clustering begins with every point in its own cluster and repeatedly merges the two closest clusters. The sequence of merges forms a tree, the *dendrogram*, which is cut at a chosen height to obtain clusters. The number of clusters need not be fixed in advance.

**Definition 7.5 (linkage).** The distance between two clusters is defined by a *linkage* rule:
- *single* linkage: the minimum pairwise distance (prone to long, chained clusters);
- *complete* linkage: the maximum pairwise distance (compact clusters);
- *average* linkage: the mean pairwise distance;
- *Ward* linkage: the increase in within-cluster variance caused by the merge.

The method requires $O(n^2)$ memory and about $O(n^2\log n)$ time, which limits it to moderately sized data sets.

## 7.4 Gaussian mixture models

**Definition 7.6.** A *Gaussian mixture model* (GMM) with $k$ components has density

$$
p(x)=\sum_{c=1}^k\pi_c\,N(x;\mu_c,\Sigma_c),
$$

where
- $\pi_c$ is the *mixing weight*, the probability that a point comes from component $c$;
- $\mu_c$ and $\Sigma_c$ are that component's mean and covariance.

**Algorithm 7.7 (EM for GMMs).** The *expectation–maximisation* algorithm alternates two steps, in parallel with Lloyd's algorithm:
- *E-step:* compute the *responsibilities* $r_{ic}=P(\text{component } c\mid x_i)$ by Bayes' theorem. These are soft assignments; a point between two components may be divided between them.
- *M-step:* re-estimate $\pi_c$, $\mu_c$ and $\Sigma_c$ as responsibility-weighted fractions, means and covariances.

No EM iteration decreases the likelihood.

**Relation to k-means.** Take equal spherical covariances $\Sigma_c=\sigma^2I$ and let $\sigma\to0$. Every responsibility then tends to $0$ or $1$, a hard assignment, and EM reduces to Lloyd's algorithm.

```quiz
type: mcq
q: Single linkage defines the distance between two clusters as
opt: The distance between centroids
opt*: The minimum pairwise distance between members
opt: The maximum pairwise distance
opt: The average distance to the global mean
exp: Single linkage tends to form long chains; complete linkage uses the maximum and gives compact clusters.
diff: 2
tag: hierarchical
```

```quiz
type: explain
q: Compare k-means and hierarchical clustering, and say how k-means relates to a Gaussian mixture model.
model: k-means needs $k$ in advance, runs in about $O(nkd)$ per iteration, converges to a local minimum and favours round clusters of similar size. Agglomerative hierarchical clustering needs no $k$ up front and produces a dendrogram that can be cut at any level, but costs $O(n^2)$ memory so it suits smaller data; the result depends on the linkage (single can chain, complete and Ward are compact). A Gaussian mixture fitted with EM uses soft assignments and per-cluster covariances; k-means is the limiting case with equal spherical covariances and hard assignments.
rubric: Contrasts need for $k$, scalability, and cluster-shape assumptions
rubric: Mentions linkage and the dendrogram
rubric: States k-means as a hard-assignment, spherical-covariance limit of a GMM
diff: 2
tag: clustering
```

```cards
front: Lloyd's algorithm
back: Assign each point to the nearest centre; set centres to cluster means; repeat. Converges to a local minimum.
front: k-means++
back: Seeds centres far apart (probability proportional to squared distance); reduces bad local minima.
front: Linkage types
back: Single linkage (minimum distance), complete (maximum distance), average, Ward (variance increase).
front: k-means vs GMM
back: k-means = hard assignment, equal spherical covariances limit of a GMM fit by EM.
```
