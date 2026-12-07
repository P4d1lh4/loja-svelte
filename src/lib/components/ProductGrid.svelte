<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ProductPage } from '#lib/api/products.ts';
	import type { RemoteData } from '#lib/remote.ts';
	import ErrorState from './ErrorState.svelte';
	import ProductCard from './ProductCard.svelte';

	interface Props {
		products: RemoteData<ProductPage>;
		onretry: () => void;
		/** Rendered under the list, and under an empty page past the last one, e.g. pagination. */
		footer?: Snippet<[ProductPage]>;
	}

	let { products, onretry, footer }: Props = $props();

	const SKELETON_CARDS = 6;
</script>

{#if products.status === 'loading'}
	<div aria-busy="true">
		<p class="visually-hidden">Carregando produtos…</p>
		<ul class="grid" aria-hidden="true">
			{#each { length: SKELETON_CARDS }, i (i)}
				<li class="skeleton" data-testid="skeleton-card"></li>
			{/each}
		</ul>
	</div>
{:else if products.status === 'error'}
	<ErrorState error={products.error} title="Não foi possível carregar os produtos" {onretry} />
{:else if products.data.products.length === 0}
	<div class="empty">
		{#if products.data.total > 0}
			<p><strong>Esta página não tem produtos.</strong></p>
		{:else}
			<p><strong>Nenhum produto encontrado.</strong></p>
			<p>Tente outra busca ou escolha outra categoria.</p>
		{/if}
	</div>
	{#if products.data.total > 0}{@render footer?.(products.data)}{/if}
{:else}
	<p class="total">
		{products.data.total === 1 ? '1 produto' : `${products.data.total} produtos`}
	</p>
	<ul class="grid">
		{#each products.data.products as product (product.id)}
			<li><ProductCard {product} /></li>
		{/each}
	</ul>
	{@render footer?.(products.data)}
{/if}

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 10.5rem), 1fr));
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.skeleton {
		height: 18rem;
		border-radius: var(--radius);
		background: var(--color-skeleton);
		animation: pulse 1.2s ease-in-out infinite alternate;
	}

	@keyframes pulse {
		to {
			opacity: 0.5;
		}
	}

	.total {
		color: var(--color-muted);
	}

	.empty {
		padding: var(--space-4);
		border: 1px dashed var(--color-border);
		border-radius: var(--radius);
		text-align: center;
	}
</style>
