export interface PhotographyMetadata {
	title: string;
	description?: string;
	publishedOn?: string;
	cover?: string;
	tags?: string[];
	/** Drafts show up in `npm run dev` only and are left out of builds. */
	draft?: boolean;
}

export interface PhotographySummary {
	slug: string;
	metadata: PhotographyMetadata;
}
