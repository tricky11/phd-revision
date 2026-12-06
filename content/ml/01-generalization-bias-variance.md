---
id: ml-01
subject: ml
order: 1
title: "Learning setup, bias–variance, regularization, model selection"
minutes: 30
summary: "The supervised learning framework, risk and empirical risk minimisation, the bias–variance decomposition, cross-validation, and evaluation metrics for classification."
---

## 1.1 The supervised learning framework

**Setting.**
- *Data:* training pairs $(x_1,y_1),\dots,(x_n,y_n)$, drawn independently from an unknown distribution $\mathcal D$. Each $x_i$ is a feature vector and $y_i$ its label.
- *Hypothesis class:* a set $\mathcal H$ of candidate predictors $f$, for example all linear functions.
- *Loss function:* $\ell(\hat y,y)$, measuring the cost of predicting $\hat y$ when the true label is $y$. An example is the squared loss $(\hat y-y)^2$.

**Definition 1.1.** The *risk* (generalisation error, test error) of a predictor $f$ is its expected loss on a new example:

$$
R(f)=E_{(x,y)\sim\mathcal D}\big[\ell(f(x),y)\big].
$$

The risk cannot be computed, because $\mathcal D$ is unknown.

**Definition 1.2.** *Empirical risk minimisation* (ERM) selects

$$
\hat f=\arg\min_{f\in\mathcal H}\ \frac1n\sum_{i=1}^n\ell\big(f(x_i),y_i\big).
$$

The training error of $\hat f$ is an optimistically biased estimate of its risk, because $\hat f$ was selected to fit those same points. *Overfitting* is the situation in which the training error is low but the risk is high: the fitted model reflects noise in the sample rather than structure in $\mathcal D$.

## 1.2 The bias–variance decomposition

**Setting.**
- The response follows $y=f(x)+\varepsilon$, where $f$ is the true regression function and $\varepsilon$ is noise with $E[\varepsilon]=0$ and $\mathrm{Var}(\varepsilon)=\sigma^2$.
- The estimator $\hat f$ is fitted to a random training set, so for a fixed input $x$ the prediction $\hat f(x)$ is a random variable.

Expectations below are taken over the training set and over the noise in a new response $y$ at $x$.

**Theorem 1.3 (bias–variance decomposition).** Under squared loss, at a fixed $x$,

$$
E\big[(y-\hat f(x))^2\big]=\underbrace{\big(E[\hat f(x)]-f(x)\big)^2}_{\text{bias}^2}+\underbrace{\mathrm{Var}\big(\hat f(x)\big)}_{\text{variance}}+\underbrace{\sigma^2}_{\text{irreducible noise}}.
$$

*Proof sketch.* Write

$$
y-\hat f=\big(f-E\hat f\big)+\big(E\hat f-\hat f\big)+\varepsilon
$$

and expand the square. The cross terms have zero expectation, because the new noise $\varepsilon$ is independent of the training set with mean zero, and $E\big[E\hat f-\hat f\big]=0$. $\square$

**Interpretation of the terms.**
- *Bias* is the deviation of the average prediction from the truth. It is systematic error, typical of models too restricted to represent $f$; a linear fit to a curved function errs in the same way for every training set.
- *Variance* is the variability of the prediction across training sets. It measures sensitivity to the particular sample and is typical of highly flexible models.
- *Irreducible noise* $\sigma^2$ is the variability of $y$ about $f(x)$. No predictor can remove it.

**The trade-off.** Increasing model complexity typically lowers bias and raises variance, so test error is U-shaped as a function of complexity.
- Regularisation, additional data and averaging reduce variance.
- Richer features or models reduce bias.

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

## 1.3 Model selection

**Validation.** In *$k$-fold cross-validation*:
1. Partition the data into $k$ folds.
2. Fit on $k-1$ folds and evaluate on the remaining fold.
3. Rotate through all $k$ folds and average the $k$ validation scores.

Hyperparameters are chosen by validation score. The final performance estimate must come from a separate *test set* that played no part in model selection; otherwise the selection process biases the estimate upwards.

**Temporal data.** For time series, validation must respect time order (*forward chaining*: fit on the past, evaluate on the subsequent period).
- Random $k$-fold splits allow information from the future to leak into training.
- Features computed with future information (*look-ahead bias*) inflate apparent performance in the same way.

## 1.4 Evaluation metrics for classification

Let $\mathrm{TP}$, $\mathrm{FP}$ and $\mathrm{FN}$ denote the numbers of true positives, false positives and false negatives.

| Metric | Definition | Quantity measured |
| --- | --- | --- |
| Precision | $\dfrac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FP}}$ | Fraction of predicted positives that are positive |
| Recall | $\dfrac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FN}}$ | Fraction of actual positives that are detected |
| $F_1$ | $\dfrac{2\cdot\text{precision}\cdot\text{recall}}{\text{precision}+\text{recall}}$ | Harmonic mean of precision and recall |

The *ROC-AUC* is the probability that a randomly chosen positive example receives a higher score than a randomly chosen negative one. It summarises ranking quality across all thresholds.

Under severe class imbalance (fraud detection, default prediction) accuracy is uninformative, since the constant majority-class predictor attains high accuracy.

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
back: Precision $=\mathrm{TP}/(\mathrm{TP}+\mathrm{FP})$; recall $=\mathrm{TP}/(\mathrm{TP}+\mathrm{FN})$.
front: Time-series validation
back: Forward chaining; avoid look-ahead leakage.
```
