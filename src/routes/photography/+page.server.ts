import { getPhotography } from '$lib/content/collections.server';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	return { photography: getPhotography() };
};
