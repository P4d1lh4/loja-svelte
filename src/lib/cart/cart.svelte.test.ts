import { describe, expect, it } from 'vitest';
import { toCents } from '#lib/format/money.ts';
import { CART_STORAGE_KEY, createCartStore } from './cart.svelte.ts';

const product = {
	id: 7,
	title: 'Abajur',
	price: toCents(19.5),
	thumbnail: 'https://cdn.dummyjson.com/7.webp',
	stock: 4
};

function memoryStorage(initial?: string): Storage {
	const storage = window.localStorage;
	storage.clear();
	if (initial !== undefined) storage.setItem(CART_STORAGE_KEY, initial);
	return storage;
}

describe('createCartStore', () => {
	it('persiste e recupera o carrinho entre instâncias', () => {
		const storage = memoryStorage();
		const first = createCartStore(storage);
		first.add(product, 2);
		const second = createCartStore(storage);
		expect(second.lines).toEqual([{ product, quantity: 2 }]);
		expect(second.count).toBe(2);
		expect(second.subtotal).toBe(3900);
	});

	it.each([
		['JSON malformado', '{"product":'],
		['formato inesperado', '[{"id": 7, "qty": "muitos"}]'],
		['objeto no lugar de lista', '{}']
	])('começa vazio com %s salvo', (_, stored) => {
		const store = createCartStore(memoryStorage(stored));
		expect(store.lines).toEqual([]);
		expect(store.count).toBe(0);
	});

	it('adota o carrinho gravado por outra aba', () => {
		const storage = memoryStorage();
		const thisTab = createCartStore(storage);
		const otherTab = createCartStore(storage);
		otherTab.add(product, 2);
		window.dispatchEvent(new StorageEvent('storage', { key: CART_STORAGE_KEY }));
		expect(thisTab.count).toBe(2);
		thisTab.add({ ...product, id: 8 }, 1);
		expect(createCartStore(storage).count).toBe(3);
	});

	it('funciona sem storage disponível', () => {
		const store = createCartStore(undefined);
		store.add(product, 1);
		store.setQuantity(product.id, 3);
		expect(store.count).toBe(3);
		store.clear();
		expect(store.lines).toEqual([]);
	});
});
