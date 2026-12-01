<script lang="ts">
	import { resolve } from '$app/paths';
	import EntryLink from '#lib/components/EntryLink.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo title="Photography — Nicholas Junge" description="Photography by Nicholas Junge." />

<PageHeader title="Photography" />

<section class="entry-list">
	{#if data.photography.length === 0}
		<p class="empty">No entries yet. Check back soon.</p>
	{:else}
		<ul>
			{#each data.photography as entry (entry.slug)}
				<li>
					<EntryLink
						href={resolve('/photography/[slug]', { slug: entry.slug })}
						title={entry.metadata.title}
						description={entry.metadata.description}
						publishedOn={entry.metadata.publishedOn}
						cover={entry.metadata.cover}
						tags={entry.metadata.tags}
					/>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.entry-list {
		padding: 0 var(--space-s);
	}

	.empty {
		color: var(--color-fg-3);
	}

	.entry-list ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-xl);
		list-style: none;
		margin: 0;
		padding: 0;
	}
</style>
