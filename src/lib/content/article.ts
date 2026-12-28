import GithubSlugger from 'github-slugger';
import type { Element, Root as HtmlRoot } from 'hast';
import { toString } from 'hast-util-to-string';
import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';

// Resolve labels before rendering so forward references work too.
export function remarkEquations() {
	return (tree: Root) => {
		const numbers = new Map<string, number>();
		visit(tree, 'math', (node) => {
			const label = /\\label\{([a-zA-Z0-9_-]+)\}/.exec(node.value);
			if (!label) return;
			const id = 'eq-' + label[1];
			if (numbers.has(id)) throw new Error('Duplicate equation: ' + id);
			const number = numbers.size + 1;
			numbers.set(id, number);
			node.value = node.value.replace(label[0], '\\tag{' + number + '}');
			node.data = { hProperties: { id } };
		});
		visit(tree, 'link', (node) => {
			if (!node.url.startsWith('#eq-')) return;
			const number = numbers.get(node.url.slice(1));
			if (!number) throw new Error('Unknown equation: ' + node.url);
			if (!node.children.length) node.children.push({ type: 'text', value: '(' + number + ')' });
		});
	};
}

export function rehypeSections() {
	return (tree: HtmlRoot) => {
		const slugger = new GithubSlugger();
		const headings = new Map<Element, string>();
		const sections: { id: string; title: string }[] = [];
		visit(tree, 'element', (node) => {
			if (!/^h[1-6]$/.test(node.tagName) || node.properties.id) return;
			const title = toString(node);
			const id = 'section-' + slugger.slug(title);
			headings.set(node, id);

			if (node.tagName === 'h2') sections.push({ id, title });
		});
		if (sections.length < 3) return;
		for (const [heading, id] of headings) heading.properties.id = id;
		tree.children.unshift({
			type: 'element',
			tagName: 'details',
			properties: { className: ['contents'] },
			children: [
				{
					type: 'element',
					tagName: 'summary',
					properties: {},
					children: [{ type: 'text', value: 'On this page' }]
				},
				{
					type: 'element',
					tagName: 'ul',
					properties: {},
					children: sections.map(({ id, title }) => ({
						type: 'element',
						tagName: 'li',
						properties: {},
						children: [
							{
								type: 'element',
								tagName: 'a',
								properties: { href: '#' + id },
								children: [{ type: 'text', value: title }]
							}
						]
					}))
				}
			]
		});
	};
}
