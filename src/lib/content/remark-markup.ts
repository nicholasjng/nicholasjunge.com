import type {
	Blockquote,
	Code,
	Paragraph,
	Parent,
	PhrasingContent,
	Root,
	RootContent
} from 'mdast';
import katex from 'katex';
import { SKIP, visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

// The transforms below emit elements that Markdown has no node type for
// (aside, figure, figcaption). remark-rehype turns any node carrying
// `data.hName` into that element, so plain objects are enough.
function element(
	hName: string,
	children: unknown[],
	hProperties: Record<string, unknown> = {}
): RootContent {
	return {
		type: hName,
		data: { hName, hProperties },
		children
	} as unknown as RootContent;
}

const ADMONITIONS: Record<string, string> = {
	note: 'Note',
	info: 'Info',
	tip: 'Tip',
	important: 'Important',
	warning: 'Warning',
	caution: 'Caution'
};

const ADMONITION_MARKER = /^\[!([a-z]+)\][ \t]*(?:\n|$)/i;

/**
 * Turn GitHub-style alerts into admonitions.
 *
 * A blockquote whose first line is a marker such as ``[!WARNING]`` becomes
 * ``<aside class="admonition admonition-warning">`` with a title paragraph.
 * Besides GitHub's five kinds (note, tip, important, warning, caution),
 * ``[!INFO]`` is accepted. Blockquotes with an unknown marker are left alone.
 */
export function remarkAdmonitions() {
	return (tree: Root) => {
		visit(tree, 'blockquote', (node: Blockquote) => {
			const first = node.children[0];
			if (first?.type !== 'paragraph') return;
			const text = first.children[0];
			if (text?.type !== 'text') return;

			const match = ADMONITION_MARKER.exec(text.value);
			const kind = match?.[1].toLowerCase();
			if (!match || !kind || !(kind in ADMONITIONS)) return;

			text.value = text.value.slice(match[0].length);
			if (text.value === '') first.children.shift();
			// Two trailing spaces after the marker leave a hard break behind.
			if (first.children[0]?.type === 'break') first.children.shift();
			if (first.children.length === 0) node.children.shift();

			const title: Paragraph = {
				type: 'paragraph',
				data: { hProperties: { className: ['admonition-title'] } },
				children: [{ type: 'text', value: ADMONITIONS[kind] }]
			};
			node.children.unshift(title);
			node.data = {
				hName: 'aside',
				hProperties: { className: ['admonition', `admonition-${kind}`] }
			};
		});
	};
}

// Two hyphens, an em dash or a horizontal bar at the start of a line.
const ATTRIBUTION_MARKER = /(^|\n)(?:--|—|―)[ \t]+/g;

/**
 * Split the attribution off the last paragraph of a blockquote.
 *
 * Returns
 * -------
 * PhrasingContent[] | undefined
 *     The attribution's inline content, or ``undefined`` when the paragraph
 *     has no attribution line. The paragraph is shortened in place.
 */
function takeAttribution(paragraph: Paragraph): PhrasingContent[] | undefined {
	for (let i = paragraph.children.length - 1; i >= 0; i--) {
		const child = paragraph.children[i];
		if (child.type !== 'text') continue;

		const matches = [...child.value.matchAll(ATTRIBUTION_MARKER)];
		const match = matches.at(-1);
		if (!match) continue;
		// A marker at the very start of a text node only starts a line if the
		// node is the first one in the paragraph.
		if (match.index === 0 && match[1] === '' && i > 0) continue;

		const rest = child.value.slice(match.index + match[0].length);
		const attribution = paragraph.children.splice(i + 1);
		if (rest !== '') attribution.unshift({ type: 'text', value: rest });
		if (attribution.length === 0) return undefined;

		child.value = child.value.slice(0, match.index);
		if (child.value === '') paragraph.children.splice(i, 1);
		return attribution;
	}
	return undefined;
}

/**
 * Give blockquotes that end in an attribution line a caption.
 *
 * A last line starting with ``--`` or an em dash is moved out of the quote:
 * the result is ``<figure class="quote">`` holding the blockquote and a
 * ``<figcaption>``. Emphasis inside the attribution marks the title of the
 * quoted work and is rendered as ``<cite>``.
 */
export function remarkQuotes() {
	return (tree: Root) => {
		visit(tree, 'blockquote', (node: Blockquote, index, parent: Parent | undefined) => {
			// Admonitions are blockquotes too, but have been renamed already.
			if (!parent || index === undefined || node.data?.hName) return;
			const last = node.children.at(-1);
			if (last?.type !== 'paragraph') return;

			const attribution = takeAttribution(last);
			if (!attribution) return;
			if (last.children.length === 0) node.children.pop();
			// A quote that consists of nothing but an attribution is not a quote.
			if (node.children.length === 0) return;

			for (const child of attribution) {
				if (child.type === 'emphasis') child.data = { hName: 'cite' };
			}

			parent.children[index] = element('figure', [node, element('figcaption', attribution)], {
				className: ['quote']
			});
			// The blockquote now sits one level deeper; nested quotes inside it
			// are still visited.
			return index;
		});
	};
}

const TITLE_ATTRIBUTE = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/;

/**
 * Add captions to images and code blocks.
 *
 * An image that stands alone in its paragraph and has a title,
 * ``![alt](src "Caption")``, becomes a ``<figure>`` with the title as its
 * ``<figcaption>``. A fenced code block with ``title="..."`` after the
 * language becomes ``<figure class="code-listing">`` with the caption above
 * the code. Images are also marked for lazy loading.
 */
export function remarkCaptions() {
	return (tree: Root) => {
		visit(tree, 'image', (node) => {
			node.data = { ...node.data, hProperties: { loading: 'lazy', decoding: 'async' } };
		});

		visit(tree, 'paragraph', (node: Paragraph, index, parent: Parent | undefined) => {
			if (!parent || index === undefined || node.children.length !== 1) return;
			const image = node.children[0];
			if (image.type !== 'image' || !image.title) return;

			const caption = image.title;
			// The caption replaces the tooltip instead of repeating it.
			image.title = null;
			parent.children[index] = element('figure', [
				image,
				element('figcaption', [{ type: 'text', value: caption }])
			]);
			return [SKIP, index + 1];
		});

		visit(tree, 'code', (node: Code, index, parent: Parent | undefined) => {
			if (!parent || index === undefined || !node.meta) return;
			const match = TITLE_ATTRIBUTE.exec(node.meta);
			const caption = match?.[1] ?? match?.[2];
			if (!caption) return;

			parent.children[index] = element(
				'figure',
				[element('figcaption', [{ type: 'text', value: caption }]), node],
				{ className: ['code-listing'] }
			);
			return [SKIP, index + 1];
		});
	};
}

/**
 * Typeset math with KaTeX at build time.
 *
 * Handles the nodes that remark-math produces for ``$...$`` and ``$$...$$``,
 * and fenced code blocks with the language ``math``, as on GitHub. The output
 * is static HTML and MathML, so the page needs KaTeX's stylesheet but none of
 * its JavaScript. Invalid TeX fails the build instead of shipping an error
 * message to readers.
 */
export function remarkRenderMath() {
	return (tree: Root, file: VFile) => {
		visit(tree, (node, index, parent: Parent | undefined) => {
			if (!parent || index === undefined) return;
			const inline = node.type === 'inlineMath';
			const fence = node.type === 'code' && (node as Code).lang === 'math';
			const display = node.type === 'math' || fence;
			if (!inline && !display) return;

			const id = node.type === 'math' ? node.data?.hProperties?.id : undefined;
			const anchor = id ? ` id="${id}"` : '';
			let html: string;
			try {
				html = katex.renderToString((node as Code).value, { displayMode: display });
			} catch (error) {
				file.fail(`Invalid math: ${(error as Error).message}`, node);
			}
			// The wrapper lets a wide formula scroll instead of widening the page.
			parent.children[index] = {
				type: 'html',
				value: display ? `<div class="math-display"${anchor}>${html}</div>` : html
			};
			return [SKIP, index + 1];
		});
	};
}
