---
id: ml-01
subject: ml
order: 1
title: "Learning setup, bias–variance, regularization, model selection"
minutes: 30
summary: "Empirical risk minimisation, the bias–variance decomposition you could not state, cross-validation and evaluation metrics."
---

## The setup

Supervised learning: data $(x_i,y_i)$ drawn from an unknown distribution, a hypothesis class $\mathcal H$ and a loss $\ell$. **Empirical risk minimisation** picks $\hat f=\arg\min_{f\in\mathcal H}\frac1n\sum_i\ell(f(x_i),y_i)$. What we care about is the **generalisation (test) error** on fresh data. Training error is an optimistic estimate of it, because $\hat f$ was fitted to those points. **Overfitting** is low training error with high test error.

## Bias–variance decomposition

Suppose $y=f(x)+\varepsilon$ with noise $E[\varepsilon]=0$, $\mathrm{Var}(\varepsilon)=\sigma^2$, and $\hat f$ is learned from a random training set. At a fixed $x$ (squared loss):
$$E\big[(y-\hat f(x))^2\big]=\underbrace{\big(E[\hat f(x)]-f(x)\big)^2}_{\text{bias}^2}+\underbrace{\mathrm{Var}\big(\hat f(x)\big)}_{\text{variance}}+\underbrace{\sigma^2}_{\text{irreducible noise}}.$$
Bias is the systematic error from a too-simple model; variance is sensitivity to the particular training sample. **More complexity: lower bias, higher variance.** The test error is U-shaped in complexity. Regularisation, more data and averaging reduce variance; richer features reduce bias.

```quiz
type: fill
q: Expected squared error = {{a}} squared + {{b}} + irreducible noise.
blank: a | bias
blank: b | variance
exp: The decomposition at a fixed input $x$, averaged over training sets and noise.
diff: 1
tag: bias-variance
```

```quiz
type: mcq
q: A model has low training error but much higher validation error. The most likely diagnosis and fix:
opt: High bias; use a more complex model
opt*: High variance (overfitting); get more data or regularise or simplify
opt: Irreducible noise; nothing helps
opt: Underfitting; train longer
exp: A large gap between training and validation error is the signature of high variance.
diff: 1
tag: bias-variance
```

```quiz
type: tf
q: Training error is an unbiased estimate of the test error.
ans: false
exp: The model was chosen to fit the training data, so training error is optimistically biased. Use held-out data.
diff: 1
tag: generalization
```

## Model selection and evaluation

**Hold-out and $k$-fold cross-validation**: split into $k$ folds, train on $k-1$, validate on the rest, average. Choose hyperparameters by validation score, then report the final number on an untouched **test set** (or the bias from selection leaks into your estimate).

**Metrics** for binary classification: precision $=\frac{TP}{TP+FP}$, recall $=\frac{TP}{TP+FN}$, $F_1$ their harmonic mean, ROC-AUC for threshold-free ranking quality. With imbalanced classes (fraud, defaults) accuracy is misleading.

**Finance caveat**: with time series use a *forward-chaining* split (train on the past, test on the future). Random k-fold leaks future information, and features computed with future data (look-ahead bias) inflate results.

```quiz
type: numeric
q: A classifier gives TP = 40, FP = 10, FN = 20. Compute the precision.
ans: 0.8
tol: 0.001
exp: $40/(40+10)=0.8$. Recall would be $40/60=0.667$.
diff: 1
tag: metrics
```

```quiz
type: mcq
q: For predicting next-month returns from a time series of features, the appropriate validation scheme is
opt: Shuffled 10-fold cross-validation
opt*: Forward-chaining (train on the past, validate on the following period)
opt: Training and testing on the same data
opt: Leave-one-out with random order
exp: Shuffling lets the model train on the future and test on the past, which overstates performance.
diff: 2
tag: validation
```

```quiz
type: explain
q: State the bias–variance decomposition and explain how model complexity and regularisation move each term.
model: Expected squared error at a point equals bias squared plus variance plus irreducible noise. Bias is the gap between the average prediction and the true function and is large for models too simple to represent it; variance is how much the prediction changes across training sets and is large for flexible models. Increasing complexity lowers bias and raises variance, so test error is U-shaped. Regularisation (ridge, lasso, early stopping, dropout) deliberately adds a little bias to reduce variance and often lowers the test error.
rubric: States error $=\mathrm{bias}^2+\mathrm{variance}+\text{noise}$
rubric: Explains the direction of change with complexity
rubric: Says regularisation trades some bias for lower variance
diff: 2
tag: bias-variance
```

```cards
front: Bias-variance decomposition
back: $E[(y-\hat f(x))^2]=\mathrm{bias}^2+\mathrm{variance}+\text{irreducible noise}$.
front: Overfitting signature
back: Low training error, high validation error (high variance).
front: k-fold cross-validation
back: Train on $k-1$ folds, validate on the rest, average; tune hyperparameters on it, final score on a held-out test set.
front: Precision and recall
back: Precision = TP/(TP+FP); recall = TP/(TP+FN).
front: Time-series validation
back: Forward chaining; avoid look-ahead leakage.
```
