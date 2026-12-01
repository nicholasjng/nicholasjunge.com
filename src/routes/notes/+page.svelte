<script lang="ts">
	import { resolve } from '$app/paths';
	import EntryLink from '#lib/components/EntryLink.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo
	title="Notes — Nicholas Junge"
	description="Notes by Nicholas Junge on software and mathematics."
/>

<PageHeader title="Notes" />

<section class="note-list">
	{#if data.notes.length === 0}
		<p class="empty">No notes yet. Check back soon.</p>
	{:else}
		<ul>
			{#each data.notes as note (note.slug)}
				<li>
					<EntryLink
						href={resolve('/notes/[slug]', { slug: note.slug })}
						title={note.metadata.title}
						publishedOn={note.metadata.publishedOn}
					/>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.note-list {
		padding: 0 var(--space-s);
	}

	.empty {
		color: var(--color-fg-3);
	}

	.note-list ul {
		display: flex;
		flex-direction: column;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.note-list li {
		padding: var(--space-l) 0;
	}

	.note-list li + li {
		border-top: 1px solid color-mix(in srgb, var(--color-ui-2) 55%, transparent);
	}
</style>
