import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown.server';

async function render(...lines: string[]): Promise<string> {
	return (await renderMarkdown(lines.join('\n'))).html;
}

describe('admonitions', () => {
	it('turns a GitHub alert into an aside with a title', async () => {
		const html = await render('> [!WARNING]', '> Mind the **gap**.');

		expect(html).toContain('<aside class="admonition admonition-warning">');
		expect(html).toContain('<p class="admonition-title">Warning</p>');
		expect(html).toContain('<p>Mind the <strong>gap</strong>.</p>');
		expect(html).not.toContain('[!WARNING]');
		expect(html).not.toContain('<blockquote>');
	});

	it.each(['note', 'info', 'tip', 'important', 'warning', 'caution'])(
		'supports the %s kind in any case',
		async (kind) => {
			const html = await render(`> [!${kind}]`, '> Text.');

			expect(html).toContain(`admonition-${kind}`);
		}
	);

	it('keeps later blocks, such as lists and code', async () => {
		const html = await render('> [!TIP]', '> Try this:', '>', '> - one', '> - two');

		expect(html).toContain('<p>Try this:</p>');
		expect(html).toContain('<li>one</li>');
	});

	it('leaves blockquotes with an unknown marker alone', async () => {
		const html = await render('> [!SPOILER]', '> Text.');

		expect(html).toContain('<blockquote>');
		expect(html).toContain('[!SPOILER]');
	});
});

describe('quotes', () => {
	it('moves a trailing attribution paragraph into a caption', async () => {
		const html = await render(
			'> Simplicity is prerequisite for reliability.',
			'>',
			'> -- Edsger W. Dijkstra'
		);

		expect(html).toContain('<figure class="quote">');
		expect(html).toContain('<p>Simplicity is prerequisite for reliability.</p>');
		expect(html).toContain('<figcaption>Edsger W. Dijkstra</figcaption>');
	});

	it('accepts the attribution on the last line of the quote itself', async () => {
		const html = await render('> First line', '> second line', '> — Someone');

		expect(html).toMatch(/<p>First line\s+second line<\/p>/);
		expect(html).toContain('<figcaption>Someone</figcaption>');
	});

	it('renders an emphasized work title as a citation', async () => {
		const html = await render(
			'> Premature optimization is the root of all evil.',
			'>',
			'> -- Donald Knuth, *Structured Programming with go to Statements* ([1974](https://example.com))'
		);

		expect(html).toContain(
			'<figcaption>Donald Knuth, <cite>Structured Programming with go to Statements</cite> (<a href="https://example.com">1974</a>)</figcaption>'
		);
	});

	it('leaves ordinary blockquotes and mid-line dashes alone', async () => {
		const html = await render('> A quote -- with a dash in it.');

		expect(html).toContain('<blockquote>');
		expect(html).not.toContain('<figure');
	});

	it('does not treat an admonition as a quote', async () => {
		const html = await render('> [!NOTE]', '> Text.', '>', '> -- not an attribution');

		expect(html).toContain('<aside');
		expect(html).not.toContain('<figure');
	});
});

describe('captions', () => {
	it('wraps a titled image in a figure', async () => {
		const html = await render('![A cat](/assets/cat.jpg "It\'s a cat")');

		expect(html).toContain('<figure><img src="/assets/cat.jpg" alt="A cat"');
		expect(html).toContain('<figcaption>It’s a cat</figcaption>');
		expect(html).not.toContain('title=');
		expect(html).not.toContain('<p>');
	});

	it('loads images lazily, with or without a caption', async () => {
		const html = await render('Inline ![icon](/assets/icon.png) image.');

		expect(html).toContain('loading="lazy"');
		expect(html).not.toContain('<figure');
	});

	it('puts the title of a code block above the highlighted code', async () => {
		const html = await render('```python title="demo.py"', 'print("hi")', '```');

		expect(html).toMatch(
			/<figure class="code-listing"><figcaption>demo\.py<\/figcaption><div class="code-block"><pre class="shiki/
		);
	});

	it('leaves code blocks without a title alone', async () => {
		const html = await render('```python', 'print("hi")', '```');

		expect(html).not.toContain('<figure');
	});
});

describe('math', () => {
	it('typesets inline math without client-side JavaScript', async () => {
		const html = await render('Euler: $e^{i\\pi} + 1 = 0$.');

		expect(html).toContain('<span class="katex">');
		expect(html).toContain('<math');
		expect(html).not.toContain('math-display');
	});

	it('typesets display math and math code fences as blocks', async () => {
		const dollars = await render('$$', 'a^2 + b^2 = c^2', '$$');
		const fence = await render('```math', 'a^2 + b^2 = c^2', '```');

		expect(dollars).toContain('<div class="math-display"><span class="katex-display">');
		expect(fence).toBe(dollars);
	});

	it('leaves escaped dollar signs alone', async () => {
		const html = await render('It costs \\$5 or \\$10.');

		expect(html).toContain('<p>It costs $5 or $10.</p>');
	});

	it('rejects invalid TeX', async () => {
		await expect(render('$\\frac{1}{$')).rejects.toThrow(/Invalid math/);
	});
});
