import { dev } from '$app/environment';
import type { NoteMetadata, NoteSummary } from '$lib/utils/notes';
import type { PhotographyMetadata, PhotographySummary } from '$lib/utils/photography';
import { parseFrontmatter, renderMarkdown } from './markdown.server';

interface BaseMetadata {
	title: string;
	publishedOn?: string;
	draft?: boolean;
}

interface Entry<M> {
	metadata: M;
	html: string;
}

// Loaded as text, so the Markdown never becomes part of the client bundle.
const sources = {
	notes: import.meta.glob<string>('/src/notes/*.md', {
		query: '?raw',
		import: 'default',
		eager: true
	}),
	photography: import.meta.glob<string>('/src/photography/*.md', {
		query: '?raw',
		import: 'default',
		eager: true
	})
};

type Collection = keyof typeof sources;

function toMetadata<M extends BaseMetadata>(path: string, frontmatter: Record<string, unknown>): M {
	if (typeof frontmatter.title !== 'string' || frontmatter.title === '') {
		throw new Error(`${path}: frontmatter needs a "title"`);
	}
	// YAML parses an unquoted date into a Date, which is normalized to an ISO
	// string here so that the metadata serializes the same everywhere.
	const publishedOn = frontmatter.publishedOn
		? new Date(frontmatter.publishedOn as string | Date).toISOString()
		: undefined;
	return { ...frontmatter, publishedOn } as M;
}

function isVisible(entry: { metadata: BaseMetadata }): boolean {
	return dev || !entry.metadata.draft;
}

function listEntries<M extends BaseMetadata>(
	collection: Collection
): { slug: string; metadata: M }[] {
	return Object.entries(sources[collection])
		.map(([path, source]) => ({
			slug: path.split('/').at(-1)!.replace(/\.md$/, ''),
			metadata: toMetadata<M>(path, parseFrontmatter(source))
		}))
		.filter(isVisible)
		.sort((a, b) => {
			// Undated entries sort last, the rest newest first. ISO strings in
			// UTC compare the same way as the dates they stand for.
			if (!a.metadata.publishedOn) return 1;
			if (!b.metadata.publishedOn) return -1;
			return b.metadata.publishedOn.localeCompare(a.metadata.publishedOn);
		});
}

async function getEntry<M extends BaseMetadata>(
	collection: Collection,
	slug: string
): Promise<Entry<M> | undefined> {
	const path = `/src/${collection}/${slug}.md`;
	const source = sources[collection][path];
	if (source === undefined) return undefined;

	const { frontmatter, html } = await renderMarkdown(source);
	const entry = { metadata: toMetadata<M>(path, frontmatter), html };
	return isVisible(entry) ? entry : undefined;
}

export function getNotes(): NoteSummary[] {
	return listEntries<NoteMetadata>('notes');
}

export function getNote(slug: string): Promise<Entry<NoteMetadata> | undefined> {
	return getEntry<NoteMetadata>('notes', slug);
}

export function getPhotography(): PhotographySummary[] {
	return listEntries<PhotographyMetadata>('photography');
}

export function getPhotographyEntry(slug: string): Promise<Entry<PhotographyMetadata> | undefined> {
	return getEntry<PhotographyMetadata>('photography', slug);
}
