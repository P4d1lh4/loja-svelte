import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { lookupCep } from '#lib/api/viacep.ts';
import CheckoutForm from './CheckoutForm.svelte';

type Lookup = typeof lookupCep;

const found: Lookup = () =>
	Promise.resolve({
		status: 'success',
		data: { street: 'Praça da Sé', neighborhood: 'Sé', city: 'São Paulo', state: 'SP' }
	});

function setup(lookup: Lookup = found) {
	const onsubmit = vi.fn();
	render(CheckoutForm, { onsubmit, lookup });
	return { onsubmit, user: userEvent.setup() };
}

describe('CheckoutForm', () => {
	it('bloqueia o envio vazio, mostra erros ligados aos campos e foca o primeiro inválido', async () => {
		const { onsubmit, user } = setup();
		await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));

		expect(onsubmit).not.toHaveBeenCalled();
		const name = screen.getByLabelText('Nome completo');
		expect(name).toHaveFocus();
		expect(name).toHaveAttribute('aria-invalid', 'true');
		expect(name).toHaveAccessibleDescription('Informe seu nome completo.');
		expect(screen.getByLabelText('Estado')).toHaveAccessibleDescription('Selecione o estado.');
	});

	it('mostra o erro de um campo só depois que ele perde o foco', async () => {
		const { user } = setup();
		const cpf = screen.getByLabelText('CPF');
		await user.type(cpf, '123.456.789-00');
		expect(screen.queryByText('CPF inválido. Confira os números.')).not.toBeInTheDocument();
		await user.tab();
		expect(cpf).toHaveAccessibleDescription(
			'Formato 000.000.000-00 ou só os 11 números. CPF inválido. Confira os números.'
		);
		expect(screen.queryByText('Informe seu e-mail.')).not.toBeInTheDocument();
	});

	it('preenche o endereço pelo CEP e envia os dados validados', async () => {
		const lookup = vi.fn(found);
		const { onsubmit, user } = setup(lookup);
		await user.type(screen.getByLabelText('Nome completo'), 'Ana Souza');
		await user.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com');
		await user.type(screen.getByLabelText('CPF'), '52998224725');
		await user.type(screen.getByLabelText('CEP'), '01001-000');

		expect(lookup).toHaveBeenCalledExactlyOnceWith('01001000');
		expect(
			await screen.findByText('Endereço preenchido. Confira e informe o número.')
		).toBeVisible();
		expect(screen.getByLabelText('Rua')).toHaveValue('Praça da Sé');
		expect(screen.getByLabelText('Estado')).toHaveValue('SP');

		await user.type(screen.getByLabelText('Número'), '100');
		await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
		expect(onsubmit).toHaveBeenCalledExactlyOnceWith({
			name: 'Ana Souza',
			email: 'ana@exemplo.com',
			cpf: '52998224725',
			cep: '01001-000',
			street: 'Praça da Sé',
			number: '100',
			complement: '',
			neighborhood: 'Sé',
			city: 'São Paulo',
			state: 'SP'
		});
	});

	it('deixa o endereço editável quando o CEP não existe', async () => {
		const { user } = setup(() =>
			Promise.resolve({ status: 'error', error: { kind: 'not-found' } })
		);
		await user.type(screen.getByLabelText('CEP'), '99999999');
		expect(
			await screen.findByText('CEP não encontrado. Preencha o endereço manualmente.')
		).toBeVisible();
		const street = screen.getByLabelText('Rua');
		expect(street).toBeEnabled();
		await user.type(street, 'Rua Manual');
		expect(street).toHaveValue('Rua Manual');
	});

	it('limpa o endereço preenchido quando o CEP muda', async () => {
		const { user } = setup();
		const cep = screen.getByLabelText('CEP');
		await user.type(cep, '01001000');
		expect(await screen.findByDisplayValue('Praça da Sé')).toBeVisible();
		await user.type(cep, '{Backspace}');
		expect(screen.getByLabelText('Rua')).toHaveValue('');
		expect(screen.getByLabelText('Estado')).toHaveValue('');
	});

	it('mantém o que o usuário digitou enquanto o CEP era consultado e não envia antes da resposta', async () => {
		let answer: (value: Awaited<ReturnType<Lookup>>) => void = () => {};
		const pending: Lookup = () => new Promise((resolve) => (answer = resolve));
		const { onsubmit, user } = setup(pending);
		await user.type(screen.getByLabelText('CEP'), '01001000');
		await user.type(screen.getByLabelText('Rua'), 'Rua Digitada');
		await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
		expect(onsubmit).not.toHaveBeenCalled();
		expect(screen.getByLabelText('CEP')).toHaveFocus();

		answer({
			status: 'success',
			data: { street: 'Praça da Sé', neighborhood: 'Sé', city: 'São Paulo', state: 'SP' }
		});
		expect(await screen.findByDisplayValue('São Paulo')).toBeVisible();
		expect(screen.getByLabelText('Rua')).toHaveValue('Rua Digitada');
	});
});
