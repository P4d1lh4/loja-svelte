import type { z } from 'zod';
import { failure, success, type Settled } from '#lib/remote.ts';

export type Fetch = typeof fetch;

export interface RequestOptions {
	fetch?: Fetch;
	signal?: AbortSignal;
}

/** Fetches JSON and parses it with `schema`. Never throws: every failure becomes an AppError. */
export async function getJson<T>(
	url: string,
	schema: z.ZodType<T>,
	{ fetch: fetchFn = fetch, signal }: RequestOptions = {}
): Promise<Settled<T>> {
	let response: Response;
	try {
		response = await fetchFn(url, { signal, headers: { accept: 'application/json' } });
	} catch {
		return failure({ kind: 'network' });
	}
	if (response.status === 404) return failure({ kind: 'not-found' });
	if (!response.ok) return failure({ kind: 'http', status: response.status });

	let body: unknown;
	try {
		body = await response.json();
	} catch {
		return failure({ kind: 'invalid-payload' });
	}
	const parsed = schema.safeParse(body);
	return parsed.success ? success(parsed.data) : failure({ kind: 'invalid-payload' });
}
