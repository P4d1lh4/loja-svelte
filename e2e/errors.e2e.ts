import { addMascaraToCart, expect, fillCustomer, test } from './support.ts';

test('erro na API do catálogo mostra "Tentar novamente" e a nova tentativa funciona', async ({
	page
}) => {
	let calls = 0;
	await page.route(
		(url) => url.hostname === 'dummyjson.com' && url.pathname === '/products',
		(route) =>
			++calls === 1 ? route.fulfill({ status: 500, json: { message: 'boom' } }) : route.fallback()
	);

	await page.goto('/');
	const alert = page.getByRole('alert');
	await expect(alert).toContainText('Não foi possível carregar os produtos');
	await expect(alert).toContainText('O servidor respondeu com erro (500).');

	await alert.getByRole('button', { name: 'Tentar novamente' }).click();
	await expect(page.getByRole('link', { name: 'Essence Mascara Lash Princess' })).toBeVisible();
	await expect(alert).toBeHidden();
	expect(calls).toBe(2);
});

test('falha de rede no produto mostra o erro e permite tentar de novo', async ({ page }) => {
	let calls = 0;
	await page.route('https://dummyjson.com/products/1', (route) =>
		++calls === 1 ? route.abort('internetdisconnected') : route.fallback()
	);

	await page.goto('/produto/1');
	await expect(page.getByRole('alert')).toContainText('Não foi possível conectar.');
	await page.getByRole('button', { name: 'Tentar novamente' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Essence Mascara Lash Princess');
});

test('produto inexistente mostra a página de não encontrado', async ({ page }) => {
	await page.goto('/produto/999');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Produto não encontrado');
	await expect(page).toHaveTitle('Produto não encontrado | Loja Svelte');

	await page.goto('/produto/abc');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Produto não encontrado');
});

test.describe('checkout', () => {
	test.beforeEach(async ({ page }) => {
		await addMascaraToCart(page);
		await page.goto('/checkout');
	});

	test('formulário inválido bloqueia o envio e foca o primeiro campo com erro', async ({
		page
	}) => {
		await page.getByLabel('Nome completo').fill('Ana');
		await page.getByLabel('CPF').fill('111.111.111-11');
		await page.getByRole('button', { name: 'Confirmar pedido' }).click();

		await expect(page).toHaveURL('/checkout');
		const name = page.getByLabel('Nome completo');
		await expect(name).toBeFocused();
		await expect(name).toHaveAccessibleDescription('Informe nome e sobrenome.');
		await expect(page.getByLabel('CPF')).toHaveAccessibleDescription(
			'Formato 000.000.000-00 ou só os 11 números. CPF inválido. Confira os números.'
		);
		await expect(page.getByLabel('E-mail')).toHaveAttribute('aria-invalid', 'true');
	});

	test('CEP não encontrado permite preencher o endereço manualmente', async ({ page }) => {
		await fillCustomer(page);
		await page.getByLabel('CEP').fill('99999-999');
		await expect(
			page.getByText('CEP não encontrado. Preencha o endereço manualmente.')
		).toBeVisible();

		await page.getByLabel('Rua').fill('Rua das Flores');
		await page.getByLabel('Número').fill('42');
		await page.getByLabel('Bairro').fill('Centro');
		await page.getByLabel('Cidade').fill('Recife');
		await page.getByLabel('Estado').selectOption('PE');
		await page.getByRole('button', { name: 'Confirmar pedido' }).click();

		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pedido confirmado');
		await expect(page.getByText('Rua das Flores, 42')).toBeVisible();
	});

	test('falha de rede no ViaCEP avisa e mantém o endereço editável', async ({ page }) => {
		await page.route('https://viacep.com.br/ws/*/json/', (route) =>
			route.abort('internetdisconnected')
		);
		await page.getByLabel('CEP').fill('01001000');
		await expect(
			page.getByText('Não foi possível consultar o CEP. Preencha o endereço manualmente.')
		).toBeVisible();
		await expect(page.getByLabel('Rua')).toBeEditable();
	});
});

test('rota desconhecida mostra a página de erro em português', async ({ page }) => {
	await page.goto('/nao-existe');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
	await page.getByRole('link', { name: 'Ver catálogo' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Catálogo');
});
