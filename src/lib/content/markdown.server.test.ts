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

	it('rejects a code fence with an unknown language', async () => {
		await expect(renderMarkdown('```not-a-language\nx\n```\n')).rejects.toThrow();
	});
});
