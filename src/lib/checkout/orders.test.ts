// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { addItem, emptyCart } from '#lib/cart/cart.ts';
import { toCents } from '#lib/format/money.ts';
import { ORDERS_STORAGE_KEY, createOrder, loadOrder, maskCpf, saveOrder } from './orders.ts';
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

describe('pedidos', () => {
	beforeEach(() => localStorage.clear());

	it('cria o pedido com subtotal e salva para a página de confirmação', () => {
		const order = createOrder(customer, lines, 'ABC123', new Date('2026-12-07T12:00:00Z'));
		expect(order.subtotal).toBe(3980);
		expect(saveOrder(order)).toBe(true);
		expect(loadOrder('ABC123')).toEqual(order);
		expect(loadOrder('OUTRO')).toBeUndefined();
	});

	it('ignora pedidos salvos corrompidos', () => {
		localStorage.setItem(ORDERS_STORAGE_KEY, '{"ABC123": {"id": 1}}');
		expect(loadOrder('ABC123')).toBeUndefined();
	});

	it('mascara o CPF na confirmação', () => {
		expect(maskCpf('529.982.247-25')).toBe('***.982.247-**');
	});
});
