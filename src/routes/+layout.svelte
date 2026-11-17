<script lang="ts">
	import '@fontsource-variable/inter/wght.css';
	import '@fontsource-variable/inter/wght-italic.css';
	import '@fontsource-variable/jetbrains-mono/wght.css';
	import './var.css';
	import './reset.css';
	import 'katex/dist/katex.min.css';
	import './global.css';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/x-icon" href="/favicon/favicon.ico" />
	<link rel="icon" type="image/png" sizes="32x32" href="/favicon/favicon-32x32.png" />
	<link rel="icon" type="image/png" sizes="16x16" href="/favicon/favicon-16x16.png" />
	<link rel="apple-touch-icon" href="/favicon/apple-touch-icon.png" />
	<link rel="manifest" href="/favicon/site.webmanifest" />
	<link
		rel="alternate"
		type="application/atom+xml"
		title="Nicholas Junge — Notes"
		href="/feed.xml"
	/>
</svelte:head>

<div class="page">
	<Header />
	<main>
		{@render children()}
	</main>
	<Footer />
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--page-max-width);
		min-height: 100vh;
		margin: 0 auto;
	}

	main {
		display: flex;
		flex: 1;
		flex-direction: column;
	}
</style>
