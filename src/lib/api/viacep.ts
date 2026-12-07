import { z } from 'zod';
import { failure, success, type Settled } from '#lib/remote.ts';
import { getJson, type RequestOptions } from './http.ts';

export interface Address {
	street: string;
	neighborhood: string;
	city: string;
	state: string;
}

// ViaCEP answers 200 with {"erro": true} for a well-formed CEP that does not exist.
const viaCepSchema = z.union([
	z.object({ erro: z.union([z.literal(true), z.literal('true')]) }),
	z.object({
		logradouro: z.string(),
		bairro: z.string(),
		localidade: z.string(),
		uf: z.string().length(2)
	})
]);

export function normalizeCep(input: string): string {
	return input.replace(/\D/g, '');
}

export function isCompleteCep(input: string): boolean {
	return /^\d{8}$/.test(normalizeCep(input));
}

export async function lookupCep(cep: string, options?: RequestOptions): Promise<Settled<Address>> {
	const result = await getJson(
		`https://viacep.com.br/ws/${normalizeCep(cep)}/json/`,
		viaCepSchema,
		options
	);
	if (result.status === 'error') return result;
	const body = result.data;
	if ('erro' in body) return failure({ kind: 'not-found' });
	return success({
		street: body.logradouro,
		neighborhood: body.bairro,
		city: body.localidade,
		state: body.uf
	});
}
