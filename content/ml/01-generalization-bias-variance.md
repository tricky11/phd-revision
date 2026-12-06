---
id: ml-01
subject: ml
order: 1
title: "Learning setup, bias–variance, regularization, model selection"
minutes: 30
summary: "Empirical risk minimisation, the bias–variance decomposition you could not state, cross-validation and evaluation metrics."
---

## The setup

**The ingredients of supervised learning.**
- Data: training pairs $(x_1,y_1),\dots,(x_n,y_n)$, drawn independently from an unknown distribution $\mathcal D$. Here $x_i$ is a feature vector and $y_i$ its label.
- A **hypothesis class** $\mathcal H$: the set of functions we allow, for example all linear functions.
- A **loss** $\ell(\hat y,y)$ measuring how bad a prediction $\hat y$ is when the truth is $y$, for example the squared error $(\hat y-y)^2$.

**What we want.** The **risk**, or test error, $R(f)=E_{(x,y)\sim\mathcal D}\big[\ell(f(x),y)\big]$: the average loss on fresh data. We cannot compute it, because $\mathcal D$ is unknown.

**What we can do.** **Empirical risk minimisation** (ERM) minimises the training average instead:

$$
\hat f=\arg\min_{f\in\mathcal H}\ \frac1n\sum_{i=1}^n\ell\big(f(x_i),y_i\big).
$$

Training error is an *optimistic* estimate of the risk, because $\hat f$ was chosen to fit exactly those points. **Overfitting** means low training error with high test error: the model has memorised noise in the sample rather than learned the pattern.

## Bias–variance decomposition

**The setting.**
- The truth is $y=f(x)+\varepsilon$, where $f$ is the true function and $\varepsilon$ is noise with $E[\varepsilon]=0$ and $\mathrm{Var}(\varepsilon)=\sigma^2$.
- We learn $\hat f$ from a training set that is itself random. A different sample would give a different $\hat f$, so $\hat f(x)$ is a random variable.

**The thought experiment.** Imagine repeating the whole experiment many times: draw a new training set, refit, and predict at the same point $x$. The expectations below average over those repetitions and over the noise in the new $y$. With squared loss,

$$
E\big[(y-\hat f(x))^2\big]=\underbrace{\big(E[\hat f(x)]-f(x)\big)^2}_{\text{bias}^2}+\underbrace{\mathrm{Var}\big(\hat f(x)\big)}_{\text{variance}}+\underbrace{\sigma^2}_{\text{irreducible noise}}.
$$

**What each term means.**
- **Bias** is how far the *average* prediction is from the truth. It is systematic error, from a model too simple to represent $f$: a straight line fitted to a curve misses in the same way every time.
- **Variance** is how much the prediction jumps around from one training sample to another. It measures sensitivity to the particular sample; a very flexible model chases the noise in each sample.
- **Noise** $\sigma^2$ is randomness in $y$ itself. No model can remove it.

*Picture:* throwing darts. Bias is how far the centre of your cluster is from the bullseye; variance is how spread the cluster is.

**Why the cross terms vanish.** Write $y-\hat f=(f-E\hat f)+(E\hat f-\hat f)+\varepsilon$ and square. The new noise $\varepsilon$ is independent of the training set and has mean zero, and $E\big[E\hat f-\hat f\big]=0$, so every cross term has expectation zero. **More complexity: lower bias, higher variance.** The test error is U-shaped in complexity. Regularisation, more data and averaging reduce variance; richer features reduce bias.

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

**Metrics** for binary classification are built from the counts of true positives $\mathrm{TP}$, false positives $\mathrm{FP}$ and false negatives $\mathrm{FN}$:

| Metric | Formula | Question it answers |
| --- | --- | --- |
| Precision | $\dfrac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FP}}$ | Of the cases I flagged, how many were real? |
| Recall | $\dfrac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FN}}$ | Of the real cases, how many did I catch? |
| $F_1$ | $\dfrac{2\cdot\text{precision}\cdot\text{recall}}{\text{precision}+\text{recall}}$ | A single number that is low if either one is low |

ROC-AUC measures ranking quality across all thresholds. It is the probability that a random positive is scored above a random negative.

With imbalanced classes (fraud, defaults) accuracy is misleading: always predicting the majority class scores well while catching nothing.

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
back: Precision $=\mathrm{TP}/(\mathrm{TP}+\mathrm{FP})$; recall $=\mathrm{TP}/(\mathrm{TP}+\mathrm{FN})$.
front: Time-series validation
back: Forward chaining; avoid look-ahead leakage.
```
