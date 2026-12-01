<script lang="ts">
	interface Props {
		title: string;
		/** Small line above the title that says what kind of page this is. */
		kicker?: string;
	}

	let { title, kicker }: Props = $props();
</script>

<header>
	{#if kicker}
		<p class="kicker">{kicker}</p>
	{/if}
	<h1>{title}</h1>
</header>

<style>
	header {
		padding: var(--space-3xl) var(--space-s);
	}

	.kicker {
		margin: 0 0 var(--space-2xs) 0;
		font-size: var(--font-size-s);
		color: var(--color-fg-4);
	}

	h1 {
		margin: 0;
		font-size: var(--font-size-5xl);
		font-weight: 700;
		color: var(--color-fg-1);
		/* A long tag has no spaces to break at. */
		overflow-wrap: anywhere;
	}
</style>
