import { describe, expect, it } from 'vitest';
import { parseFrontmatter, renderMarkdown } from './markdown.server';

/** Rendered HTML with tags removed and entities decoded, to compare code text. */
function textOf(html: string): string {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&amp;/g, '&');
}

describe('renderMarkdown', () => {
	it('splits frontmatter from the body', async () => {
		const source = '---\ntitle: Hello\ntags:\n  - a\n---\n\nBody text.\n';
		const { frontmatter, html } = await renderMarkdown(source);

		expect(frontmatter).toEqual({ title: 'Hello', tags: ['a'] });
		expect(parseFrontmatter(source)).toEqual(frontmatter);
		expect(html).toContain('<p>Body text.</p>');
		expect(html).not.toContain('title: Hello');
	});

	it('keeps backslashes and braces in code blocks', async () => {
		const code =
			String.raw`pat = re.compile(r"\d+\s\w{2}")` + '\n' + String.raw`path = "C:\\temp\new"`;
		const { html } = await renderMarkdown('```python\n' + code + '\n```\n');

		expect(html).toContain('class="shiki');
		expect(textOf(html)).toContain(code);
	});

	it('emits both color themes as CSS variables', async () => {
		const { html } = await renderMarkdown('```python\nx = 1\n```\n');

		expect(html).toContain('--shiki-light');
		expect(html).toContain('--shiki-dark');
	});

	it('supports GitHub Flavored Markdown', async () => {
		const { html } = await renderMarkdown(
			[
				'~~gone~~ and a note[^1].',
				'',
				'- [x] done',
				'',
				'| a | b |',
				'| - | - |',
				'| 1 | 2 |',
				'',
				'[^1]: The footnote.'
			].join('\n')
		);

		expect(html).toContain('<del>gone</del>');
		expect(html).toContain('type="checkbox"');
		expect(html).toContain('<table>');
		expect(html).toContain('data-footnotes');
	});

	it('escapes angle brackets in inline code but passes raw HTML through', async () => {
		const { html } = await renderMarkdown('Use `<metal_stdlib>` and press <kbd>Esc</kbd>.');

		expect(html).toContain('<code>&#x3C;metal_stdlib></code>');
		expect(html).toContain('<kbd>Esc</kbd>');
	});

	it('sets typographic quotes in prose but not in code', async () => {
		const { html } = await renderMarkdown(`It's "quoted", unlike \`it's "code"\`.`);

		expect(html).toContain('It’s “quoted”');
		expect(html).toContain('<code>it\'s "code"</code>');
	});

	it('marks lines named in the fence or by a comment', async () => {
		const { html } = await renderMarkdown(
			[
				'```python {1}',
				'a = 1',
				'b = 2  # [!code highlight]',
				'c = 3  # [!code --]',
				'd = 4  # [!code ++]',
				'e = 5',
				'```'
			].join('\n')
		);
		const classes = [...html.matchAll(/<span class="(line[^"]*)"/g)].map((match) => match[1]);

		expect(classes).toEqual([
			'line highlighted',
			'line highlighted',
			'line diff remove',
			'line diff add',
			'line'
		]);
		expect(textOf(html)).not.toContain('[!code');
	});

	it('wraps code blocks for the copy button', async () => {
		const { html } = await renderMarkdown('```python\nx = 1\n```\n');

		expect(html).toMatch(/<div class="code-block"><pre class="shiki[^>]*>.*<\/pre><\/div>/s);
	});

	it('gives headings an id and a permalink', async () => {
		const { html } = await renderMarkdown(
			'## Getting `started`, quickly\n\nText[^1].\n\n[^1]: Note.'
		);

		expect(html).toContain('<h2 id="getting-started-quickly">');
		expect(html).toContain(
			'<a class="heading-anchor" aria-label="Link to section: Getting started, quickly" href="#getting-started-quickly">#</a></h2>'
		);
		// The hidden heading of the footnote section gets no link.
		expect(html.match(/heading-anchor/g)).toHaveLength(1);
	});

	it('rejects a code fence with an unknown language', async () => {
		await expect(renderMarkdown('```not-a-language\nx\n```\n')).rejects.toThrow();
	});
});

describe('articles', () => {
	it('keeps primes, subscripts and escaped prices intact', async () => {
		const { html } = await renderMarkdown(String.raw`$f''(x_i)$ costs \$5 or \$10.`);
		expect(html).toContain("f''(x_i)");
		expect(html).toContain('costs $5 or $10.');
		expect(html).toContain('<math');
	});
	it('renders matrices and aligned equations inside alerts', async () => {
		const { html } = await renderMarkdown(String.raw`> [!NOTE]
>
> $$
> \begin{aligned} A &= \begin{pmatrix}1&2\\3&4\end{pmatrix} \\ B &= A^2 \end{aligned}
> $$`);
		expect(html).toContain('katex-display');
		expect(html).toContain('admonition-note');
	});
	it('numbers equations and resolves forward references', async () => {
		const { html } = await renderMarkdown(String.raw`See [](#eq-mean).

$$
x = 1 \label{mean}
$$`);
		expect(html).toContain('href="#eq-mean">(1)</a>');
		expect(html).toContain('id="eq-mean"');
		expect(html).toContain('katex-display');
	});
	it('rejects invalid math and dangling references', async () => {
		await expect(renderMarkdown('$\\frac{1}{$')).rejects.toThrow('KaTeX');
		await expect(renderMarkdown('[](#eq-missing)')).rejects.toThrow('Unknown equation');
	});
	it('links unique section headings in longer articles', async () => {
		const { html } = await renderMarkdown('## A\n\n## A\n\n## B');
		expect(html).toContain('href="#section-a-1"');
		expect(html).toContain('id="section-a-1"');
	});
});
