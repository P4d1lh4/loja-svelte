import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { addMascaraToCart, expect, fillCustomer, test } from './support.ts';

const heading = (page: Page) => page.getByRole('heading', { level: 1 });

const screens: Record<string, (page: Page) => Promise<void>> = {
	catálogo: async (page) => {
		await page.goto('/');
		await expect(page.getByRole('link', { name: 'Essence Mascara Lash Princess' })).toBeVisible();
	},
	produto: async (page) => {
		await page.goto('/produto/1');
		await expect(heading(page)).toHaveText('Essence Mascara Lash Princess');
	},
	carrinho: async (page) => {
		await addMascaraToCart(page);
		await page.goto('/carrinho');
		await expect(page.getByTestId('subtotal')).toBeVisible();
	},
	'checkout com erros': async (page) => {
		await addMascaraToCart(page);
		await page.goto('/checkout');
		await page.getByRole('button', { name: 'Confirmar pedido' }).click();
		await expect(page.getByLabel('Nome completo')).toBeFocused();
	},
	confirmação: async (page) => {
		await addMascaraToCart(page);
		await page.goto('/checkout');
		await fillCustomer(page);
		await page.getByLabel('CEP').fill('01001000');
		await expect(page.getByLabel('Rua')).toHaveValue('Praça da Sé');
		await page.getByLabel('Número').fill('1');
		await page.getByRole('button', { name: 'Confirmar pedido' }).click();
		await expect(heading(page)).toHaveText('Pedido confirmado');
	}
};

for (const [name, open] of Object.entries(screens)) {
	test(`${name}: sem violações do axe e sem rolagem horizontal`, async ({ page }) => {
		await open(page);

		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations.map((v) => ({ rule: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual(
			[]
		);

		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow, 'a página não deve rolar na horizontal').toBe(0);
	});
}
