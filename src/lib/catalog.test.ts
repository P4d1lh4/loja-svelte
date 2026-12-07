import { describe, expect, it } from 'vitest';
import { catalogSearchParams, categoryLabel, parseCatalogQuery } from './catalog.ts';

describe('parseCatalogQuery', () => {
	it('lê busca, categoria e página da URL', () => {
		expect(parseCatalogQuery(new URLSearchParams('busca=%20phone%20&pagina=2'))).toEqual({
			filter: { kind: 'search', text: 'phone' },
			page: 2
		});
		expect(parseCatalogQuery(new URLSearchParams('categoria=beauty'))).toEqual({
			filter: { kind: 'category', slug: 'beauty' },
			page: 1
		});
	});

	it('cai no padrão com parâmetros inválidos', () => {
		expect(parseCatalogQuery(new URLSearchParams('pagina=-3&busca=%20'))).toEqual({
			filter: { kind: 'all' },
			page: 1
		});
		expect(parseCatalogQuery(new URLSearchParams('pagina=abc')).page).toBe(1);
	});

	it('faz ida e volta com catalogSearchParams', () => {
		const query = { filter: { kind: 'category', slug: 'tops' }, page: 4 } as const;
		expect(parseCatalogQuery(catalogSearchParams(query))).toEqual(query);
	});
});

describe('categoryLabel', () => {
	it('traduz categorias conhecidas e humaniza as demais', () => {
		expect(categoryLabel('home-decoration')).toBe('Decoração');
		expect(categoryLabel('pet-supplies')).toBe('pet supplies');
	});
});
