/** Search and category filter are exclusive because DummyJSON cannot combine them. */
export type CatalogFilter =
	{ kind: 'all' } | { kind: 'category'; slug: string } | { kind: 'search'; text: string };

export interface CatalogQuery {
	readonly filter: CatalogFilter;
	/** 1-based. */
	readonly page: number;
}

export const PAGE_SIZE = 12;

export function parseCatalogQuery(params: Pick<URLSearchParams, 'get'>): CatalogQuery {
	const pageParam = Number(params.get('pagina'));
	const page = Number.isInteger(pageParam) && pageParam > 1 ? pageParam : 1;
	const text = params.get('busca')?.trim();
	if (text) return { filter: { kind: 'search', text }, page };
	const slug = params.get('categoria')?.trim();
	if (slug) return { filter: { kind: 'category', slug }, page };
	return { filter: { kind: 'all' }, page };
}

export function catalogSearchParams({ filter, page }: CatalogQuery): URLSearchParams {
	const params = new URLSearchParams();
	if (filter.kind === 'search') params.set('busca', filter.text);
	if (filter.kind === 'category') params.set('categoria', filter.slug);
	if (page > 1) params.set('pagina', String(page));
	return params;
}

const CATEGORY_LABELS: Readonly<Record<string, string>> = {
	beauty: 'Beleza',
	fragrances: 'Perfumes',
	furniture: 'Móveis',
	groceries: 'Mercado',
	'home-decoration': 'Decoração',
	'kitchen-accessories': 'Cozinha',
	laptops: 'Notebooks',
	'mens-shirts': 'Camisas masculinas',
	'mens-shoes': 'Calçados masculinos',
	'mens-watches': 'Relógios masculinos',
	'mobile-accessories': 'Acessórios para celular',
	motorcycle: 'Motos',
	'skin-care': 'Cuidados com a pele',
	smartphones: 'Smartphones',
	'sports-accessories': 'Esportes',
	sunglasses: 'Óculos de sol',
	tablets: 'Tablets',
	tops: 'Blusas',
	vehicle: 'Veículos',
	'womens-bags': 'Bolsas',
	'womens-dresses': 'Vestidos',
	'womens-jewellery': 'Joias',
	'womens-shoes': 'Calçados femininos',
	'womens-watches': 'Relógios femininos'
};

export function categoryLabel(slug: string): string {
	return CATEGORY_LABELS[slug] ?? slug.replaceAll('-', ' ');
}
