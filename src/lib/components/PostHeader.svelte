<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatDate, normalizeTag } from '#lib/utils/notes.ts';

	interface Props {
		title: string;
		tags?: string[];
		publishedOn?: string;
		updatedOn?: string;
		/** Drop the top padding, for a header that follows a cover image. */
		flush?: boolean;
	}

	let { title, tags = [], publishedOn, updatedOn, flush = false }: Props = $props();

	// A revision on the day of publication is not worth a second date.
	const revised = $derived(
		publishedOn && updatedOn && formatDate(updatedOn) !== formatDate(publishedOn)
	);
</script>

<header class={{ flush }}>
	<h1>{title}</h1>

	{#if tags.length > 0}
		<ul class="tags">
			{#each tags as tag (tag)}
				<li>
					<a href={resolve('/tags/[tag]', { tag: normalizeTag(tag) })}>#{tag}</a>
				</li>
			{/each}
		</ul>
	{/if}

	{#if publishedOn}
		<p class="published">
			Published on <time datetime={publishedOn}>{formatDate(publishedOn)}</time>
			{#if revised && updatedOn}
				<span class="separator" aria-hidden="true">·</span>
				Updated on <time datetime={updatedOn}>{formatDate(updatedOn)}</time>
			{/if}
		</p>
	{/if}
</header>

<style>
	header {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
		padding: var(--space-2xl) 0;
	}

	header.flush {
		padding-top: 0;
	}

	h1 {
		font-size: var(--font-size-4xl);
		font-weight: 700;
		color: var(--color-fg-1);
		margin: 0;
	}

	@media (min-width: 640px) {
		h1 {
			font-size: var(--font-size-5xl);
		}
	}

	.tags {
		margin: var(--space-2xs) 0 0 0;
		padding: 0;
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: 0 var(--space-s);
		list-style: none;
	}

	.tags a {
		font-family: var(--font-family-tags);
		/* Keep "#c++" from being joined into a ligature. */
		font-variant-ligatures: none;
		font-size: var(--font-size-l);
		color: var(--color-fg-3);
	}

	.tags a:hover {
		color: var(--color-fg-2);
		text-decoration: underline;
	}

	.published {
		margin: var(--space-m) 0 0 0;
		font-size: var(--font-size-m);
		color: var(--color-fg-3);
	}

	.separator {
		margin: 0 var(--space-2xs);
	}
</style>
