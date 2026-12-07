import { test as base, expect, type Page } from '@playwright/test';
import path from 'node:path';

export { expect };

const fixture = (name: string) => path.join(import.meta.dirname, 'fixtures', name);

// 1x1 transparent PNG, so product images load without touching the network.
const PIXEL = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
	'base64'
);

function dummyJsonFixture(url: URL): string | undefined {
	const { pathname, searchParams } = url;
	if (pathname === '/products')
		return searchParams.get('skip') === '12' ? 'products-page-2.json' : 'products.json';
	if (pathname === '/products/search')
		return searchParams.get('q') === 'mascara' ? 'search-mascara.json' : 'search-empty.json';
	if (pathname === '/products/category-list') return 'categories.json';
	if (pathname === '/products/category/fragrances') return 'category-fragrances.json';
	if (pathname.startsWith('/products/category/')) return 'search-empty.json';
	if (pathname === '/products/1') return 'product-1.json';
	return undefined;
}

/** Serves DummyJSON, its CDN and ViaCEP from fixtures and blocks every other external host. */
export async function mockApis(page: Page): Promise<void> {
	await page.route(
		(url) => url.hostname !== 'localhost',
		(route) => route.abort('internetdisconnected')
	);
	await page.route('https://cdn.dummyjson.com/**', (route) =>
		route.fulfill({ contentType: 'image/png', body: PIXEL })
	);
	await page.route('https://dummyjson.com/**', (route) => {
		const name = dummyJsonFixture(new URL(route.request().url()));
		return name
			? route.fulfill({ path: fixture(name) })
			: route.fulfill({ status: 404, json: { message: 'Product not found' } });
	});
	await page.route('https://viacep.com.br/ws/*/json/', (route) => {
		const found = route.request().url().includes('/01001000/');
		return route.fulfill({
			path: fixture(found ? 'viacep-01001000.json' : 'viacep-not-found.json')
		});
	});
}

export const test = base.extend({
	page: async ({ page }, use) => {
		await mockApis(page);
		await use(page);
	}
});

/** Puts one unit of the mocked product 1 in the cart through the UI. */
export async function addMascaraToCart(page: Page, quantity = 1): Promise<void> {
	await page.goto('/produto/1');
	const field = page.getByLabel('Quantidade', { exact: true });
	await field.fill(String(quantity));
	await field.blur();
	await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click();
	await expect(page.getByRole('link', { name: /^Carrinho, / })).toHaveAccessibleName(
		quantity === 1 ? 'Carrinho, 1 item' : `Carrinho, ${quantity} itens`
	);
}

export async function fillCustomer(page: Page): Promise<void> {
	await page.getByLabel('Nome completo').fill('Ana Souza');
	await page.getByLabel('E-mail').fill('ana@exemplo.com');
	await page.getByLabel('CPF').fill('529.982.247-25');
}
