import { z } from 'zod';
import type { Cents } from '#lib/format/money.ts';
import * as cartOps from './cart.ts';
import type { Cart, CartProduct } from './cart.ts';

export const CART_STORAGE_KEY = 'loja-svelte:carrinho';

const storedCartSchema = z.array(
	z.object({
		product: z.object({
			id: z.number().int(),
			title: z.string(),
			price: z
				.number()
				.int()
				.nonnegative()
				.transform((n) => n as Cents),
			thumbnail: z.string(),
			stock: z.number().int().nonnegative()
		}),
		quantity: z.number().int().positive()
	})
);

function readCart(storage: Storage | undefined): Cart {
	try {
		const raw = storage?.getItem(CART_STORAGE_KEY);
		if (!raw) return cartOps.emptyCart;
		const parsed = storedCartSchema.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : cartOps.emptyCart;
	} catch {
		// Malformed JSON or blocked storage: start with an empty cart instead of crashing the app.
		return cartOps.emptyCart;
	}
}

function writeCart(storage: Storage | undefined, cart: Cart): void {
	try {
		storage?.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
	} catch {
		// Quota or privacy mode: the cart keeps working in memory for this visit.
	}
}

export function createCartStore(storage: Storage | undefined) {
	let lines = $state<Cart>(readCart(storage));
	const count = $derived(cartOps.count(lines));
	const subtotal = $derived(cartOps.subtotal(lines));

	function commit(next: Cart): void {
		lines = next;
		writeCart(storage, next);
	}

	return {
		get lines(): Cart {
			return lines;
		},
		get count(): number {
			return count;
		},
		get subtotal(): Cents {
			return subtotal;
		},
		quantityOf: (productId: number): number => cartOps.quantityOf(lines, productId),
		add: (product: CartProduct, quantity: number): void =>
			commit(cartOps.addItem(lines, product, quantity)),
		setQuantity: (productId: number, quantity: number): void =>
			commit(cartOps.setQuantity(lines, productId, quantity)),
		remove: (productId: number): void => commit(cartOps.removeItem(lines, productId)),
		clear: (): void => commit(cartOps.emptyCart)
	};
}

export type CartStore = ReturnType<typeof createCartStore>;

export const cart: CartStore = createCartStore(
	typeof localStorage === 'undefined' ? undefined : localStorage
);
