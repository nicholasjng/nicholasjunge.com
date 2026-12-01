export interface PhotographyMetadata {
	title: string;
	description?: string;
	publishedOn?: string;
	cover?: string;
	tags?: string[];
}

export interface PhotographySummary {
	slug: string;
	metadata: PhotographyMetadata;
}
