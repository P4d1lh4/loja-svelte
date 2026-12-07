import { z } from 'zod';
import type { Cents } from '#lib/format/money.ts';

/** Shape of a cart read back from localStorage, which the user or an old version may have changed. */
export const cartSchema = z.array(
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
