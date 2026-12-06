---
id: ml-06
subject: ml
order: 6
title: "Decision trees, bagging and boosting"
minutes: 30
summary: "Impurity measures and information gain, why trees have high variance, bagging and random forests, AdaBoost and gradient boosting."
---

## Decision trees

A tree recursively splits the feature space with axis-aligned tests such as "is $x_3\le 2.5$?". At each node it chooses the test that makes the children as **pure** as possible, meaning each child is dominated by one class. Each leaf predicts the majority class (or the mean, for regression) of its training points.

**Impurity measures.** Let $p_k$ be the fraction of the node's points in class $k$.
- **Entropy:** $H=-\sum_k p_k\log_2p_k$, the average number of bits needed to encode a label. It is 0 for a pure node and $\log_2K$ when all $K$ classes are equally frequent.
- **Gini:** $G=1-\sum_k p_k^2$, the probability that two points drawn at random from the node have different labels.

**Information gain** is the parent impurity minus the weighted average impurity of the children, each child weighted by its share of the points:

$$
\mathrm{IG}=H(\text{parent})-\sum_{c\,\in\,\text{children}}\frac{n_c}{n}\,H(c).
$$

- *Example:* a parent with 8 positives and 8 negatives has $H=1$. If a split sends 6 positives and 2 negatives left, and 2 positives and 6 negatives right, each child has $H\approx0.811$, so $\mathrm{IG}\approx1-0.811=0.189$ bits.

**Strengths and weaknesses.** Trees handle mixed feature types, need no feature scaling and are easy to interpret. But a fully grown tree can fit every training point, including the noise: low bias but **high variance**, since a slightly different sample gives a very different tree. So we limit the depth, require a minimum leaf size, or prune.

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

## Bagging, random forests and boosting

### Bagging and random forests

**Bagging** (bootstrap aggregation):
1. Draw $B$ **bootstrap samples**, each $n$ points drawn with replacement from the training set.
2. Fit one model to each sample.
3. Average the predictions (regression) or take a majority vote (classification).

**Why averaging helps.** Suppose each model's prediction has variance $\sigma^2$ and each pair of models has correlation $\rho$. The average of $B$ of them has variance

$$
\rho\,\sigma^2+\frac{1-\rho}{B}\,\sigma^2.
$$

- The second term disappears as $B$ grows, but the first does not.
- So bagging helps most when the models are unstable (high variance) **and** not too correlated.
- The bias is unchanged, since the average model is no simpler than each one.

**Random forests** go further: each split considers only a random subset of the features (often about $\sqrt d$). This stops every tree from splitting on the same strong feature, which lowers $\rho$.

**Out-of-bag estimate.** Each bootstrap sample leaves out about $1/e\approx37\%$ of the points. Predicting each point with the trees that did not see it gives a free validation estimate.

### Boosting

**Boosting** builds models *sequentially*: each new model focuses on what the ensemble so far gets wrong. Combining many weak, high-bias learners (such as depth-1 "stumps") this way mainly reduces **bias**.

**AdaBoost** keeps a weight on every training point, initially equal. In round $t$:
1. Fit a weak learner $h_t$ to the weighted data, and let $\varepsilon_t$ be its weighted error rate.
2. Give it a vote $\alpha_t=\tfrac12\ln\dfrac{1-\varepsilon_t}{\varepsilon_t}$. This is large when $\varepsilon_t$ is small, and zero when $\varepsilon_t=\tfrac12$ (no better than guessing).
3. Multiply the weights of misclassified points by $e^{\alpha_t}$ and of correct ones by $e^{-\alpha_t}$, then renormalise. The next learner then concentrates on the hard points.

The final classifier is $\mathrm{sign}\big(\sum_t\alpha_th_t(x)\big)$.

**Gradient boosting** views the ensemble $F(x)=\sum_t\eta\,h_t(x)$ as a function being optimised. Each new tree is fitted to the negative gradient of the loss at the current predictions. For squared loss that gradient is just the residuals $y_i-F(x_i)$, so each tree learns to fix the current errors. The learning rate $\eta$ ("shrinkage") takes small steps.

Boosting can overfit if run too long, especially with noisy labels, so use shrinkage and early stopping on a validation set.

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
