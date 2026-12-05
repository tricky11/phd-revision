---
id: ml-06
subject: ml
order: 6
title: "Decision trees, bagging and boosting"
minutes: 30
summary: "Impurity measures and information gain, why trees have high variance, bagging and random forests, AdaBoost and gradient boosting."
---

## Decision trees

A tree recursively splits the feature space with axis-aligned tests, choosing at each node the split that most reduces **impurity**. For class proportions $p_k$: **entropy** $H=-\sum_kp_k\log_2p_k$ and **Gini** $G=1-\sum_kp_k^2$. **Information gain** = parent impurity minus the weighted average impurity of the children. Trees handle mixed feature types, need no scaling and are interpretable, but a fully grown tree **overfits** (low bias, high variance), so we limit depth or prune.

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

**Bagging** (bootstrap aggregation): train many models on bootstrap resamples and average (or vote). Averaging $B$ models with variance $\sigma^2$ and pairwise correlation $\rho$ gives variance $\rho\sigma^2+\frac{1-\rho}{B}\sigma^2$, so bagging reduces variance when the models are not perfectly correlated. **Random forests** add random feature subsets at each split to decorrelate the trees. Out-of-bag samples give a free validation estimate.

**Boosting** builds models *sequentially*, each focusing on the errors of the previous ones, to reduce **bias**. **AdaBoost**: keep sample weights; fit a weak learner with weighted error $\epsilon_t$; give it weight $\alpha_t=\tfrac12\ln\frac{1-\epsilon_t}{\epsilon_t}$; increase weights on misclassified points; final prediction is the sign of $\sum_t\alpha_th_t(x)$. **Gradient boosting** fits each new tree to the negative gradient of the loss (the residuals for squared loss). Boosting can overfit if run too long, so use shrinkage and early stopping.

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
back: $H=-\sum_i p_i\log_2 p_i$; $G=1-\sum_i p_i^2$. Information gain = parent impurity $-$ weighted children impurity.
front: Bagging
back: Bootstrap + average; reduces variance. Random forest adds random feature subsets.
front: AdaBoost
back: Reweight misclassified points; $\alpha_t=\tfrac12\ln\frac{1-\varepsilon_t}{\varepsilon_t}$; final $=\mathrm{sign}\big(\sum_t\alpha_t h_t(x)\big)$.
front: Gradient boosting
back: Each tree fits the negative gradient (residuals for squared loss); use shrinkage.
```
