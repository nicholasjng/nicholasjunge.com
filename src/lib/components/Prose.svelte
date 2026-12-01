<script lang="ts">
	// Only pages that show rendered Markdown pay for the math stylesheet.
	import 'katex/dist/katex.min.css';

	interface Props {
		/** HTML rendered from this repository's own Markdown at build time. */
		html: string;
		/** Stretch images to the full width of the text column. */
		wideImages?: boolean;
	}

	let { html, wideImages = false }: Props = $props();

	/** The code of a block as a reader would paste it: without removed diff lines. */
	function codeOf(block: Element): string {
		const lines = block.querySelectorAll('.line:not(.diff.remove)');
		return Array.from(lines, (line) => line.textContent).join('\n');
	}

	function addCopyButtons(container: HTMLElement) {
		// Reading `html` re-runs this after a navigation between two notes, which
		// replaces the content, and the buttons with it.
		void html;

		for (const block of container.querySelectorAll('.code-block')) {
			const button = document.createElement('button');
			button.type = 'button';
			button.className = 'copy-code';
			button.ariaLabel = 'Copy code';

			let reset: ReturnType<typeof setTimeout>;
			button.addEventListener('click', async () => {
				await navigator.clipboard.writeText(codeOf(block));
				button.dataset.copied = '';
				button.ariaLabel = 'Copied';
				clearTimeout(reset);
				reset = setTimeout(() => {
					delete button.dataset.copied;
					button.ariaLabel = 'Copy code';
				}, 2000);
			});
			block.append(button);
		}
	}
</script>

<div class={['prose', wideImages && 'prose--wide-img']} {@attach addCopyButtons}>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html html}
</div>
