---
id: ml-10
subject: ml
order: 10
title: "Interview drill: ML concepts out loud"
minutes: 40
summary: "Conceptual review questions on machine learning that test understanding rather than recall, each with a model answer and a rubric."
---

## 10.1 Conceptual review questions

The questions below are intended for oral practice. Each should be answered aloud in about 60–90 seconds before the model answer is consulted. A complete answer states the claim, gives the reason, and supports it with one example or formula; the rubric lists the points it should cover.

```quiz
type: explain
q: What is overfitting and how would you detect and fix it?
model: Overfitting means the model fits noise in the training data, so training error is low but error on new data is high. Detect it with a held-out validation set or cross-validation: a large gap between training and validation error, or validation error rising while training error keeps falling. Fixes: more data, simpler models, regularisation (L2, L1, dropout, early stopping), feature selection, ensembling by bagging, data augmentation. The underlying cause is high variance.
rubric: Defines overfitting as low train error with high test error
rubric: Describes detection with held-out data
rubric: Lists at least three remedies and ties to variance
diff: 1
tag: generalization
```

```quiz
type: explain
q: Logistic regression versus linear regression for a binary target: why not use least squares?
model: Linear regression predicts an unbounded real value and its squared-error loss assumes Gaussian noise, which does not match a $\{0,1\}$ label; its predictions can fall outside [0,1] and the fit is sensitive to outliers far from the boundary. Logistic regression models the probability through a sigmoid and maximises the Bernoulli likelihood (minimises cross-entropy), giving calibrated probabilities and a convex loss with a linear decision boundary in the feature space.
rubric: Notes predictions outside [0,1] and the mismatch of the Gaussian noise assumption
rubric: Describes the sigmoid with the Bernoulli likelihood
rubric: Mentions convexity or the linear log-odds
diff: 2
tag: logistic
```

```quiz
type: explain
q: Explain the difference between generative and discriminative models with an example of each, and when you might prefer each.
model: A generative model learns the joint distribution $P(x,y)=P(x\mid y)P(y)$ and classifies with Bayes' rule (naive Bayes, Gaussian discriminant analysis). A discriminative model learns $P(y\mid x)$ or the boundary directly (logistic regression, SVM, neural networks). Generative models can work with little data and can handle missing features or generate samples, but make stronger assumptions; discriminative models usually have lower asymptotic error when there is plenty of data because they spend capacity only on the decision problem.
rubric: Defines both in terms of $P(x,y)$ and $P(y\mid x)$
rubric: Gives an example of each
rubric: States a trade-off (assumptions and data size)
diff: 2
tag: generative
```

```quiz
type: explain
q: Explain what a kernel is and why the kernel trick lets an SVM learn non-linear boundaries cheaply.
model: A kernel $k(x,z)$ computes the inner product $\phi(x)^\top\phi(z)$ in some feature space. Because the SVM's training problem and prediction rule depend on the data only through inner products, we can swap in the kernel and implicitly learn a linear separator in the feature space, which is a non-linear boundary in the input space, without ever computing $\phi$ (which may be infinite-dimensional, as for the RBF kernel). The kernel matrix must be positive semi-definite, and the cost grows with the number of training points rather than the feature dimension.
rubric: Defines the kernel as an inner product in feature space
rubric: Explains that only inner products are needed
rubric: Notes the PSD condition or the cost trade-off
diff: 3
tag: kernels
```

```quiz
type: explain
q: You need a model to detect rare fraudulent transactions (0.1% positives). How do you train and evaluate it, and why is accuracy a bad metric?
model: A classifier that always predicts "not fraud" is 99.9% accurate and useless, so accuracy is misleading under class imbalance. Use precision, recall, F1, the precision-recall curve (more informative than ROC for rare positives) and cost-weighted metrics tied to the business cost of misses and false alarms. For training use class weights or resampling, and choose the decision threshold on a validation set. Split by time to avoid leaking future information, and keep an untouched test period.
rubric: Explains why accuracy fails
rubric: Names precision, recall and the PR curve
rubric: Mentions class weighting or resampling, threshold choice and time-based splits
diff: 2
tag: metrics
```

```quiz
type: explain
q: Why is PCA computed through the SVD in practice, and what are its limitations?
model: The principal directions are the right singular vectors of the centred data matrix and the eigenvalues of the covariance are the squared singular values divided by $n$. Computing the SVD directly is numerically stable and avoids explicitly forming $X^\top X$, which squares the condition number. Limitations: it is linear, so it cannot capture curved structure; it is unsupervised, so high-variance directions need not be predictive; it is sensitive to feature scale and outliers.
rubric: Links $V$ and $\sigma_i^2/n$ to the covariance eigen-decomposition
rubric: Gives the numerical-stability reason
rubric: Lists limitations (linear, unsupervised, scale and outlier sensitive)
diff: 3
tag: pca
```

```quiz
type: explain
q: In one minute, describe how a neural network learns.
model: The network defines a function from inputs to outputs through layers of weights and non-linear activations, and a loss measures how wrong its predictions are. Training repeats: run a mini-batch forward to compute the loss, use backpropagation (the chain rule) to compute the gradient of the loss with respect to every weight, and update the weights a small step opposite to the gradient with an optimiser like SGD or Adam. Over many iterations the loss decreases, and regularisation plus held-out validation guard against overfitting.
rubric: Mentions forward pass and loss
rubric: Mentions backpropagation with the chain rule
rubric: Mentions gradient-based update and regularisation or validation
diff: 1
tag: neural-networks
```

```quiz
type: explain
q: Your quant model has a great backtest but loses money live. List the most likely ML-related causes.
model: Likely causes: look-ahead bias and data leakage (features or labels using future information, random k-fold on time series); overfitting through many strategy trials and tuning on the same test period (multiple testing); non-stationarity so the training distribution no longer matches live data; ignoring transaction costs, slippage and market impact; survivorship bias in the data; and label or feature definitions that cannot be computed in real time. Remedies: forward-chaining validation, a final untouched out-of-sample period, regularisation, and realistic cost modelling.
rubric: Names leakage or look-ahead bias and time-aware validation
rubric: Names overfitting or multiple testing and non-stationarity
rubric: Mentions realistic costs or survivorship bias
diff: 2
tag: finance
```

```cards
front: Overfitting remedies
back: More data, regularisation (L1/L2, dropout, early stopping), simpler model, bagging.
front: Imbalanced classification metrics
back: Precision, recall, F1, PR curve; not accuracy.
front: Generative vs discriminative
back: $P(x,y)$ versus $P(y\mid x)$.
front: Why backtests fail live
back: Look-ahead leakage, multiple testing, non-stationarity, costs, survivorship bias.
```
