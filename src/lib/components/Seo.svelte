<script lang="ts">
	import { page } from '$app/state';

	interface Props {
		title: string;
		description: string;
		type?: 'website' | 'article';
		publishedOn?: string;
		updatedOn?: string;
		/** Site-relative path or absolute URL of a share image, ideally 1200×627. */
		image?: string;
	}

	let { title, description, type = 'website', publishedOn, updatedOn, image }: Props = $props();

	const site = 'https://nicholasjunge.com';
	const canonicalUrl = $derived(new URL(page.url.pathname, site).href);
	// Link scrapers (LinkedIn, Slack, ...) require absolute image URLs.
	// Without an image the preview is a plain text card, which reads better than
	// one with the site icon as a thumbnail.
	const imageUrl = $derived(image ? new URL(image, site).href : undefined);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonicalUrl} />

	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content={type} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:site_name" content="Nicholas Junge" />
	{#if imageUrl}
		<meta property="og:image" content={imageUrl} />
		<meta property="og:image:alt" content={title} />
	{/if}
	{#if type === 'article' && publishedOn}
		<meta property="article:published_time" content={publishedOn} />
	{/if}
	{#if type === 'article' && updatedOn}
		<meta property="article:modified_time" content={updatedOn} />
	{/if}

	<meta name="twitter:card" content={imageUrl ? 'summary_large_image' : 'summary'} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	{#if imageUrl}
		<meta name="twitter:image" content={imageUrl} />
	{/if}
</svelte:head>
