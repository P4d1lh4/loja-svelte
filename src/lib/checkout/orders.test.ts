// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { addItem, emptyCart } from '#lib/cart/cart.ts';
import { toCents } from '#lib/format/money.ts';
import { createOrder, loadOrder, maskCpf, saveOrder } from './orders.ts';
import type { CheckoutData } from './schema.ts';

const customer: CheckoutData = {
	name: 'Ana Souza',
	email: 'ana@exemplo.com',
	cpf: '529.982.247-25',
	cep: '01001-000',
	street: 'Praça da Sé',
	number: '100',
	complement: 'apto 3',
	neighborhood: 'Sé',
	city: 'São Paulo',
	state: 'SP'
};

const lines = addItem(
	emptyCart,
	{ id: 1, title: 'Abajur', price: toCents(19.9), thumbnail: 'https://x/1.webp', stock: 9 },
	2
);
const now = new Date('2026-12-07T12:00:00Z');

describe('pedidos', () => {
	beforeEach(() => localStorage.clear());

	it('cria o pedido com subtotal e salva para a página de confirmação', () => {
		const order = createOrder(customer, lines, 'ABC123', now);
		expect(order.subtotal).toBe(3980);
		expect(saveOrder(order)).toBe(true);
		expect(loadOrder('ABC123')).toEqual(order);
		expect(loadOrder('OUTRO')).toBeUndefined();
	});

	it('não guarda o CPF completo no navegador', () => {
		saveOrder(createOrder(customer, lines, 'ABC123', now));
		const stored = Object.values({ ...localStorage }).join();
		expect(stored).not.toContain('529.982.247-25');
		expect(loadOrder('ABC123')?.customer.maskedCpf).toBe('***.982.247-**');
	});

	it('um pedido corrompido não apaga os outros', () => {
		saveOrder(createOrder(customer, lines, 'BOM', now));
		localStorage.setItem('loja-svelte:pedido:RUIM', '{"id": 1}');
		saveOrder(createOrder(customer, lines, 'NOVO', now));
		expect(loadOrder('RUIM')).toBeUndefined();
		expect(loadOrder('BOM')?.id).toBe('BOM');
		expect(loadOrder('NOVO')?.id).toBe('NOVO');
	});

	it('não confunde propriedades do objeto com pedidos', () => {
		expect(loadOrder('constructor')).toBeUndefined();
		expect(loadOrder('__proto__')).toBeUndefined();
	});

	it('mascara o CPF', () => {
		expect(maskCpf('52998224725')).toBe('***.982.247-**');
	});
});
