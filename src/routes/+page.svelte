<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { fetchCategories, fetchProductPage, type ProductPage } from '#lib/api/products.ts';
	import {
		PAGE_SIZE,
		catalogSearchParams,
		categoryLabel,
		parseCatalogQuery,
		type CatalogFilter,
		type CatalogQuery
	} from '#lib/catalog.ts';
	import CatalogFilters from '#lib/components/CatalogFilters.svelte';
	import ProductGrid from '#lib/components/ProductGrid.svelte';
	import { loading, type RemoteData } from '#lib/remote.ts';

	const query = $derived(parseCatalogQuery(page.url.searchParams));

	let products = $state<RemoteData<ProductPage>>(loading);
	let categories = $state<RemoteData<string[]>>(loading);

	function loadProducts(q: CatalogQuery): () => void {
		const controller = new AbortController();
		products = loading;
		void fetchProductPage(q, { signal: controller.signal }).then((result) => {
			if (!controller.signal.aborted) products = result;
		});
		return () => controller.abort();
	}

	function loadCategories(): void {
		categories = loading;
		void fetchCategories().then((result) => (categories = result));
	}

	$effect(() => loadProducts(query));
	$effect(loadCategories);

	function routeFor(q: CatalogQuery): '/' | `/?${string}` {
		const params = catalogSearchParams(q).toString();
		return params ? `/?${params}` : '/';
	}

	function applyFilter(filter: CatalogFilter): void {
		// reset: false leaves focus on the control the user just used instead of moving it to <body>.
		void goto(resolve(routeFor({ filter, page: 1 })), { reset: false });
	}

	const heading = $derived.by(() => {
		switch (query.filter.kind) {
			case 'all':
				return 'Catálogo';
			case 'category':
				return categoryLabel(query.filter.slug);
			case 'search':
				return `Resultados para “${query.filter.text}”`;
		}
	});
</script>

<svelte:head>
	<title>{heading} | Loja Svelte</title>
</svelte:head>

<h1>{heading}</h1>

<CatalogFilters
	filter={query.filter}
	{categories}
	onfilter={applyFilter}
	onretrycategories={loadCategories}
/>

<ProductGrid {products} onretry={() => loadProducts(query)}>
	{#snippet footer(data: ProductPage)}
		{@const lastPage = Math.max(1, Math.ceil(data.total / PAGE_SIZE))}
		{#if query.page > lastPage}
			<p class="pagination">
				<a class="button secondary" href={resolve(routeFor({ ...query, page: lastPage }))}>
					Ir para a última página
				</a>
			</p>
		{:else if lastPage > 1}
			<nav class="pagination" aria-label="Paginação">
				{#if query.page > 1}
					<a class="button secondary" href={resolve(routeFor({ ...query, page: query.page - 1 }))}>
						Anterior
					</a>
				{/if}
				<p>Página {query.page} de {lastPage}</p>
				{#if query.page < lastPage}
					<a class="button secondary" href={resolve(routeFor({ ...query, page: query.page + 1 }))}>
						Próxima
					</a>
				{/if}
			</nav>
		{/if}
	{/snippet}
</ProductGrid>

<style>
	h1 {
		margin-top: var(--space-2);
	}

	.pagination {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		margin-top: var(--space-4);
	}
</style>
