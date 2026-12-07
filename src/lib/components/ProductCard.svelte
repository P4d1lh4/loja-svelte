<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ProductSummary } from '#lib/api/products.ts';
	import { categoryLabel } from '#lib/catalog.ts';
	import { formatBRL } from '#lib/format/money.ts';

	let { product }: { product: ProductSummary } = $props();
</script>

<article>
	<img src={product.thumbnail} alt="" width="300" height="300" loading="lazy" />
	<div class="body">
		<p class="category">{categoryLabel(product.category)}</p>
		<h2>
			<a href={resolve('/produto/[id]', { id: String(product.id) })}>{product.title}</a>
		</h2>
		<p class="rating">
			Nota {product.rating.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} de 5
		</p>
		<p class="price">{formatBRL(product.price)}</p>
	</div>
</article>

<style>
	article {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: hidden;
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	article:focus-within {
		outline: 3px solid var(--color-focus);
		outline-offset: 2px;
	}

	img {
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		object-fit: contain;
		background: var(--color-skeleton);
	}

	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--space-1);
		padding: var(--space-3);
	}

	p,
	h2 {
		margin: 0;
	}

	h2 {
		font-size: 1rem;
	}

	/* The whole card is clickable through the title link, keeping a single tab stop per product. */
	h2 a {
		color: var(--color-text);
		text-decoration: none;
	}

	h2 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	h2 a:focus-visible {
		outline: none;
	}

	.category,
	.rating {
		color: var(--color-muted);
		font-size: 0.875rem;
	}

	.price {
		margin-top: auto;
		font-size: 1.125rem;
		font-weight: 700;
	}
</style>
