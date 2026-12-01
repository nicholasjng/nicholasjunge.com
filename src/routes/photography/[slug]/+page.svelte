<script lang="ts">
	import PostHeader from '#lib/components/PostHeader.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const { html, metadata } = $derived(data);
</script>

<Seo
	title={metadata.title}
	description={metadata.description ?? `Photography by Nicholas Junge: ${metadata.title}`}
	type="article"
	publishedOn={metadata.publishedOn}
	updatedOn={metadata.updatedOn}
	image={metadata.cover}
/>

<article class="entry">
	{#if metadata.cover}
		<div class="cover-wrap">
			<img class="cover" src={metadata.cover} alt={metadata.title} />
		</div>
	{/if}

	<PostHeader
		title={metadata.title}
		tags={metadata.tags}
		publishedOn={metadata.publishedOn}
		updatedOn={metadata.updatedOn}
		flush={Boolean(metadata.cover)}
	/>

	<div class="prose prose--wide-img">
		<!-- Rendered at build time from this repository's own Markdown. -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html html}
	</div>
</article>

<style>
	.entry {
		width: 100%;
		padding: 0 var(--space-s);
	}

	.cover-wrap {
		padding: 2rem 0;
	}

	.cover {
		width: 100%;
		height: 18rem;
		border-radius: var(--radius-l);
		object-fit: cover;
	}

	@media (min-width: 640px) {
		.cover {
			height: 24rem;
		}
	}
</style>
