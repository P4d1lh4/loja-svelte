<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { announcer } from '#lib/announcer.svelte.ts';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
<SiteHeader />
<main id="conteudo" tabindex="-1">
	{@render children()}
</main>
<footer>
	<p>Projeto de estudo. Dados de produtos da DummyJSON. Nenhuma compra é cobrada.</p>
</footer>
<div class="visually-hidden" role="status" aria-live="polite">{announcer.message}</div>

<style>
	.skip-link {
		position: absolute;
		top: var(--space-2);
		left: var(--space-2);
		z-index: 10;
		padding: var(--space-2) var(--space-3);
		background: var(--color-surface);
		border-radius: var(--radius);
		transform: translateY(-200%);
	}

	.skip-link:focus {
		transform: none;
	}

	main {
		max-width: var(--content-width);
		margin: 0 auto;
		padding: var(--space-3);
	}

	main:focus {
		outline: none;
	}

	footer {
		max-width: var(--content-width);
		margin: var(--space-5) auto 0;
		padding: var(--space-3);
		color: var(--color-muted);
		font-size: 0.875rem;
	}
</style>
