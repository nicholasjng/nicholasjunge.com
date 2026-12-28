<script lang="ts">
	import { formatDate } from '#lib/utils/notes.ts';

	interface Props {
		/** Link target, already passed through `resolve()` by the caller. */
		href: string;
		title: string;
		description?: string;
		publishedOn?: string;
		cover?: string;
		tags?: string[];
		/** Smaller title, for dense lists such as a timeline. */
		small?: boolean;
	}

	let { href, title, description, publishedOn, cover, tags = [], small = false }: Props = $props();
</script>

<!-- The whole block is one link, so the cover and the date are clickable too. -->
<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved by the caller -->
<a {href} class="entry-link">
	{#if cover}
		<!-- Decorative: the title right below already names the entry. -->
		<img class="cover" src={cover} alt="" />
	{/if}
	<span class={['title', { small }]}>{title}</span>
	{#if description}
		<p class="description">{description}</p>
	{/if}
	{#if publishedOn || tags.length > 0}
		<div class="meta">
			{#if publishedOn}
				<time datetime={publishedOn}>{formatDate(publishedOn)}</time>
			{/if}
			{#each tags as tag (tag)}
				<span class="tag">{tag}</span>
			{/each}
		</div>
	{/if}
</a>

<style>
	.entry-link {
		display: block;
	}

	.cover {
		display: block;
		margin-bottom: var(--space-s);
		width: 100%;
		height: 12rem;
		border-radius: var(--radius-l);
		object-fit: cover;
		transition: opacity var(--transition-fast);
	}

	.entry-link:hover .cover {
		opacity: 0.9;
	}

	.title {
		font-size: var(--font-size-2xl);
		color: var(--color-blue-300);
	}

	.title.small {
		font-size: var(--font-size-xl);
	}

	.entry-link:hover .title {
		color: var(--color-blue-400);
		text-decoration: underline;
	}

	.description {
		margin: var(--space-2xs) 0 0 0;
		font-size: var(--font-size-m);
		line-height: 1.375;
		color: color-mix(in srgb, var(--color-fg-2) 80%, transparent);
	}

	.meta {
		margin-top: var(--space-xs);
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-s);
		font-size: var(--font-size-s);
		color: var(--color-fg-4);
	}

	.tag {
		font-family: var(--font-family-tags);
		/* Keep "c++" from being joined into a ligature. */
		font-variant-ligatures: none;
		color: var(--color-fg-3);
		border: 1px solid var(--color-ui-2);
		border-radius: var(--radius-s);
		padding: 0.125rem 0.375rem;
	}
</style>
