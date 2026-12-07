import { z } from 'zod';
import type { Cart } from '#lib/cart/cart.ts';
import { subtotal } from '#lib/cart/cart.ts';
import { cartSchema } from '#lib/cart/schema.ts';
import type { Cents } from '#lib/format/money.ts';
import { checkoutSchema, type CheckoutData } from './schema.ts';

export const ORDERS_STORAGE_KEY = 'loja-svelte:pedidos';

export interface Order {
	readonly id: string;
	readonly createdAt: string;
	readonly customer: CheckoutData;
	readonly lines: Cart;
	readonly subtotal: Cents;
}

const cents = z
	.number()
	.int()
	.nonnegative()
	.transform((n) => n as Cents);

const orderSchema = z.object({
	id: z.string(),
	createdAt: z.string(),
	customer: checkoutSchema,
	lines: cartSchema,
	subtotal: cents
});

const ordersSchema = z.record(z.string(), orderSchema);

export function createOrder(customer: CheckoutData, lines: Cart, id: string, now: Date): Order {
	return { id, createdAt: now.toISOString(), customer, lines, subtotal: subtotal(lines) };
}

export function newOrderId(): string {
	return crypto.randomUUID().slice(0, 8).toUpperCase();
}

function readOrders(storage: Storage): Record<string, Order> {
	try {
		const parsed = ordersSchema.safeParse(JSON.parse(storage.getItem(ORDERS_STORAGE_KEY) ?? '{}'));
		return parsed.success ? parsed.data : {};
	} catch {
		return {};
	}
}

/** Returns false when the browser refuses to store the order. */
export function saveOrder(order: Order, storage: Storage = localStorage): boolean {
	try {
		const orders = { ...readOrders(storage), [order.id]: order };
		storage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
		return true;
	} catch {
		return false;
	}
}

export function loadOrder(id: string, storage: Storage = localStorage): Order | undefined {
	return readOrders(storage)[id];
}

export function maskCpf(cpf: string): string {
	const digits = cpf.replace(/\D/g, '');
	return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
}
