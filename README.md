# nicholasjunge.com

Source of [nicholasjunge.com](https://nicholasjunge.com): a SvelteKit site, prerendered to static files and served from S3 behind CloudFront.

## Developing

```sh
npm install
npm run dev
```

Before pushing, run the same checks as CI:

```sh
npm run check   # types
npm run lint    # prettier and eslint
npm test        # unit tests
npm run build   # production build in build/
```

## Writing notes

A note is a Markdown file in `src/notes/`; its file name becomes the URL. Photography entries work the same way in `src/photography/`.

```md
---
title: A title
description: One sentence for link previews and the feed.
publishedOn: 2026-12-01
updatedOn: 2026-12-24
tags:
  - python
draft: true
---
```

Only `title` is required. A note with `draft: true` is shown by `npm run dev` but left out of builds.

Set `updatedOn` by hand when you revise a note in a way readers should know about. It appears next to the publication date and in the sitemap, the feed and link previews.

Notes are rendered at build time (`src/lib/content/`) with [GitHub Flavored Markdown](https://github.github.com/gfm/): tables, footnotes, task lists and strikethrough work, and code blocks are highlighted by Shiki. On top of that:

- **Admonitions** use GitHub's alert syntax. The kinds are `NOTE`, `INFO`, `TIP`, `IMPORTANT`, `WARNING` and `CAUTION`.

  ```md
  > [!WARNING]
  > Mind the gap.
  ```

- **Quotes with an attribution** end in a line that starts with `--`. Emphasis in that line marks the title of the quoted work.

  ```md
  > Premature optimization is the root of all evil.
  >
  > -- Donald Knuth, _Structured Programming with go to Statements_
  ```

- **Image captions** come from the image title. The image has to stand in its own paragraph.

  ```md
  ![Alt text](/assets/photo.jpg 'The caption')
  ```

- **Code captions** come from a `title` after the language.

  ````md
  ```python title="fib.py"
  print("hi")
  ```
  ````

- **Marked lines** in code are named in the fence, or by a comment at the end of the line. The comment is removed from the output. `[!code ++]` and `[!code --]` mark a line as added or removed.

  ````md
  ```python {1}
  a = 1
  b = 2  # [!code highlight]
  c = 3  # [!code --]
  d = 4  # [!code ++]
  ```
  ````

- **Math** is typeset by KaTeX at build time: `$...$` in a sentence, `$$...$$` or a `math` code fence on its own lines. Invalid TeX fails the build. Write a literal dollar sign as `\$`.

  ```md
  The loss is $\mathcal{L}(\theta)$, and

  $$
  \nabla_\theta \mathcal{L}(\theta) = 0
  $$
  ```

Every heading gets an `id` made from its text and a link that shows on hover, so `/notes/a-note#some-heading` links to a section. Renaming a heading changes its link. Code blocks get a copy button.

`src/notes/markup-reference.md` is a draft that shows all of the above. Open `/notes/markup-reference` on the dev server to check styles.

### Mathematics and navigation

Use `$f''(x)$` for inline math and escape literal dollar signs as `\$`.
Put display delimiters on their own lines. KaTeX renders the equations during the build.

```md
For observations $x_1,\ldots,x_n$, the sample mean is

$$
\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i \label{mean}
$$

See equation [](#eq-mean).
```

Only labeled displays receive numbers. Use letters, digits, underscores and hyphens
in labels. An empty link prints the equation number, and `[the mean](#eq-mean)`
uses your own text. Duplicate labels and missing equation targets fail the build.

Headings get anchors such as `#section-sample-mean` for `## Sample mean`.
Three or more second-level headings add a collapsible table of contents.

## Public CV

The website CV source is `cv/cv_public.typ`; its layout is in `cv/cv-style.typ`. Rebuilding requires Typst and the Georgia font (including bold and italic variants), which is not bundled in this repository. Last verified with Typst 0.15.1 on macOS.

```sh
npm run cv:build
# Or rebuild automatically on source changes:
npm run cv:watch
```

Review the exported PDF for wrapping and confirm it remains one page. Commit both the sources and `static/about/cv.pdf`. The site build uses the committed PDF, so deployment does not require Typst.

## Deploying

Every push to `master` runs the checks, builds the site and applies `deploy/website` with Terraform (`.github/workflows/deploy.yml`).

`deploy/iam` holds the GitHub OIDC roles and the Terraform state bucket. Its state is kept in that same bucket. It is applied by hand with admin credentials, not by CI:

```sh
cd deploy/iam
terraform init
terraform apply
```
