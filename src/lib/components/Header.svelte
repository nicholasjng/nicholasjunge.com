<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	const navLinks = [
		{ route: '/', href: resolve('/'), label: 'About' },
		{ route: '/notes', href: resolve('notes'), label: 'Notes' },
		{ route: '/photography', href: resolve('photography'), label: 'Photography' }
	];

	// Compared by route ID, not by URL: while prerendering, resolve() returns
	// relative links such as "./notes", which never match the pathname.
	function isActive(route: string): boolean {
		const current = page.route.id;
		if (current === null) return false;
		return route === '/' ? current === '/' : current === route || current.startsWith(`${route}/`);
	}

	// The theme lives in a class on <html>, set by the inline script in app.html
	// before first paint. The button keeps no state of its own: the prerendered
	// markup cannot know the visitor's theme, so both icons are rendered and CSS
	// shows the one that applies.
	function toggleTheme() {
		const light = document.documentElement.classList.toggle('light');
		localStorage.setItem('theme', light ? 'light' : 'dark');
	}
</script>

<header>
	<a href={resolve('/')} class="site-title">Nicholas Junge</a>
	<div class="actions">
		<nav>
			<ul>
				{#each navLinks as link (link.href)}
					<li>
						<a
							href={link.href}
							class={{ active: isActive(link.route) }}
							aria-current={isActive(link.route) ? 'page' : undefined}
						>
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
		<button
			type="button"
			onclick={toggleTheme}
			aria-label="Toggle color theme"
			class="theme-toggle"
		>
			<!-- sun icon, shown in the dark theme -->
			<svg
				class="icon-sun"
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<circle cx="12" cy="12" r="4" />
				<path
					d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
				/>
			</svg>
			<!-- moon icon, shown in the light theme -->
			<svg
				class="icon-moon"
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
			</svg>
		</button>
	</div>
</header>

<style>
	header {
		display: flex;
		width: 100%;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		padding: 2rem var(--space-s);
	}

	.site-title {
		white-space: nowrap;
		font-size: var(--font-size-xl);
		font-weight: 700;
		color: var(--color-fg-1);
	}

	.site-title:hover {
		color: var(--color-fg-1-5);
		text-decoration: underline;
	}

	.actions {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: var(--space-l);
	}

	nav ul {
		display: flex;
		flex-direction: row;
		gap: var(--space-l);
		font-size: var(--font-size-l);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	nav a {
		display: block;
		padding: var(--space-2xs) var(--space-xs);
		border-radius: var(--radius-s);
		color: var(--color-fg-3);
		transition:
			color var(--transition-fast),
			background-color var(--transition-fast);
	}

	nav a:hover {
		color: var(--color-fg-1);
	}

	nav a.active {
		color: var(--color-blue-300);
		background-color: color-mix(in srgb, var(--color-blue-300) 10%, transparent);
	}

	.theme-toggle {
		background: none;
		border: 0;
		padding: 0;
		cursor: pointer;
		color: var(--color-fg-3);
		transition: color var(--transition-fast);
	}

	.theme-toggle:hover {
		color: var(--color-fg-1);
	}

	.theme-toggle svg {
		display: block;
		width: var(--font-size-xl);
		height: var(--font-size-xl);
	}

	/* Title, three links and the toggle do not fit in one row on a phone: the
	   toggle ended up outside the viewport. Stack the title above the links. */
	@media (max-width: 560px) {
		header {
			flex-direction: column;
			align-items: stretch;
			gap: var(--space-s);
			padding-top: var(--space-l);
			padding-bottom: var(--space-l);
		}

		.actions {
			justify-content: space-between;
		}

		nav ul {
			gap: var(--space-2xs);
			/* Line the first link's text up with the title above it. */
			margin-left: calc(-1 * var(--space-xs));
			font-size: var(--font-size-m);
		}
	}

	.theme-toggle .icon-moon,
	:global(html.light) .theme-toggle .icon-sun {
		display: none;
	}

	:global(html.light) .theme-toggle .icon-moon {
		display: block;
	}
</style>
