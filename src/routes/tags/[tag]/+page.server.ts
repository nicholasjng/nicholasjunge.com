import { getNotes, getPhotography } from '#lib/content/collections.server.ts';
import { normalizeTag } from '#lib/utils/notes.ts';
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
