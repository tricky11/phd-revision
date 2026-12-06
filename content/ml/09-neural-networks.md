---
id: ml-09
subject: ml
order: 9
title: "Neural networks, backpropagation and a tour of deep learning"
minutes: 40
summary: "Multi-layer perceptrons and the role of non-linear activations, backpropagation as the chain rule, vanishing gradients, optimisers and regularisation, and an overview of CNNs, RNNs and attention."
---

## 9.1 Multi-layer perceptrons

**Definition 9.1.** A *neuron* computes $a=\phi(w^\top x+b)$, where $\phi$ is an *activation function*. A *multi-layer perceptron* (MLP) composes layers of neurons:

$$
h^{(1)}=\phi\big(W^{(1)}x+b^{(1)}\big),\qquad h^{(2)}=\phi\big(W^{(2)}h^{(1)}+b^{(2)}\big),\qquad\dots
$$

Superscripts in parentheses index layers, not powers.

**The need for non-linearity.** If $\phi$ is linear, the network computes a composition of affine maps, which is itself an affine map. Additional layers then add no expressive power.

**Theorem 9.2 (universal approximation).** With a suitable non-linear activation, a network with a single hidden layer of sufficient width can approximate any continuous function on a compact set to arbitrary accuracy.

The theorem guarantees existence only. It says nothing about the width required or about whether gradient-based training will find such a network.

**Common activations.**
- sigmoid $\sigma(z)$ and $\tanh z$, which saturate for large $\lvert z\rvert$;
- the *rectified linear unit* $\mathrm{ReLU}(z)=\max(0,z)$, which is cheap to compute and does not saturate for positive inputs.

```quiz
type: tf
q: A deep network whose every layer uses the identity activation can represent more functions than a single linear layer.
ans: false
exp: Composing linear maps gives a linear map, so it collapses to one layer.
diff: 1
tag: activations
```

```quiz
type: mcq
q: Why do deep networks need non-linear activation functions?
opt: To make training faster
opt*: Otherwise the composition of layers is just one linear transformation
opt: To reduce the number of parameters
opt: To ensure the outputs sum to one
exp: Non-linearity is what lets stacked layers model non-linear relationships.
diff: 1
tag: activations
```

## 9.2 Backpropagation

Training minimises a loss $\mathcal L$ by (stochastic) gradient descent, which requires the gradient of $\mathcal L$ with respect to every weight. *Backpropagation* computes all of these gradients by the chain rule, organised so that intermediate results are reused.
- The *forward pass* computes and stores each layer's pre-activations and activations.
- The *backward pass* propagates error signals from the output towards the input.

The full gradient costs roughly as much as two forward passes.

**Notation.** For layer $l$:
- the *pre-activation* is $z^{(l)}=W^{(l)}a^{(l-1)}$ (biases omitted for brevity);
- the *activation* is $a^{(l)}=\phi(z^{(l)})$, with $a^{(0)}=x$ the input;
- the *error signal* is $\delta^{(l)}=\partial\mathcal L/\partial z^{(l)}$;
- $\odot$ denotes elementwise multiplication.

**Example 9.3 (two-layer network).** Consider

$$
z^{(1)}=W^{(1)}x,\quad a^{(1)}=\phi(z^{(1)}),\quad z^{(2)}=W^{(2)}a^{(1)},\quad \hat y=\sigma(z^{(2)}),
$$

with a sigmoid output and cross-entropy loss $\mathcal L$. The error signals are

$$
\delta^{(2)}=\hat y-y,\qquad \delta^{(1)}=\big(W^{(2)\top}\delta^{(2)}\big)\odot\phi'(z^{(1)}),
$$

and the weight gradients are

$$
\frac{\partial\mathcal L}{\partial W^{(l)}}=\delta^{(l)}\,a^{(l-1)\top}.
$$

**Derivation of each term.**
- *Output layer.* The sigmoid derivative $\hat y(1-\hat y)$ cancels against the derivative of the cross-entropy, leaving $\hat y-y$.
- *Hidden layer.* $z^{(2)}$ depends on $a^{(1)}$ through $W^{(2)}$, so by the chain rule the error passes back through $W^{(2)\top}$. Passing back through the activation multiplies it elementwise by $\phi'(z^{(1)})$.
- *Weights.* Since $z^{(l)}_j=\sum_k W^{(l)}_{jk}a^{(l-1)}_k$, we have $\partial z^{(l)}_j/\partial W^{(l)}_{jk}=a^{(l-1)}_k$. The gradient for the weight from unit $k$ to unit $j$ is therefore $\delta^{(l)}_j\,a^{(l-1)}_k$: the error at its output times the activation at its input. The outer product $\delta^{(l)}a^{(l-1)\top}$ collects these for all $j$ and $k$.

**General rule.** Each layer's error signal is the next layer's error signal multiplied by the transposed weights and then by the local derivative of the activation:

$$
\delta^{(l)}=\big(W^{(l+1)\top}\delta^{(l+1)}\big)\odot\phi'(z^{(l)}).
$$

```quiz
type: order
q: Put the steps of one training iteration of a neural network with backpropagation in order.
item: Forward pass: compute and store activations for a mini-batch
item: Compute the loss at the output
item: Backward pass: propagate deltas layer by layer using the chain rule
item: Compute gradients of the weights from the deltas and stored activations
item: Update the weights with the optimiser (SGD, Adam)
exp: Activations from the forward pass are reused in the backward pass; that reuse is what makes backprop efficient.
diff: 2
tag: backprop
```

```quiz
type: mcq
q: A network has one sigmoid output unit, $\hat y=\sigma(z^{(2)})$, where $z^{(2)}$ is its pre-activation, and is trained on label $y\in\{0,1\}$ with the cross-entropy loss $\mathcal L$. The output-layer error $\delta^{(2)}=\partial\mathcal L/\partial z^{(2)}$ equals
opt: $y-\hat y$ squared
opt*: $\hat y-y$
opt: $\hat y(1-\hat y)$
opt: $y\hat y$
exp: The sigmoid derivative cancels with the cross-entropy derivative, leaving prediction minus label.
diff: 2
tag: backprop
```

```quiz
type: explain
q: Explain backpropagation to a non-specialist in terms of the chain rule and say why it is efficient.
model: The loss is a composition of functions, one per layer, so the gradient with respect to an early weight is a product of local derivatives through all later layers (the chain rule). Backpropagation first runs the network forward and stores each layer's activations. Then it works backwards from the output: the error signal at a layer is the next layer's error signal multiplied by the transposed weights and the local activation derivative, and each weight gradient is that signal times the stored input activations. Because the shared error signals are computed once and reused, the cost is about that of two forward passes, rather than one pass per parameter.
rubric: Describes the loss as a composition and the chain rule
rubric: Describes forward pass storing activations and backward pass propagating errors
rubric: Explains the efficiency via reuse of shared terms (reverse-mode differentiation)
diff: 3
tag: backprop
```

## 9.3 Training deep networks

**Vanishing and exploding gradients.** By the general rule of Section 9.2, the gradient at an early layer is a product of many factors, one per layer. If these are small (for the sigmoid, $\sigma'\le\tfrac14$) the gradient vanishes; if large, it explodes. Standard remedies are:
- ReLU activations;
- careful initialisation (Xavier or He);
- normalisation layers;
- residual connections;
- gradient clipping.

**Optimisers.**
- *Mini-batch SGD:* gradient steps estimated from small random batches.
- *Momentum:* steps follow a running average of past gradients.
- *Adam:* per-parameter adaptive step sizes, computed from running means of the gradient and of its square.

**Regularisation.**
- *Weight decay:* an $L_2$ penalty on the weights.
- *Dropout:* activations are zeroed at random during training; this approximates averaging an ensemble of sub-networks.
- *Early stopping* and *data augmentation*.

## 9.4 Architectures

- *Convolutional networks* (CNNs) apply shared filters across positions. Weight sharing gives translation equivariance and suits images.
- *Recurrent networks* (RNNs) apply the same cell along a sequence. Gated cells such as the *LSTM* mitigate vanishing gradients over long sequences.
- *Transformers* use *self-attention*, in which every position computes a weighted combination of all positions. Their computation parallelises across the sequence, and they are now the standard architecture for sequence data.

```quiz
type: numeric
q: What is the maximum value of the sigmoid derivative $\sigma'(z)=\sigma(z)(1-\sigma(z))$?
ans: 0.25
tol: 0.0001
exp: The maximum is at $z=0$ where $\sigma=1/2$, giving $\tfrac14$. Stacking many sigmoid layers therefore shrinks gradients geometrically.
diff: 1
tag: vanishing
```

```quiz
type: mcq
q: Which technique randomly zeroes activations during training to reduce overfitting?
opt: Batch normalisation
opt*: Dropout
opt: Momentum
opt: Weight initialisation
exp: Dropout trains an implicit ensemble of thinned networks.
diff: 1
tag: regularisation
```

```quiz
type: match
q: Match each deep-learning component to its main purpose.
pair: Convolution with shared filters => Exploit spatial structure with fewer parameters
pair: LSTM gates => Carry information over long sequences without vanishing gradients
pair: Self-attention => Let each position weigh all other positions in parallel
pair: Adam optimiser => Adaptive per-parameter step sizes
exp: These are the standard motivations for each component.
diff: 2
tag: deep-learning
```

```cards
front: Why non-linear activations
back: Otherwise stacked layers collapse to one linear map. ReLU: $\max(0,z)$.
front: Backprop equations (2 layers)
back: $\delta^{(2)}=\hat y-y$; $\delta^{(1)}=\big(W^{(2)\top}\delta^{(2)}\big)\odot\phi'(z^{(1)})$; $\partial\mathcal L/\partial W^{(l)}=\delta^{(l)}a^{(l-1)\top}$.
front: Vanishing gradients
back: Products of small derivatives (sigmoid derivative $\le 1/4$). Fix: ReLU, good initialisation, residual connections, normalisation.
front: Dropout and weight decay
back: Dropout randomly zeroes units (implicit ensemble); weight decay adds an L2 penalty.
front: CNN, RNN, Transformer in one line
back: CNN: shared local filters; RNN/LSTM: recurrence over time with gates; Transformer: self-attention.
```
