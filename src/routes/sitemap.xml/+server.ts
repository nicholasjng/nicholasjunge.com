import { getNotes, getPhotography } from '#lib/content/collections.server.ts';
import { lastModified, latestModified, type BaseMetadata } from '#lib/content/metadata.ts';
import { normalizeTag } from '#lib/utils/notes.ts';

const SITE = 'https://nicholasjunge.com';

export const prerender = true;

interface SitemapUrl {
	path: string;
	/** ISO timestamp of the last revision, if known. */
	lastmod?: string;
}

export async function GET() {
	const notes = getNotes();
	const photography = getPhotography();
	const entries: { metadata: BaseMetadata & { tags?: string[] } }[] = [...notes, ...photography];

	const tags = new Set<string>();
	for (const entry of entries) entry.metadata.tags?.forEach((t) => tags.add(normalizeTag(t)));

	// A list page changes whenever one of the entries it lists does.
	const urls: SitemapUrl[] = [
		{ path: '/' },
		{ path: '/notes', lastmod: latestModified(notes) },
		{ path: '/photography', lastmod: latestModified(photography) },
		...notes.map((n) => ({
			path: `/notes/${encodeURIComponent(n.slug)}`,
			lastmod: lastModified(n.metadata)
		})),
		...photography.map((p) => ({
			path: `/photography/${encodeURIComponent(p.slug)}`,
			lastmod: lastModified(p.metadata)
		})),
		...[...tags].map((tag) => ({
			path: `/tags/${tag}`,
			lastmod: latestModified(
				entries.filter((entry) => entry.metadata.tags?.some((t) => normalizeTag(t) === tag))
			)
		}))
	];

	// The date alone is enough: the frontmatter carries no time of day.
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(({ path, lastmod }) =>
		lastmod
			? `  <url><loc>${SITE}${path}</loc><lastmod>${lastmod.slice(0, 10)}</lastmod></url>`
			: `  <url><loc>${SITE}${path}</loc></url>`
	)
	.join('\n')}
</urlset>
`;

	return new Response(xml, {
		headers: { 'Content-Type': 'application/xml' }
	});
}
