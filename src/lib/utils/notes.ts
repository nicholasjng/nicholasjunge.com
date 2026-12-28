export interface NoteMetadata {
	title: string;
	description?: string;
	publishedOn?: string;
	/** Date of the last revision worth telling readers about. Needs `publishedOn`. */
	updatedOn?: string;
	/** Share image for link previews; site-relative path or absolute URL. */
	image?: string;
	tags?: string[];
	/** Drafts show up in `npm run dev` only and are left out of builds. */
	draft?: boolean;
}

export interface NoteSummary {
	slug: string;
	metadata: NoteMetadata;
}

export function normalizeTag(tag: string): string {
	return (
		tag
			.trim()
			.toLowerCase()
			// S3 decodes a literal "+" in a request path as a space, so a page at
			// /tags/c++ can never be fetched. Spell the symbols out instead.
			.replace(/\+/g, 'p')
			.replace(/#/g, 'sharp')
			.replace(/[^\p{L}\p{N}-]+/gu, '-')
			.replace(/^-+|-+$/g, '')
	);
}

export function formatDate(dateStr: string): string {
	return new Date(dateStr).toLocaleDateString('en-US', {
		timeZone: 'UTC',
		year: 'numeric',
		month: 'long',
		day: 'numeric'
	});
}
