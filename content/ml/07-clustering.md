---
id: ml-07
subject: ml
order: 7
title: "Clustering: k-means and hierarchical"
minutes: 25
summary: "Lloyd's algorithm and its objective, initialisation and choosing k, hierarchical linkage, and the link to Gaussian mixtures."
---

## k-means

Objective: partition points into $k$ clusters to minimise the within-cluster sum of squares $\sum_{c}\sum_{x\in C_c}\|x-\mu_c\|^2$. **Lloyd's algorithm** alternates: (1) **assign** each point to its nearest centre, (2) **update** each centre to the mean of its points. Each step cannot increase the objective, and there are finitely many partitions, so it **converges**, but only to a **local** minimum that depends on the initialisation. Use **k-means++** (spread the initial centres) and several restarts. The cost per iteration is $O(nkd)$. k-means assumes roughly spherical, similarly sized clusters and is sensitive to scaling and outliers. Choose $k$ with the elbow method, silhouette score, or a validation criterion.

Example in one dimension: points $1,2,9,10$ with initial centres $1$ and $10$. Assign $\{1,2\}$ and $\{9,10\}$; the new centres are $1.5$ and $9.5$.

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

## Hierarchical clustering and mixtures

**Agglomerative** clustering starts with each point alone and repeatedly merges the two closest clusters; the result is a **dendrogram** that you cut at a chosen height. Cluster distance is defined by the **linkage**: *single* (min pairwise distance, can chain), *complete* (max pairwise distance, compact clusters), *average*, or *Ward* (minimise the increase in within-cluster variance). Cost is $O(n^2)$ memory and about $O(n^2\log n)$ time, so it suits small data sets, and you do not need to fix $k$ in advance.

**Gaussian mixture models** fit $p(x)=\sum_c\pi_c N(x;\mu_c,\Sigma_c)$ with the **EM algorithm**: E-step computes soft assignments (responsibilities), M-step re-estimates parameters. k-means is the limit of a GMM with equal spherical covariances and hard assignments.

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
