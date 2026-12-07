<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { announce } from '#lib/announcer.svelte.ts';
	import { fetchProduct, type Product } from '#lib/api/products.ts';
	import { cart } from '#lib/cart/cart.svelte.ts';
	import { categoryLabel } from '#lib/catalog.ts';
	import ErrorState from '#lib/components/ErrorState.svelte';
	import QuantityInput from '#lib/components/QuantityInput.svelte';
	import { formatBRL } from '#lib/format/money.ts';
	import { failure, loading, type RemoteData } from '#lib/remote.ts';

	const PRODUCT_ID = /^[1-9]\d{0,8}$/;
	const id = $derived(PRODUCT_ID.test(page.params.id ?? '') ? Number(page.params.id) : null);

	let product = $state<RemoteData<Product>>(loading);
	let quantity = $state(1);
	let added = $state(0);

	function load(productId: number | null): () => void {
		quantity = 1;
		added = 0;
		if (productId === null) {
			product = failure({ kind: 'not-found' });
			return () => {};
		}
		const controller = new AbortController();
		product = loading;
		void fetchProduct(productId, { signal: controller.signal }).then((result) => {
			if (!controller.signal.aborted) product = result;
		});
		return () => controller.abort();
	}

	$effect(() => load(id));

	function addToCart(p: Product): void {
		cart.add(
			{ id: p.id, title: p.title, price: p.price, thumbnail: p.thumbnail, stock: p.stock },
			quantity
		);
		added = quantity;
		announce(
			`${quantity} ${quantity === 1 ? 'unidade' : 'unidades'} de ${p.title} no carrinho. Total de itens: ${cart.count}.`
		);
		quantity = 1;
	}

	const pageTitle = $derived(
		product.status === 'success'
			? product.data.title
			: product.status === 'error' && product.error.kind === 'not-found'
				? 'Produto não encontrado'
				: 'Produto'
	);
</script>

<svelte:head>
	<title>{pageTitle} | Loja Svelte</title>
</svelte:head>

<p><a href={resolve('/')}>← Voltar ao catálogo</a></p>

{#if product.status === 'loading'}
	<div class="layout" aria-busy="true">
		<p class="visually-hidden">Carregando produto…</p>
		<div class="skeleton image" aria-hidden="true"></div>
		<div aria-hidden="true">
			<div class="skeleton line wide"></div>
			<div class="skeleton line"></div>
			<div class="skeleton line"></div>
		</div>
	</div>
{:else if product.status === 'error'}
	{#if product.error.kind === 'not-found'}
		<h1>Produto não encontrado</h1>
		<p>Esse produto não existe ou foi removido.</p>
		<a class="button" href={resolve('/')}>Ver catálogo</a>
	{:else}
		<h1>Produto</h1>
		<ErrorState
			error={product.error}
			title="Não foi possível carregar o produto"
			onretry={() => load(id)}
		/>
	{/if}
{:else}
	{@const p = product.data}
	{@const available = p.stock - cart.quantityOf(p.id)}
	<article class="layout">
		<img src={p.images[0] ?? p.thumbnail} alt={p.title} width="600" height="600" />
		<div class="details">
			<p class="meta">{categoryLabel(p.category)}{p.brand ? ` · ${p.brand}` : ''}</p>
			<h1>{p.title}</h1>
			<p class="meta">Nota {p.rating.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} de 5</p>
			<p class="price">{formatBRL(p.price)}</p>
			<p>{p.description}</p>

			{#if p.stock === 0}
				<p class="stock"><strong>Esgotado.</strong></p>
			{:else if available === 0}
				<p class="stock">Você já tem todo o estoque disponível no carrinho.</p>
			{:else}
				<p class="stock">
					{p.stock === 1 ? '1 unidade em estoque' : `${p.stock} unidades em estoque`}
				</p>
				<div class="buy">
					<QuantityInput
						id="quantidade"
						label="Quantidade"
						value={Math.min(quantity, available)}
						max={available}
						onchange={(q: number) => (quantity = q)}
					/>
					<button type="button" class="button" onclick={() => addToCart(p)}>
						Adicionar ao carrinho
					</button>
				</div>
			{/if}
			{#if added > 0}
				<p class="added">
					Produto adicionado. <a href={resolve('/carrinho')}>Ver carrinho</a>
				</p>
			{/if}
		</div>
	</article>
{/if}

<style>
	.layout {
		display: grid;
		gap: var(--space-4);
	}

	img {
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		object-fit: contain;
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	h1 {
		margin: var(--space-1) 0;
	}

	.meta {
		margin: 0;
		color: var(--color-muted);
	}

	.price {
		font-size: 1.5rem;
		font-weight: 700;
	}

	.buy {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-3);
	}

	.added {
		padding: var(--space-2) var(--space-3);
		border-left: 4px solid var(--color-primary);
		background: var(--color-surface);
	}

	.skeleton {
		border-radius: var(--radius);
		background: var(--color-skeleton);
	}

	.image {
		aspect-ratio: 1;
	}

	.line {
		height: 1.25rem;
		margin-bottom: var(--space-3);
		width: 60%;
	}

	.wide {
		height: 2rem;
		width: 90%;
	}

	@media (min-width: 48rem) {
		.layout {
			grid-template-columns: 1fr 1fr;
			align-items: start;
		}
	}
</style>
