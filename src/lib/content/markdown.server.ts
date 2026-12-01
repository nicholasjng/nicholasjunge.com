import rehypeShiki from '@shikijs/rehype';
import rehypeRaw from 'rehype-raw';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import remarkSmartypants from 'remark-smartypants';
import { unified } from 'unified';
import { VFile } from 'vfile';
import { matter } from 'vfile-matter';
import { remarkAdmonitions, remarkCaptions, remarkQuotes } from './remark-markup';

export interface RenderedMarkdown {
	/** Parsed YAML frontmatter, empty when the document has none. */
	frontmatter: Record<string, unknown>;
	html: string;
}

// Raw HTML is passed through on purpose: the only input is this repository's
// own Markdown, so there is no untrusted content to sanitize.
const processor = unified()
	.use(remarkParse)
	.use(remarkGfm)
	// Before smartypants, which would turn the "--" of an attribution into a dash.
	.use(remarkAdmonitions)
	.use(remarkQuotes)
	.use(remarkCaptions)
	// Curly quotes, dashes and ellipses in prose; code is left alone.
	.use(remarkSmartypants)
	.use(remarkRehype, { allowDangerousHtml: true })
	.use(rehypeRaw)
	.use(rehypeShiki, {
		themes: { light: 'github-light', dark: 'nord' },
		// Emit both themes as CSS variables; global.css picks one per color scheme.
		defaultColor: false,
		defaultLanguage: 'text',
		// Grammars load on first use. Without the empty list, the plugin would
		// still load every bundled grammar up front, which takes seconds. A fence
		// with an unknown language is not caught here, so it fails the build
		// instead of shipping unhighlighted.
		langs: [],
		lazy: true
	})
	.use(rehypeStringify);

/**
 * Split frontmatter from a Markdown document without rendering the body.
 *
 * Parameters
 * ----------
 * source
 *     Markdown text, optionally starting with a YAML frontmatter block.
 *
 * Returns
 * -------
 * VFile
 *     File holding the body, with the frontmatter under ``data.matter``.
 */
function splitFrontmatter(source: string): VFile {
	const file = new VFile(source);
	matter(file, { strip: true });
	return file;
}

export function parseFrontmatter(source: string): Record<string, unknown> {
	return (splitFrontmatter(source).data.matter ?? {}) as Record<string, unknown>;
}

export async function renderMarkdown(source: string): Promise<RenderedMarkdown> {
	const file = splitFrontmatter(source);
	const frontmatter = (file.data.matter ?? {}) as Record<string, unknown>;
	const html = String(await processor.process(file));
	return { frontmatter, html };
}
