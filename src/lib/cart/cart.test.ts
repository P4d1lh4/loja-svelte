import { describe, expect, it } from 'vitest';
import { toCents } from '#lib/format/money.ts';
import {
	addItem,
	count,
	emptyCart,
	quantityOf,
	removeItem,
	setQuantity,
	subtotal,
	type CartProduct
} from './cart';

const mascara: CartProduct = {
	id: 1,
	title: 'Máscara de cílios',
	price: toCents(9.99),
	thumbnail: 'https://cdn.dummyjson.com/1.webp',
	stock: 5
};
const perfume: CartProduct = {
	id: 2,
	title: 'Perfume',
	price: toCents(0.1),
	thumbnail: 'https://cdn.dummyjson.com/2.webp',
	stock: 3
};

describe('carrinho', () => {
	it('adiciona um produto novo no fim', () => {
		const cart = addItem(addItem(emptyCart, mascara), perfume, 2);
		expect(cart.map((l) => [l.product.id, l.quantity])).toEqual([
			[1, 1],
			[2, 2]
		]);
	});

	it('soma quantidade quando o produto já está no carrinho', () => {
		const cart = addItem(addItem(emptyCart, mascara, 2), mascara, 2);
		expect(cart).toHaveLength(1);
		expect(quantityOf(cart, 1)).toBe(4);
	});

	it('nunca passa do estoque', () => {
		const cart = addItem(addItem(emptyCart, mascara, 4), mascara, 10);
		expect(quantityOf(cart, 1)).toBe(5);
		expect(quantityOf(setQuantity(cart, 1, 99), 1)).toBe(5);
	});

	it('não adiciona produto sem estoque', () => {
		expect(addItem(emptyCart, { ...perfume, stock: 0 })).toEqual([]);
	});

	it('remove a linha quando a quantidade vai a zero', () => {
		const cart = addItem(addItem(emptyCart, mascara), perfume);
		expect(setQuantity(cart, 1, 0).map((l) => l.product.id)).toEqual([2]);
		expect(removeItem(cart, 2).map((l) => l.product.id)).toEqual([1]);
	});

	it('ignora mudança de quantidade de produto ausente', () => {
		const cart = addItem(emptyCart, mascara);
		expect(setQuantity(cart, 99, 3)).toBe(cart);
	});

	it('calcula subtotal em centavos sem erro de ponto flutuante', () => {
		const cart = addItem(addItem(emptyCart, mascara, 3), perfume, 3);
		expect(subtotal(cart)).toBe(2997 + 30);
		expect(count(cart)).toBe(6);
		expect(subtotal(emptyCart)).toBe(0);
	});

	it('não altera o carrinho original', () => {
		const original = Object.freeze(addItem(emptyCart, mascara).map((l) => Object.freeze(l)));
		const snapshot = structuredClone(original);
		addItem(original, mascara, 2);
		addItem(original, perfume);
		setQuantity(original, 1, 3);
		removeItem(original, 1);
		expect(original).toEqual(snapshot);
	});
});
