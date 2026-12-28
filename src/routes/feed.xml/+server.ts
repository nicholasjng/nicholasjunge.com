import { getNotes } from '#lib/content/collections.server.ts';
import { lastModified, latestModified } from '#lib/content/metadata.ts';

const SITE = 'https://nicholasjunge.com';
const AUTHOR = 'Nicholas Junge';

export const prerender = true;

function escapeXml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

export function GET() {
	// Atom requires a timestamp on every entry, so undated notes are left out.
	const notes = getNotes().filter((note) => note.metadata.publishedOn);
	// A feed without entries still needs a date. The epoch keeps the output
	// reproducible, unlike the build time.
	const updated = latestModified(notes) ?? new Date(0).toISOString();

	const entries = notes.map(({ slug, metadata }) => {
		const url = `${SITE}/notes/${encodeURIComponent(slug)}`;
		return `  <entry>
    <title>${escapeXml(metadata.title)}</title>
    <link href="${url}"/>
    <id>${url}</id>
    <published>${metadata.publishedOn}</published>
    <updated>${lastModified(metadata)}</updated>${
			metadata.description
				? `
    <summary>${escapeXml(metadata.description)}</summary>`
				: ''
		}${(metadata.tags ?? [])
			.map(
				(tag) => `
    <category term="${escapeXml(tag)}"/>`
			)
			.join('')}
  </entry>`;
	});

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${AUTHOR} — Notes</title>
  <link href="${SITE}/notes"/>
  <link rel="self" href="${SITE}/feed.xml"/>
  <id>${SITE}/</id>
  <updated>${updated}</updated>
  <author>
    <name>${AUTHOR}</name>
  </author>
${entries.join('\n')}
</feed>
`;

	return new Response(xml, {
		headers: { 'Content-Type': 'application/atom+xml' }
	});
}
