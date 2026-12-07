import { z } from 'zod';
import { PAGE_SIZE, type CatalogQuery } from '#lib/catalog.ts';
import { toCents } from '#lib/format/money.ts';
import type { Settled } from '#lib/remote.ts';
import { getJson, type RequestOptions } from './http.ts';

export const API_URL = 'https://dummyjson.com';

const SUMMARY_FIELDS = 'id,title,price,thumbnail,category,rating,stock';

const productSummarySchema = z.object({
	id: z.number().int(),
	title: z.string(),
	price: z.number().nonnegative().transform(toCents),
	thumbnail: z.url(),
	category: z.string(),
	rating: z.number(),
	stock: z.number().int().nonnegative()
});

const productSchema = productSummarySchema.extend({
	description: z.string(),
	brand: z.string().optional(),
	images: z.array(z.url())
});

const productPageSchema = z.object({
	products: z.array(productSummarySchema),
	total: z.number().int().nonnegative(),
	skip: z.number().int().nonnegative(),
	limit: z.number().int().nonnegative()
});

const categoryListSchema = z.array(z.string());

export type ProductSummary = z.output<typeof productSummarySchema>;
export type Product = z.output<typeof productSchema>;
export type ProductPage = z.output<typeof productPageSchema>;

export function productPageUrl({ filter, page }: CatalogQuery): string {
	const params = new URLSearchParams({
		limit: String(PAGE_SIZE),
		skip: String((page - 1) * PAGE_SIZE),
		select: SUMMARY_FIELDS
	});
	switch (filter.kind) {
		case 'all':
			return `${API_URL}/products?${params}`;
		case 'category':
			return `${API_URL}/products/category/${encodeURIComponent(filter.slug)}?${params}`;
		case 'search':
			params.set('q', filter.text);
			return `${API_URL}/products/search?${params}`;
	}
}

export function fetchProductPage(
	query: CatalogQuery,
	options?: RequestOptions
): Promise<Settled<ProductPage>> {
	return getJson(productPageUrl(query), productPageSchema, options);
}

export function fetchProduct(id: number, options?: RequestOptions): Promise<Settled<Product>> {
	return getJson(`${API_URL}/products/${id}`, productSchema, options);
}

export function fetchCategories(options?: RequestOptions): Promise<Settled<string[]>> {
	return getJson(`${API_URL}/products/category-list`, categoryListSchema, options);
}
