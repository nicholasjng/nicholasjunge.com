import { error } from '@sveltejs/kit';
import { getNote } from '#lib/content/collections.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const entry = await getNote(params.slug);

	if (!entry) {
		error(404, 'Note not found');
	}

	return entry;
};
