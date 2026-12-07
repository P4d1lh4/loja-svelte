import { z } from 'zod';
import type { Cart } from '#lib/cart/cart.ts';
import { subtotal } from '#lib/cart/cart.ts';
import { cartSchema } from '#lib/cart/schema.ts';
import type { Cents } from '#lib/format/money.ts';
import { checkoutSchema, type CheckoutData } from './schema.ts';

const ORDER_KEY_PREFIX = 'loja-svelte:pedido:';

/** Checkout data as stored: the full CPF never leaves the form. */
export type OrderCustomer = Omit<CheckoutData, 'cpf'> & { maskedCpf: string };

export interface Order {
	readonly id: string;
	readonly createdAt: string;
	readonly customer: OrderCustomer;
	readonly lines: Cart;
	readonly subtotal: Cents;
}

const orderSchema = z.object({
	id: z.string(),
	createdAt: z.string(),
	customer: checkoutSchema.omit({ cpf: true }).extend({ maskedCpf: z.string() }),
	lines: cartSchema,
	subtotal: z
		.number()
		.int()
		.nonnegative()
		.transform((n) => n as Cents)
});

export function maskCpf(cpf: string): string {
	const digits = cpf.replace(/\D/g, '');
	return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
}

export function createOrder(customer: CheckoutData, lines: Cart, id: string, now: Date): Order {
	const { cpf, ...rest } = customer;
	return {
		id,
		createdAt: now.toISOString(),
		customer: { ...rest, maskedCpf: maskCpf(cpf) },
		lines,
		subtotal: subtotal(lines)
	};
}

export function newOrderId(): string {
	return crypto.randomUUID().slice(0, 8).toUpperCase();
}

// One key per order: a corrupted record cannot take the others down with it.
function storageKey(id: string): string {
	return `${ORDER_KEY_PREFIX}${id}`;
}

/** Returns false when the browser refuses to store the order. */
export function saveOrder(order: Order, storage: Storage = localStorage): boolean {
	try {
		storage.setItem(storageKey(order.id), JSON.stringify(order));
		return true;
	} catch {
		return false;
	}
}

export function loadOrder(id: string, storage: Storage = localStorage): Order | undefined {
	try {
		const raw = storage.getItem(storageKey(id));
		if (raw === null) return undefined;
		const parsed = orderSchema.safeParse(JSON.parse(raw));
		return parsed.success && parsed.data.id === id ? parsed.data : undefined;
	} catch {
		return undefined;
	}
}
