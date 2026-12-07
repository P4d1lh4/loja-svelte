import { describe, expect, it } from 'vitest';
import { isValidCpf } from './cpf';

describe('isValidCpf', () => {
	it.each(['529.982.247-25', '52998224725', '111.444.777-35', ' 390.533.447-05 '])(
		'aceita %s',
		(cpf) => {
			expect(isValidCpf(cpf)).toBe(true);
		}
	);

	it.each([
		['primeiro dígito errado', '529.982.247-35'],
		['segundo dígito errado', '529.982.247-24'],
		['dígitos repetidos', '111.111.111-11'],
		['curto demais', '529.982.247-2'],
		['longo demais', '529.982.247-251'],
		['letras', '529.982.24a-25'],
		['pontuação fora do lugar', '5299.82.247-25'],
		['vazio', '']
	])('rejeita %s', (_, cpf) => {
		expect(isValidCpf(cpf)).toBe(false);
	});
});
