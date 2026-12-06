---
id: ml-09
subject: ml
order: 9
title: "Neural networks, backpropagation and a tour of deep learning"
minutes: 40
summary: "MLPs, why non-linear activations matter, backpropagation as the chain rule, vanishing gradients, optimisers, and short notes on CNNs, RNNs and attention."
---

## Multi-layer perceptrons

A neuron computes $a=\phi(w^\top x+b)$. An MLP stacks layers: $h^{(1)}=\phi(W^{(1)}x+b^{(1)})$, $h^{(2)}=\phi(W^{(2)}h^{(1)}+b^{(2)})$, and so on. **Without a non-linear $\phi$ the whole network collapses to a single linear map** (a product of matrices is a matrix), so depth would add nothing. With a non-linearity, a network with one hidden layer can approximate any continuous function on a compact set to arbitrary accuracy (**universal approximation**), though that says nothing about how easily it is learned. Common activations: sigmoid, tanh, **ReLU** $\max(0,z)$ (cheap, does not saturate for positive inputs).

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

## Backpropagation

Training minimises a loss $\mathcal L$ with (stochastic) gradient descent. **Backpropagation** is the chain rule organised efficiently: a **forward pass** stores each layer's pre-activations $z^{(l)}$ and activations $a^{(l)}$; a **backward pass** propagates the error signal $\delta^{(l)}=\partial\mathcal L/\partial z^{(l)}$ from the output backwards, reusing earlier results, so the whole gradient costs about two forward passes.

**Notation.** Superscripts in parentheses label layers ($W^{(2)}$ is the weight matrix of layer 2), not powers. For layer $l$:
- the pre-activation is $z^{(l)}=W^{(l)}a^{(l-1)}$ (biases omitted for brevity);
- the activation is $a^{(l)}=\phi(z^{(l)})$, with $a^{(0)}=x$ the input;
- $\odot$ is elementwise multiplication.

**A two-layer example.** Take the network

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

**Where each piece comes from.**
- **Output layer.** The sigmoid's derivative $\hat y(1-\hat y)$ cancels against the derivative of the cross-entropy, leaving just $\hat y-y$.
- **Hidden layer.** $z^{(2)}$ depends on $a^{(1)}$ through $W^{(2)}$, so by the chain rule the error flows back through $W^{(2)\top}$, then through the activation, which multiplies by $\phi'(z^{(1)})$.
- **Weights.** $z^{(l)}_j=\sum_k W^{(l)}_{jk}a^{(l-1)}_k$, so $\partial z^{(l)}_j/\partial W^{(l)}_{jk}=a^{(l-1)}_k$. The gradient for the weight from unit $k$ to unit $j$ is therefore $\delta^{(l)}_j\,a^{(l-1)}_k$: the error at its output times the activation at its input. The outer product $\delta^{(l)}a^{(l-1)\top}$ collects these for all $j,k$.

So each layer's $\delta$ is the next layer's $\delta$ multiplied back by the transposed weights and the local derivative.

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

## Training issues and a tour of deep learning

- **Vanishing/exploding gradients**: products of many small ($\sigma'\le\frac14$) or large factors. Remedies: ReLU, careful initialisation (Xavier/He), normalisation layers, residual connections, gradient clipping.
- **Optimisers**: SGD with mini-batches; momentum; Adam (per-parameter adaptive step from running means of the gradient and its square).
- **Regularisation**: weight decay ($L_2$), dropout (randomly zero activations; approximates an ensemble), early stopping, data augmentation.
- **CNNs**: convolution with shared filters (weight sharing, translation equivariance) for images. **RNN/LSTM**: recurrence over sequences, gated cells to cope with vanishing gradients. **Transformers**: self-attention lets every position weigh every other, parallelisable, now standard for sequences.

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
