import rehypeKatex from 'rehype-katex';
import { remarkEquations, rehypeSections } from './article';
import rehypeShiki from '@shikijs/rehype';
import {
	transformerMetaHighlight,
	transformerNotationDiff,
	transformerNotationHighlight
} from '@shikijs/transformers';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import remarkSmartypants from 'remark-smartypants';
import { unified } from 'unified';
import { VFile } from 'vfile';
import { matter } from 'vfile-matter';
import { headingLinkProperties, isLinkableHeading, rehypeCodeBlocks } from './rehype-markup';
import { remarkAdmonitions, remarkCaptions, remarkQuotes, remarkRenderMath } from './remark-markup';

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
	.use(remarkMath)
	// Before the code highlighter, which does not know a language called "math".
	.use(remarkRenderMath)
	.use(remarkMath)
	.use(remarkEquations)
	// Before smartypants, which would turn the "--" of an attribution into a dash.
	.use(remarkAdmonitions)
	.use(remarkQuotes)
	.use(remarkCaptions)
	// Curly quotes, dashes and ellipses in prose; code is left alone.
	.use(remarkSmartypants)
	.use(remarkRehype, { allowDangerousHtml: true })
	// Before rehype-raw, which rebuilds the tree and drops the fence metadata
	// (such as {2,4-5}) that the highlighter reads.
	.use(rehypeRaw)
	.use(rehypeSections)
	.use(rehypeKatex, { trust: false })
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
		lazy: true,
		transformers: [
			// Line numbers in the fence, such as ```python {2,4-5}.
			transformerMetaHighlight(),
			// Comments in the code: [!code highlight], [!code ++] and [!code --].
			transformerNotationHighlight(),
			transformerNotationDiff()
		]
	})
	.use(rehypeRaw)
	.use(rehypeSlug)
	.use(rehypeAutolinkHeadings, {
		behavior: 'append',
		test: isLinkableHeading,
		properties: headingLinkProperties,
		content: { type: 'text', value: '#' }
	})
	.use(rehypeCodeBlocks)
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
	const failure = file.messages.find((message) => message.source === 'rehype-katex');
	if (failure) throw new Error(failure.toString(), { cause: failure.cause });
	return { frontmatter, html };
}
