import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ProductPage } from '#lib/api/products.ts';
import { toCents } from '#lib/format/money.ts';
import { loading, type RemoteData } from '#lib/remote.ts';
import ProductGrid from './ProductGrid.svelte';

const page: ProductPage = {
	products: [
		{
			id: 1,
			title: 'Essence Mascara',
			price: toCents(9.99),
			thumbnail: 'https://cdn.dummyjson.com/1.webp',
			category: 'beauty',
			rating: 4.9,
			stock: 5
		}
	],
	total: 1,
	skip: 0,
	limit: 12
};

function renderGrid(products: RemoteData<ProductPage>) {
	const onretry = vi.fn();
	render(ProductGrid, { products, onretry });
	return { onretry };
}

describe('ProductGrid', () => {
	it('mostra o esqueleto enquanto carrega', () => {
		renderGrid(loading);
		expect(screen.getByText('Carregando produtos…')).toBeInTheDocument();
		expect(screen.getAllByTestId('skeleton-card')).toHaveLength(6);
		expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
	});

	it('mostra o erro e permite tentar de novo', async () => {
		const { onretry } = renderGrid({ status: 'error', error: { kind: 'network' } });
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Não foi possível conectar. Verifique sua internet.'
		);
		await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
		expect(onretry).toHaveBeenCalledOnce();
	});

	it('lista os produtos com preço em reais e link para a página', () => {
		renderGrid({ status: 'success', data: page });
		expect(screen.getByText('1 produto')).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Essence Mascara' })).toHaveAttribute(
			'href',
			'/produto/1'
		);
		expect(screen.getByText('R$ 9,99')).toBeInTheDocument();
		expect(screen.queryByText('Carregando produtos…')).not.toBeInTheDocument();
	});

	it('oferece a paginação numa página além da última', async () => {
		const { createRawSnippet } = await import('svelte');
		const footer = createRawSnippet(() => ({ render: () => '<nav>paginação</nav>' }));
		render(ProductGrid, {
			products: { status: 'success', data: { ...page, products: [], total: 26 } },
			onretry: vi.fn(),
			footer
		});
		expect(screen.getByText('Esta página não tem produtos.')).toBeInTheDocument();
		expect(screen.getByRole('navigation')).toHaveTextContent('paginação');
	});

	it('mostra o estado vazio', () => {
		renderGrid({ status: 'success', data: { ...page, products: [], total: 0 } });
		expect(screen.getByText('Nenhum produto encontrado.')).toBeInTheDocument();
	});
});
