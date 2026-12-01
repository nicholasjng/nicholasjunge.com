import { redirect } from '@sveltejs/kit';

export const prerender = true;

// The about text moved to the home page; old links keep working.
export const GET = () => redirect(308, '/');
