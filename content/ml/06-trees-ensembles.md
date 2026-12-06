---
id: ml-06
subject: ml
order: 6
title: "Decision trees, bagging and boosting"
minutes: 30
summary: "Impurity measures and information gain, the variance of decision trees, bagging and random forests, AdaBoost and gradient boosting."
---

## 6.1 Decision trees

A *decision tree* partitions the feature space recursively by axis-aligned tests such as $x_3\le 2.5$. At each node the test is chosen to make the child nodes as *pure* as possible, that is, each dominated by a single class. A leaf predicts the majority class of its training points, or their mean in regression.

**Definition 6.1 (impurity measures).** Let $p_k$ be the fraction of a node's points that belong to class $k$, out of $K$ classes.
- *Entropy:* $H=-\sum_k p_k\log_2p_k$, the average number of bits required to encode a label. It is $0$ for a pure node and $\log_2K$ when all classes are equally frequent.
- *Gini impurity:* $G=1-\sum_k p_k^2$, the probability that two points drawn at random from the node carry different labels.

**Definition 6.2.** The *information gain* of a split is the parent impurity minus the weighted average impurity of the children, each child weighted by its share $n_c/n$ of the points:

$$
\mathrm{IG}=H(\text{parent})-\sum_{c\,\in\,\text{children}}\frac{n_c}{n}\,H(c).
$$

**Example 6.3.** A parent node with 8 positives and 8 negatives has $H=1$. A split sends 6 positives and 2 negatives to the left child, and 2 positives and 6 negatives to the right. Each child has $H\approx0.811$, so $\mathrm{IG}\approx1-0.811=0.189$ bits.

**Properties.**
- Trees accept mixed feature types, require no feature scaling and are readily interpretable.
- A fully grown tree can fit every training point, noise included. It has low bias but *high variance*: a slightly different sample produces a very different tree.
- Variance is controlled by limiting depth, requiring a minimum leaf size, or pruning.

```quiz
type: numeric
q: A node has two classes in proportions 0.5 and 0.5. What is its entropy in bits?
ans: 1
tol: 0.001
exp: $-0.5\log_2 0.5-0.5\log_2 0.5=1$ bit, the maximum for two classes.
diff: 1
tag: entropy
```

```quiz
type: numeric
q: A node has class proportions 0.8 and 0.2. What is its Gini impurity?
ans: 0.32
tol: 0.001
exp: $1 - (0.64 + 0.04) = 0.32$.
diff: 1
tag: gini
```

```quiz
type: mcq
q: A fully grown decision tree typically has
opt: High bias and low variance
opt*: Low bias and high variance
opt: High bias and high variance
opt: Low bias and low variance
exp: It can fit the training data perfectly, and small changes in the data change the tree a lot.
diff: 1
tag: trees
```

## 6.2 Bagging and random forests

**Algorithm 6.4 (bagging, bootstrap aggregation).**
1. Draw $B$ *bootstrap samples*, each consisting of $n$ points drawn with replacement from the training set.
2. Fit one model to each sample.
3. Average the predictions (regression) or take a majority vote (classification).

**Proposition 6.5 (variance of an average).** Suppose each model's prediction has variance $\sigma^2$ and each pair of predictions has correlation $\rho$. The average of $B$ predictions has variance

$$
\rho\,\sigma^2+\frac{1-\rho}{B}\,\sigma^2.
$$

**Consequences.**
- The second term vanishes as $B$ grows; the first does not.
- Bagging is therefore most effective for unstable (high-variance) models whose predictions are not strongly correlated.
- The bias is unchanged, since the averaged model is no simpler than its components.

**Random forests.** A *random forest* is bagged trees in which each split considers only a random subset of the features, commonly about $\sqrt d$ of them. This prevents all trees from splitting on the same dominant feature and so lowers $\rho$.

**Out-of-bag estimation.** Each bootstrap sample omits about $1/e\approx37\%$ of the points. Predicting each point using only the trees that did not see it gives a validation estimate at no extra cost.

## 6.3 Boosting

*Boosting* builds models sequentially, each new model concentrating on the errors of the current ensemble. Combining many weak, high-bias learners, such as depth-1 trees ("stumps"), in this way chiefly reduces *bias*.

**Algorithm 6.6 (AdaBoost).** Every training point carries a weight, initially uniform. In round $t$:
1. Fit a weak learner $h_t$ to the weighted data; let $\varepsilon_t$ be its weighted error rate.
2. Assign it the vote

   $$
   \alpha_t=\tfrac12\ln\frac{1-\varepsilon_t}{\varepsilon_t}.
   $$

   The vote is large when $\varepsilon_t$ is small, and zero when $\varepsilon_t=\tfrac12$ (chance level).
3. Multiply the weights of misclassified points by $e^{\alpha_t}$ and those of correctly classified points by $e^{-\alpha_t}$, then renormalise. The next learner thus concentrates on the difficult points.

The final classifier is $\mathrm{sign}\big(\sum_t\alpha_th_t(x)\big)$.

**Gradient boosting.** The ensemble $F(x)=\sum_t\eta\,h_t(x)$ is regarded as a function being optimised by gradient descent in function space. Each new tree is fitted to the negative gradient of the loss at the current predictions.
- For squared loss the negative gradient is the residual vector $y_i-F(x_i)$, so each tree is fitted to the current errors.
- The learning rate $\eta$ (*shrinkage*) keeps each step small.

**Overfitting.** Boosting can overfit when run for too many rounds, particularly with noisy labels. Shrinkage and early stopping on a validation set are the standard remedies.

```quiz
type: mcq
q: Which statement is correct?
opt: Bagging mainly reduces bias; boosting mainly reduces variance
opt*: Bagging mainly reduces variance; boosting mainly reduces bias
opt: Both mainly reduce noise
opt: Neither changes the bias-variance trade-off
exp: Averaging independent-ish models cuts variance; sequentially fitting residuals cuts bias.
diff: 2
tag: ensembles
```

```quiz
type: fill
q: In a random forest each split considers only a random {{s}} of the features, which {{d}} the trees and lowers the variance of the average.
blank: s | subset
blank: d | decorrelates | de-correlates | decorrelate
exp: Lower correlation between trees gives a larger variance reduction when averaging.
diff: 2
tag: random-forest
```

```quiz
type: tf
q: In AdaBoost, misclassified examples get higher weights in the next round.
ans: true
exp: This makes the next weak learner concentrate on the hard examples.
diff: 1
tag: adaboost
```

```quiz
type: explain
q: Compare bagging and boosting: how they train models, which part of the error they reduce, and when each can fail.
model: Bagging trains models independently on bootstrap resamples and averages them; it mainly reduces variance and works well with high-variance, low-bias learners such as deep trees. Boosting trains models sequentially, each correcting the errors of the ensemble so far (by reweighting points in AdaBoost or fitting the residual gradient in gradient boosting); it mainly reduces bias and works with weak, high-bias learners such as shallow trees. Bagging cannot fix a biased model, and boosting can overfit noisy labels or when run too long, so it needs shrinkage and early stopping.
rubric: Parallel bootstrap averaging versus sequential error correction
rubric: Variance reduction versus bias reduction
rubric: Mentions a failure mode (boosting overfits noise; bagging cannot reduce bias)
diff: 2
tag: ensembles
```

```cards
front: Entropy and Gini
back: $H=-\sum_k p_k\log_2 p_k$; $G=1-\sum_k p_k^2$. Information gain = parent impurity $-$ weighted children impurity.
front: Bagging
back: Bootstrap + average; reduces variance. Random forest adds random feature subsets.
front: AdaBoost
back: Reweight misclassified points; $\alpha_t=\tfrac12\ln\frac{1-\varepsilon_t}{\varepsilon_t}$; final $=\mathrm{sign}\big(\sum_t\alpha_t h_t(x)\big)$.
front: Gradient boosting
back: Each tree fits the negative gradient (residuals for squared loss); use shrinkage.
```
