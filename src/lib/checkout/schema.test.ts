import { describe, expect, it } from 'vitest';
import { emptyCheckout, validateCheckout, type CheckoutValues } from './schema.ts';

const valid: CheckoutValues = {
	name: 'Ana Souza',
	email: 'ana@exemplo.com',
	cpf: '529.982.247-25',
	cep: '01001-000',
	street: 'Praça da Sé',
	number: '100',
	complement: '',
	neighborhood: 'Sé',
	city: 'São Paulo',
	state: 'SP'
};

describe('validateCheckout', () => {
	it('aceita um formulário completo e remove espaços', () => {
		const result = validateCheckout({ ...valid, name: '  Ana Souza ' });
		expect(result.ok && result.data.name).toBe('Ana Souza');
	});

	it('mostra a mensagem de campo obrigatório antes da de formato', () => {
		const result = validateCheckout(emptyCheckout);
		expect(result.ok).toBe(false);
		expect(!result.ok && result.errors).toEqual({
			name: 'Informe seu nome completo.',
			email: 'Informe seu e-mail.',
			cpf: 'Informe seu CPF.',
			cep: 'Informe seu CEP.',
			street: 'Informe a rua.',
			number: 'Informe o número.',
			neighborhood: 'Informe o bairro.',
			city: 'Informe a cidade.',
			state: 'Selecione o estado.'
		});
	});

	it.each([
		['name', 'Ana', 'Informe nome e sobrenome.'],
		['email', 'ana@', 'Informe um e-mail válido, como nome@exemplo.com.'],
		['cpf', '529.982.247-24', 'CPF inválido. Confira os números.'],
		['cep', '0100-1000', 'O CEP deve ter 8 dígitos.'],
		['state', 'XX', 'Selecione o estado.']
	] as const)('rejeita %s = %s', (field, value, message) => {
		const result = validateCheckout({ ...valid, [field]: value });
		expect(!result.ok && result.errors).toEqual({ [field]: message });
	});
});
