<script lang="ts">
	import PostHeader from '#lib/components/PostHeader.svelte';
	import Prose from '#lib/components/Prose.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const { html, metadata } = $derived(data);
</script>

<Seo
	title={metadata.title}
	description={metadata.description ?? `A note by Nicholas Junge: ${metadata.title}`}
	type="article"
	publishedOn={metadata.publishedOn}
	updatedOn={metadata.updatedOn}
	image={metadata.image}
/>

<article class="note">
	<PostHeader
		title={metadata.title}
		tags={metadata.tags}
		publishedOn={metadata.publishedOn}
		updatedOn={metadata.updatedOn}
	/>

	<Prose {html} />
</article>

<style>
	.note {
		width: 100%;
		padding: 0 var(--space-s);
	}
</style>
