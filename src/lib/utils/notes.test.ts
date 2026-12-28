import { describe, expect, it } from 'vitest';
import { normalizeTag } from './notes';

describe('normalizeTag', () => {
	it.each([
		['python', 'python'],
		['  Scientific Computing ', 'scientific-computing'],
		['c++', 'cpp'],
		['C#', 'csharp'],
		['node.js', 'node-js'],
		['math/logic?', 'math-logic'],
		['A & B', 'a-b']
	])('maps %j to %j', (tag, slug) => {
		expect(normalizeTag(tag)).toBe(slug);
	});

	it('produces slugs that need no URL encoding', () => {
		for (const tag of ['c++', 'C#', 'a b', 'x:y']) {
			const slug = normalizeTag(tag);
			expect(encodeURIComponent(slug)).toBe(slug);
		}
	});
});
