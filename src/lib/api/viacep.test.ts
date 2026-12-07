import { describe, expect, it, vi } from 'vitest';
import type { Fetch } from './http.ts';
import { isCompleteCep, lookupCep } from './viacep.ts';

function respond(body: unknown, status = 200) {
	return vi.fn<Fetch>(() => Promise.resolve(Response.json(body, { status })));
}

describe('lookupCep', () => {
	it('mapeia a resposta do ViaCEP para o endereço', async () => {
		const fetch = respond({
			cep: '01001-000',
			logradouro: 'Praça da Sé',
			complemento: 'lado ímpar',
			bairro: 'Sé',
			localidade: 'São Paulo',
			uf: 'SP'
		});
		const result = await lookupCep('01001-000', { fetch });
		expect(fetch).toHaveBeenCalledWith(
			'https://viacep.com.br/ws/01001000/json/',
			expect.anything()
		);
		expect(result).toEqual({
			status: 'success',
			data: { street: 'Praça da Sé', neighborhood: 'Sé', city: 'São Paulo', state: 'SP' }
		});
	});

	it.each([true, 'true'])('trata {"erro": %s} como CEP não encontrado', async (erro) => {
		const result = await lookupCep('99999999', { fetch: respond({ erro }) });
		expect(result).toEqual({ status: 'error', error: { kind: 'not-found' } });
	});

	it('trata falha de rede', async () => {
		const result = await lookupCep('01001000', { fetch: () => Promise.reject(new TypeError()) });
		expect(result).toEqual({ status: 'error', error: { kind: 'network' } });
	});
});

describe('isCompleteCep', () => {
	it('aceita 8 dígitos com ou sem hífen', () => {
		expect(isCompleteCep('01001-000')).toBe(true);
		expect(isCompleteCep('01001000')).toBe(true);
		expect(isCompleteCep('0100100')).toBe(false);
	});
});
