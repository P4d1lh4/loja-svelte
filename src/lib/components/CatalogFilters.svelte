<script lang="ts">
	import { categoryLabel, type CatalogFilter } from '#lib/catalog.ts';
	import type { RemoteData } from '#lib/remote.ts';

	interface Props {
		filter: CatalogFilter;
		categories: RemoteData<string[]>;
		onfilter: (filter: CatalogFilter) => void;
		onretrycategories: () => void;
	}

	let { filter, categories, onfilter, onretrycategories }: Props = $props();

	const searchText = $derived(filter.kind === 'search' ? filter.text : '');
	const selectedCategory = $derived(filter.kind === 'category' ? filter.slug : '');

	function submitSearch(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
		event.preventDefault();
		const field = new FormData(event.currentTarget).get('busca');
		const text = typeof field === 'string' ? field.trim() : '';
		onfilter(text ? { kind: 'search', text } : { kind: 'all' });
	}

	function changeCategory(event: Event & { currentTarget: HTMLSelectElement }) {
		const slug = event.currentTarget.value;
		onfilter(slug ? { kind: 'category', slug } : { kind: 'all' });
	}
</script>

<div class="filters">
	<form role="search" onsubmit={submitSearch}>
		<label for="busca">Buscar produtos</label>
		<div class="row">
			<input id="busca" name="busca" type="search" value={searchText} autocomplete="off" />
			<button type="submit" class="button">Buscar</button>
		</div>
	</form>

	<div class="category">
		<label for="categoria">Categoria</label>
		{#if categories.status === 'error'}
			<p class="category-error">
				Não foi possível carregar as categorias.
				<button type="button" class="button secondary" onclick={onretrycategories}>
					Tentar novamente
				</button>
			</p>
		{:else}
			<select
				id="categoria"
				value={selectedCategory}
				disabled={categories.status === 'loading'}
				onchange={changeCategory}
			>
				<option value="">
					{categories.status === 'loading' ? 'Carregando categorias…' : 'Todas as categorias'}
				</option>
				{#if categories.status === 'success'}
					{#each categories.data as slug (slug)}
						<option value={slug}>{categoryLabel(slug)}</option>
					{/each}
				{/if}
			</select>
		{/if}
	</div>
</div>

<style>
	.filters {
		display: grid;
		gap: var(--space-3);
		margin-bottom: var(--space-4);
	}

	label {
		display: block;
		margin-bottom: var(--space-1);
		font-weight: 600;
	}

	.row {
		display: flex;
		gap: var(--space-2);
	}

	input,
	select {
		width: 100%;
		min-height: 2.75rem;
		padding: var(--space-2);
		border: 1px solid var(--color-muted);
		border-radius: var(--radius);
		background: var(--color-surface);
		color: var(--color-text);
	}

	input {
		flex: 1;
		min-width: 0;
	}

	.category-error {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
	}

	@media (min-width: 48rem) {
		.filters {
			grid-template-columns: 2fr 1fr;
			align-items: end;
		}
	}
</style>
