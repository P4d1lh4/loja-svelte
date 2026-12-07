import { describe, expect, it, vi } from 'vitest';
import type { Fetch } from './http.ts';
import { fetchProduct, fetchProductPage, productPageUrl } from './products.ts';

function respond(body: unknown, status = 200): Fetch {
	return vi.fn(() => Promise.resolve(Response.json(body, { status })));
}

const rawProduct = {
	id: 1,
	title: 'Essence Mascara',
	price: 9.99,
	thumbnail: 'https://cdn.dummyjson.com/p/1/thumbnail.webp',
	category: 'beauty',
	rating: 4.94,
	stock: 5,
	description: 'Máscara de cílios.',
	images: ['https://cdn.dummyjson.com/p/1/1.webp'],
	extra: 'ignorado'
};

describe('productPageUrl', () => {
	it('monta a URL de listagem com paginação e campos', () => {
		const url = new URL(productPageUrl({ filter: { kind: 'all' }, page: 3 }));
		expect(url.pathname).toBe('/products');
		expect(url.searchParams.get('limit')).toBe('12');
		expect(url.searchParams.get('skip')).toBe('24');
		expect(url.searchParams.get('select')).toBe('id,title,price,thumbnail,category,rating,stock');
	});

	it('usa o endpoint de busca e o de categoria', () => {
		const search = new URL(productPageUrl({ filter: { kind: 'search', text: 'café' }, page: 1 }));
		expect(search.pathname).toBe('/products/search');
		expect(search.searchParams.get('q')).toBe('café');
		const category = new URL(
			productPageUrl({ filter: { kind: 'category', slug: 'home-decoration' }, page: 1 })
		);
		expect(category.pathname).toBe('/products/category/home-decoration');
	});
});

describe('fetchProduct', () => {
	it('converte o preço para centavos e descarta campos desconhecidos', async () => {
		const result = await fetchProduct(1, { fetch: respond(rawProduct) });
		expect(result).toEqual({
			status: 'success',
			data: expect.objectContaining({ id: 1, price: 999 }) as unknown
		});
		expect(result.status === 'success' && 'extra' in result.data).toBe(false);
	});

	it('mapeia 404 para not-found', async () => {
		const result = await fetchProduct(999, { fetch: respond({ message: 'not found' }, 404) });
		expect(result).toEqual({ status: 'error', error: { kind: 'not-found' } });
	});

	it('mapeia outros status HTTP de erro', async () => {
		const result = await fetchProduct(1, { fetch: respond({}, 503) });
		expect(result).toEqual({ status: 'error', error: { kind: 'http', status: 503 } });
	});

	it('mapeia falha de rede', async () => {
		const offline: Fetch = () => Promise.reject(new TypeError('Failed to fetch'));
		const result = await fetchProduct(1, { fetch: offline });
		expect(result).toEqual({ status: 'error', error: { kind: 'network' } });
	});

	it('rejeita payload fora do formato esperado', async () => {
		const result = await fetchProduct(1, { fetch: respond({ ...rawProduct, price: 'grátis' }) });
		expect(result).toEqual({ status: 'error', error: { kind: 'invalid-payload' } });
	});

	it('rejeita corpo que não é JSON', async () => {
		const html: Fetch = () => Promise.resolve(new Response('<html>', { status: 200 }));
		const result = await fetchProduct(1, { fetch: html });
		expect(result).toEqual({ status: 'error', error: { kind: 'invalid-payload' } });
	});
});

describe('fetchProductPage', () => {
	it('devolve a página com produtos tipados', async () => {
		const result = await fetchProductPage(
			{ filter: { kind: 'all' }, page: 1 },
			{ fetch: respond({ products: [rawProduct], total: 194, skip: 0, limit: 12 }) }
		);
		expect(result.status === 'success' && result.data.products.map((p) => p.price)).toEqual([999]);
	});
});
