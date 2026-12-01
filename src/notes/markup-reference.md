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

## GitHub Flavored Markdown

A footnote[^1], ~~strikethrough~~, and a task list:

- [x] done
- [ ] not done

| Kind    | Marker       |
| ------- | ------------ |
| Note    | `[!NOTE]`    |
| Warning | `[!WARNING]` |

[^1]: Rendered at the end of the note.
