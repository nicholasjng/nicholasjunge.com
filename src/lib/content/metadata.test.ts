import { describe, expect, it } from 'vitest';
import { lastModified, latestModified, toMetadata } from './metadata';

describe('toMetadata', () => {
	it('normalizes dates to ISO strings, whether YAML parsed them or not', () => {
		const metadata = toMetadata('a.md', {
			title: 'A',
			publishedOn: new Date('2026-09-03'),
			updatedOn: '2026-11-30'
		});

		expect(metadata.publishedOn).toBe('2026-09-03T00:00:00.000Z');
		expect(metadata.updatedOn).toBe('2026-11-30T00:00:00.000Z');
	});

	it('keeps other keys and leaves missing dates undefined', () => {
		const metadata = toMetadata<{ title: string; tags?: string[]; publishedOn?: string }>('a.md', {
			title: 'A',
			tags: ['x']
		});

		expect(metadata.tags).toEqual(['x']);
		expect(metadata.publishedOn).toBeUndefined();
	});

	it('requires a title', () => {
		expect(() => toMetadata('a.md', {})).toThrow('a.md: frontmatter needs a "title"');
	});

	it('rejects a value that is not a date', () => {
		expect(() => toMetadata('a.md', { title: 'A', publishedOn: 'soon' })).toThrow(
			'"publishedOn" is not a date'
		);
	});

	it('rejects updatedOn without publishedOn', () => {
		expect(() => toMetadata('a.md', { title: 'A', updatedOn: '2026-11-30' })).toThrow(
			'"updatedOn" needs a "publishedOn"'
		);
	});

	it('rejects updatedOn before publishedOn', () => {
		expect(() =>
			toMetadata('a.md', { title: 'A', publishedOn: '2026-09-03', updatedOn: '2026-09-02' })
		).toThrow('"updatedOn" is earlier than "publishedOn"');
	});
});

describe('lastModified', () => {
	it('prefers updatedOn and falls back to publishedOn', () => {
		expect(lastModified({ title: 'A', publishedOn: '2026-01-01', updatedOn: '2026-02-01' })).toBe(
			'2026-02-01'
		);
		expect(lastModified({ title: 'A', publishedOn: '2026-01-01' })).toBe('2026-01-01');
		expect(lastModified({ title: 'A' })).toBeUndefined();
	});
});

describe('latestModified', () => {
	it('returns the most recent revision among entries', () => {
		const entries = [
			{ metadata: { title: 'A', publishedOn: '2026-03-01T00:00:00.000Z' } },
			{
				metadata: {
					title: 'B',
					publishedOn: '2026-01-01T00:00:00.000Z',
					updatedOn: '2026-05-01T00:00:00.000Z'
				}
			},
			{ metadata: { title: 'C' } }
		];

		expect(latestModified(entries)).toBe('2026-05-01T00:00:00.000Z');
		expect(latestModified([{ metadata: { title: 'C' } }])).toBeUndefined();
	});
});

it.each([
	{ draft: 'false' },
	{ tags: 'math' },
	{ tags: ['?'] },
	{ tags: [1] },
	{ image: 42 },
	{ description: false },
	{ cover: [] },
	{ publishedOn: true }
])('rejects invalid metadata %j', (fields) => {
	expect(() => toMetadata('a.md', { title: 'Example', ...fields })).toThrow('a.md');
});
