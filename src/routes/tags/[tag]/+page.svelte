<script lang="ts">
	import { resolve } from '$app/paths';
	import EntryLink from '#lib/components/EntryLink.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo
	title={`#${data.tag} — Nicholas Junge`}
	description={`Notes and photography tagged “${data.tag}” by Nicholas Junge.`}
/>

<PageHeader kicker="Tag" title={`#${data.tag}`} />

{#if data.notes.length > 0}
	<section class="notes">
		<h2>Notes</h2>
		<ul class="note-list">
			{#each data.notes as note (note.slug)}
				<li>
					<EntryLink
						href={resolve('/notes/[slug]', { slug: note.slug })}
						title={note.metadata.title}
						description={note.metadata.description}
						publishedOn={note.metadata.publishedOn}
					/>
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.photography.length > 0}
	<section class="photography" class:has-prev={data.notes.length > 0}>
		<h2>Photography</h2>
		<ul class="timeline">
			{#each data.photography as entry, i (entry.slug)}
				{@const isFirst = i === 0}
				{@const isLast = i === data.photography.length - 1}
				<li>
					{#if data.photography.length > 1}
						{#if isFirst}
							<span class="thread thread--from-row"></span>
						{:else if isLast}
							<span class="thread thread--to-row"></span>
						{:else}
							<span class="thread"></span>
						{/if}
					{/if}
					<span class="dot"></span>
					<EntryLink
						href={resolve('/photography/[slug]', { slug: entry.slug })}
						title={entry.metadata.title}
						publishedOn={entry.metadata.publishedOn}
						small
					/>
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.notes.length === 0 && data.photography.length === 0}
	<section class="empty-section">
		<p>No posts tagged #{data.tag}.</p>
	</section>
{/if}

<style>
	section {
		padding: 0 var(--space-s);
	}

	section h2 {
		margin: 0 0 var(--space-l) 0;
		font-size: var(--font-size-xl);
		font-weight: 600;
		color: var(--color-fg-2);
	}

	.photography.has-prev {
		margin-top: var(--space-2xl);
	}

	.note-list {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.timeline {
		margin: 0 0 0 0.375rem;
		padding: 0;
		display: flex;
		flex-direction: column;
		list-style: none;
	}

	.timeline > li {
		position: relative;
		padding: var(--space-m) 0 var(--space-m) var(--space-l);
	}

	.thread {
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 1px;
		background: color-mix(in srgb, var(--color-fg-4) 30%, transparent);
	}

	.thread--from-row {
		top: 1.6rem;
	}

	.thread--to-row {
		bottom: auto;
		height: 1.6rem;
	}

	.dot {
		position: absolute;
		top: 1.35rem;
		left: -0.3125rem;
		z-index: 1;
		width: 0.625rem;
		height: 0.625rem;
		border-radius: var(--radius-full);
		border: 1px solid color-mix(in srgb, var(--color-fg-4) 50%, transparent);
		background: var(--color-bg-1);
	}

	.empty-section p {
		color: var(--color-fg-3);
	}
</style>
