import { error } from '@sveltejs/kit';
import { getPhotographyEntry } from '#lib/content/collections.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const entry = await getPhotographyEntry(params.slug);

	if (!entry) {
		error(404, 'Entry not found');
	}

	return entry;
};
