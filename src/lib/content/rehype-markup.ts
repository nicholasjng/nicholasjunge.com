import type { Element, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { SKIP, visit } from 'unist-util-visit';

function hasClass(node: Element, name: string): boolean {
	const classes = node.properties.className;
	return Array.isArray(classes) && classes.includes(name);
}

/**
 * Whether a heading should get a permalink.
 *
 * The heading of the footnote section is hidden from sighted readers, so a
 * link next to it would be an invisible tab stop.
 */
export function isLinkableHeading(node: Element): boolean {
	return /^h[1-6]$/.test(node.tagName) && !hasClass(node, 'sr-only');
}

/** Properties of the permalink that is appended to a heading. */
export function headingLinkProperties(heading: Element) {
	return {
		className: ['heading-anchor'],
		// The visible "#" says nothing to a screen reader.
		ariaLabel: `Link to section: ${toString(heading)}`
	};
}

/**
 * Wrap highlighted code blocks so that a copy button can sit on top of them.
 *
 * The button cannot be a child of the ``<pre>``: that element scrolls
 * sideways, and the button would scroll away with the code. The button itself
 * is added in the browser, because it does nothing without JavaScript.
 */
export function rehypeCodeBlocks() {
	return (tree: Root) => {
		visit(tree, 'element', (node, index, parent) => {
			if (!parent || index === undefined) return;
			if (node.tagName !== 'pre' || !hasClass(node, 'shiki')) return;

			parent.children[index] = {
				type: 'element',
				tagName: 'div',
				properties: { className: ['code-block'] },
				children: [node]
			};
			return SKIP;
		});
	};
}
