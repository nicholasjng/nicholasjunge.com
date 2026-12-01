import { getNotes, getPhotography } from '$lib/content/collections.server';
import { normalizeTag } from '$lib/utils/notes';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const { tag } = params;

	return {
		tag,
		notes: getNotes().filter((n) => n.metadata.tags?.some((t) => normalizeTag(t) === tag)),
		photography: getPhotography().filter((p) =>
			p.metadata.tags?.some((t) => normalizeTag(t) === tag)
		)
	};
};
