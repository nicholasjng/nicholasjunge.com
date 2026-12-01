---
title: Markup reference
description: Every piece of Markdown markup this site supports, for checking styles.
draft: true
tags:
  - meta
---

This note is a draft: it shows up in `npm run dev` only. It exists to check how each kind of markup looks in both themes.

## Admonitions

> [!NOTE]
> Useful information that readers should know, even when skimming. It can hold `inline code` and [links](https://example.com).

> [!INFO]
> An alias with the same look as a note, under a different title.

> [!TIP]
> Helpful advice for doing things better or more easily.

> [!IMPORTANT]
> Key information readers need to reach their goal.

> [!WARNING]
> Urgent information that needs immediate attention to avoid problems.
>
> - Admonitions can hold lists,
> - and more than one paragraph.

> [!CAUTION]
> Advises about risks or negative outcomes of certain actions.

## Quotations

A plain blockquote:

> The purpose of computing is insight, not numbers.

A quote with an attribution, written as a last line that starts with `--`:

> Premature optimization is the root of all evil.
>
> -- Donald Knuth, _Structured Programming with go to Statements_

## Captions

An image with a title becomes a figure:

![The site icon](/favicon/android-chrome-192x192.png 'The site icon, at 192 by 192 pixels')

A code block with a `title` gets a caption:

```python title="fib.py"
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

And one without:

```python
pattern = re.compile(r"\d+\s\w")
```

Lines can be marked in the fence, here with `{2}`:

```python {2}
def area(r: float) -> float:
    return math.pi * r**2
```

Or with comments in the code, which are removed from the output:

```python
def fib(n: int) -> int:
    if n < 2:  # [!code highlight]
        return n
    return fib(n - 1) + fib(n - 2)  # [!code --]
    return fib_iterative(n)  # [!code ++]
```

A long line, to check that marked lines stay colored while scrolling:

```python
result = some_function(first_argument, second_argument, third_argument, fourth_argument, fifth_argument)
value = 1  # [!code highlight]
```

## Math

Inline math such as $e^{i\pi} + 1 = 0$ sits in the text. Display math gets its own line:

$$
\mathcal{L}(\theta) = -\frac{1}{N} \sum_{i=1}^{N} \log p_\theta(y_i \mid x_i)
$$

A `math` code fence does the same:

```math
\nabla_\theta J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta} \left[ \sum_{t=0}^{T} \nabla_\theta \log \pi_\theta(a_t \mid s_t) \, R(\tau) \right]
```

A dollar amount needs a backslash: \$5 and \$10.

## Headings

### A third-level heading with `code`

Every heading has a link that appears on hover.

## GitHub Flavored Markdown

A footnote[^1], ~~strikethrough~~, and a task list:

- [x] done
- [ ] not done

| Kind    | Marker       |
| ------- | ------------ |
| Note    | `[!NOTE]`    |
| Warning | `[!WARNING]` |

[^1]: Rendered at the end of the note.
