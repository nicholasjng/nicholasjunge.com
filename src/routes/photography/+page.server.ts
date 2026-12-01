import { getPhotography } from '#lib/content/collections.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	return { photography: getPhotography() };
};
