import type { Cents } from '#lib/format/money.ts';

/** Snapshot of the product fields the cart needs, taken when the item is added. */
export interface CartProduct {
	readonly id: number;
	readonly title: string;
	readonly price: Cents;
	readonly thumbnail: string;
	readonly stock: number;
}

export interface CartLine {
	readonly product: CartProduct;
	readonly quantity: number;
}

export type Cart = ReadonlyArray<CartLine>;

export const emptyCart: Cart = [];

function clampToStock(quantity: number, stock: number): number {
	return Math.max(0, Math.min(Math.trunc(quantity), stock));
}

export function quantityOf(cart: Cart, productId: number): number {
	return cart.find((line) => line.product.id === productId)?.quantity ?? 0;
}

export function removeItem(cart: Cart, productId: number): Cart {
	return cart.filter((line) => line.product.id !== productId);
}

/** Sets the line quantity, capped at stock. Zero or less removes the line. */
export function setQuantity(cart: Cart, productId: number, quantity: number): Cart {
	const line = cart.find((l) => l.product.id === productId);
	if (!line) return cart;
	const next = clampToStock(quantity, line.product.stock);
	if (next === 0) return removeItem(cart, productId);
	return cart.map((l) => (l === line ? { ...l, quantity: next } : l));
}

/** Adds to an existing line or appends a new one, never exceeding stock. */
export function addItem(cart: Cart, product: CartProduct, quantity = 1): Cart {
	const current = quantityOf(cart, product.id);
	const next = clampToStock(current + quantity, product.stock);
	if (next === 0) return removeItem(cart, product.id);
	if (current === 0) return [...cart, { product, quantity: next }];
	return cart.map((l) => (l.product.id === product.id ? { product, quantity: next } : l));
}

export function subtotal(cart: Cart): Cents {
	return cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0) as Cents;
}

export function count(cart: Cart): number {
	return cart.reduce((sum, line) => sum + line.quantity, 0);
}
