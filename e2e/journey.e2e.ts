import { expect, fillCustomer, test } from './support.ts';

test('compra completa: catálogo, busca, filtro, produto, carrinho, checkout e confirmação', async ({
	page
}) => {
	const heading = page.getByRole('heading', { level: 1 });
	const cartLink = page.getByRole('link', { name: /^Carrinho, / });

	await page.goto('/');
	await expect(heading).toHaveText('Catálogo');
	await expect(page.getByText('26 produtos')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Annibale Colombo Bed' })).toBeVisible();
	await expect(cartLink).toHaveAccessibleName('Carrinho, 0 itens');

	await page.getByLabel('Buscar produtos').fill('mascara');
	await page.getByRole('button', { name: 'Buscar' }).click();
	await expect(page).toHaveURL(/\/\?busca=mascara$/);
	await expect(heading).toHaveText('Resultados para “mascara”');
	await expect(page.getByRole('link', { name: 'Essence Mascara Lash Princess' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Annibale Colombo Bed' })).toBeHidden();

	const category = page.getByLabel('Categoria');
	await category.focus();
	await category.selectOption('fragrances');
	await expect(page).toHaveURL(/\/\?categoria=fragrances$/);
	await expect(heading).toHaveText('Perfumes');
	await expect(page.getByLabel('Buscar produtos')).toHaveValue('');
	await expect(category).toBeFocused();
	await expect(page.getByRole('link', { name: 'Calvin Klein CK One' })).toBeVisible();

	await category.selectOption('');
	await page.getByRole('link', { name: 'Essence Mascara Lash Princess' }).click();
	await expect(page).toHaveURL('/produto/1');
	await expect(heading).toHaveText('Essence Mascara Lash Princess');
	await expect(page.getByText('R$ 9,99')).toBeVisible();

	await page.getByRole('button', { name: 'Aumentar quantidade' }).click();
	await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click();
	await expect(page.getByRole('status')).toHaveText(
		'2 unidades de Essence Mascara Lash Princess no carrinho. Total de itens: 2.'
	);
	await expect(cartLink).toHaveAccessibleName('Carrinho, 2 itens');

	await page.getByRole('link', { name: 'Ver carrinho' }).click();
	await expect(heading).toHaveText('Carrinho');
	await expect(page.getByTestId('subtotal')).toHaveText('R$ 19,98');
	await page.getByRole('button', { name: 'Aumentar quantidade' }).click();
	await expect(page.getByTestId('subtotal')).toHaveText('R$ 29,97');
	await expect(cartLink).toHaveAccessibleName('Carrinho, 3 itens');

	await page.reload();
	await expect(page.getByLabel('Quantidade de Essence Mascara Lash Princess')).toHaveValue('3');

	await page.getByRole('link', { name: 'Finalizar compra' }).click();
	await expect(heading).toHaveText('Finalizar compra');
	await fillCustomer(page);
	await page.getByLabel('CEP').fill('01001-000');
	await expect(page.getByText('Endereço preenchido. Confira e informe o número.')).toBeVisible();
	await expect(page.getByLabel('Rua')).toHaveValue('Praça da Sé');
	await expect(page.getByLabel('Bairro')).toHaveValue('Sé');
	await expect(page.getByLabel('Cidade')).toHaveValue('São Paulo');
	await expect(page.getByLabel('Estado')).toHaveValue('SP');
	await page.getByLabel('Número').fill('100');
	await page.getByRole('button', { name: 'Confirmar pedido' }).click();

	await expect(page).toHaveURL(/\/pedido\/[0-9A-F]{8}$/);
	await expect(heading).toHaveText('Pedido confirmado');
	await expect(page.getByText('Praça da Sé, 100')).toBeVisible();
	await expect(page.getByText('***.982.247-**')).toBeVisible();
	await expect(page.getByText('R$ 29,97')).toBeVisible();
	await expect(cartLink).toHaveAccessibleName('Carrinho, 0 itens');
});

test('paginação avança e volta mantendo a URL como fonte do estado', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByText('Página 1 de 3')).toBeVisible();
	await page.getByRole('link', { name: 'Próxima' }).click();
	await expect(page).toHaveURL(/\/\?pagina=2$/);
	await expect(page.getByText('Página 2 de 3')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Annibale Colombo Bed' })).toBeHidden();
	await page.goBack();
	await expect(page.getByText('Página 1 de 3')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Annibale Colombo Bed' })).toBeVisible();
});

test('busca sem resultados mostra o estado vazio', async ({ page }) => {
	await page.goto('/?busca=xyz');
	await expect(page.getByText('Nenhum produto encontrado.')).toBeVisible();
	await expect(page.getByLabel('Buscar produtos')).toHaveValue('xyz');
});
