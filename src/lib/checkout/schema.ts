import { z } from 'zod';
import { isValidCpf } from './cpf.ts';

export const UFS = [
	'AC',
	'AL',
	'AP',
	'AM',
	'BA',
	'CE',
	'DF',
	'ES',
	'GO',
	'MA',
	'MT',
	'MS',
	'MG',
	'PA',
	'PB',
	'PR',
	'PE',
	'PI',
	'RJ',
	'RN',
	'RS',
	'RO',
	'RR',
	'SC',
	'SP',
	'SE',
	'TO'
] as const;

function required(message: string) {
	return z.string().trim().min(1, message);
}

export const checkoutSchema = z.object({
	name: required('Informe seu nome completo.').refine(
		(name) => name.split(/\s+/).length >= 2,
		'Informe nome e sobrenome.'
	),
	email: required('Informe seu e-mail.').pipe(
		z.email('Informe um e-mail válido, como nome@exemplo.com.')
	),
	cpf: required('Informe seu CPF.').refine(isValidCpf, 'CPF inválido. Confira os números.'),
	cep: required('Informe seu CEP.').regex(/^\d{5}-?\d{3}$/, 'O CEP deve ter 8 dígitos.'),
	street: required('Informe a rua.'),
	number: required('Informe o número.'),
	complement: z.string().trim(),
	neighborhood: required('Informe o bairro.'),
	city: required('Informe a cidade.'),
	state: z.enum(UFS, 'Selecione o estado.')
});

/** Raw form values: every field is a string while the user types. */
export type CheckoutValues = Record<keyof z.input<typeof checkoutSchema>, string>;
export type CheckoutData = z.output<typeof checkoutSchema>;
export type FieldName = keyof CheckoutValues;
export type FieldErrors = Partial<Record<FieldName, string>>;

export type Validation = { ok: true; data: CheckoutData } | { ok: false; errors: FieldErrors };

export const emptyCheckout: CheckoutValues = {
	name: '',
	email: '',
	cpf: '',
	cep: '',
	street: '',
	number: '',
	complement: '',
	neighborhood: '',
	city: '',
	state: ''
};

export function validateCheckout(values: CheckoutValues): Validation {
	const parsed = checkoutSchema.safeParse(values);
	if (parsed.success) return { ok: true, data: parsed.data };
	const errors: FieldErrors = {};
	for (const issue of parsed.error.issues) {
		const field = issue.path[0] as FieldName;
		// Keep the first message per field: "required" wins over format errors.
		errors[field] ??= issue.message;
	}
	return { ok: false, errors };
}
