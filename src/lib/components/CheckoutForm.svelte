<script lang="ts">
	import { tick } from 'svelte';
	import { isCompleteCep, lookupCep, normalizeCep, type Address } from '#lib/api/viacep.ts';
	import {
		UFS,
		emptyCheckout,
		validateCheckout,
		type CheckoutData,
		type CheckoutValues,
		type FieldName
	} from '#lib/checkout/schema.ts';
	import type { RemoteData } from '#lib/remote.ts';
	import TextField from './TextField.svelte';

	interface Props {
		onsubmit: (data: CheckoutData) => void;
		lookup?: typeof lookupCep;
	}

	let { onsubmit, lookup = lookupCep }: Props = $props();

	let form: HTMLFormElement;
	let values = $state<CheckoutValues>({ ...emptyCheckout });
	let touched = $state<Partial<Record<FieldName, true>>>({});
	let submitAttempted = $state(false);
	let address = $state<{ status: 'idle' } | RemoteData<Address>>({ status: 'idle' });

	const validation = $derived(validateCheckout(values));

	function errorFor(field: FieldName): string | undefined {
		if (validation.ok || !(submitAttempted || touched[field])) return undefined;
		return validation.errors[field];
	}

	function touch(field: FieldName): () => void {
		return () => (touched[field] = true);
	}

	const ADDRESS_FIELDS = ['street', 'neighborhood', 'city', 'state'] as const;
	type AddressValues = Pick<CheckoutValues, (typeof ADDRESS_FIELDS)[number]>;

	/** What the last lookup wrote, so a later CEP change can take back what the user kept. */
	let autofilled: AddressValues | null = null;

	function addressValues(): AddressValues {
		const { street, neighborhood, city, state } = values;
		return { street, neighborhood, city, state };
	}

	function clearStaleAutofill(): void {
		if (!autofilled) return;
		for (const field of ADDRESS_FIELDS) {
			if (values[field] === autofilled[field]) values[field] = '';
		}
		autofilled = null;
	}

	async function onCepInput(): Promise<void> {
		clearStaleAutofill();
		if (!isCompleteCep(values.cep)) {
			address = { status: 'idle' };
			return;
		}
		const requested = normalizeCep(values.cep);
		const before = addressValues();
		address = { status: 'loading' };
		const result = await lookup(requested);
		// Ignore answers for a CEP the user has already changed.
		if (normalizeCep(values.cep) !== requested) return;
		address = result;
		if (result.status !== 'success') return;
		const { street, neighborhood, city, state } = result.data;
		const found: AddressValues = { street, neighborhood, city, state };
		// Fields the user edited while the lookup was pending keep the user's text.
		for (const field of ADDRESS_FIELDS) {
			if (values[field] === before[field]) values[field] = found[field];
		}
		autofilled = addressValues();
	}

	const cepStatus = $derived.by(() => {
		switch (address.status) {
			case 'idle':
				return '';
			case 'loading':
				return 'Buscando endereço…';
			case 'success':
				return 'Endereço preenchido. Confira e informe o número.';
			case 'error':
				return address.error.kind === 'not-found'
					? 'CEP não encontrado. Preencha o endereço manualmente.'
					: 'Não foi possível consultar o CEP. Preencha o endereço manualmente.';
		}
	});

	async function submit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		submitAttempted = true;
		if (address.status === 'loading') {
			// The address on screen may belong to the previous CEP until the lookup answers.
			form.querySelector<HTMLElement>('#cep')?.focus();
			return;
		}
		if (validation.ok) {
			onsubmit(validation.data);
			return;
		}
		await tick();
		form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
	}
</script>

<form bind:this={form} novalidate onsubmit={submit}>
	<fieldset>
		<legend>Seus dados</legend>
		<TextField
			id="nome"
			label="Nome completo"
			autocomplete="name"
			bind:value={values.name}
			error={errorFor('name')}
			onblur={touch('name')}
		/>
		<TextField
			id="email"
			label="E-mail"
			type="email"
			autocomplete="email"
			bind:value={values.email}
			error={errorFor('email')}
			onblur={touch('email')}
		/>
		<TextField
			id="cpf"
			label="CPF"
			hint="Formato 000.000.000-00 ou só os 11 números."
			inputmode="numeric"
			maxlength={14}
			bind:value={values.cpf}
			error={errorFor('cpf')}
			onblur={touch('cpf')}
		/>
	</fieldset>

	<fieldset>
		<legend>Endereço de entrega</legend>
		<TextField
			id="cep"
			label="CEP"
			hint="Ao digitar os 8 números, buscamos o endereço."
			inputmode="numeric"
			autocomplete="postal-code"
			maxlength={9}
			describedby="cep-status"
			bind:value={values.cep}
			error={errorFor('cep')}
			onblur={touch('cep')}
			oninput={onCepInput}
		/>
		<p
			id="cep-status"
			class="cep-status"
			class:warning={address.status === 'error'}
			aria-live="polite"
		>
			{cepStatus}
		</p>
		<TextField
			id="rua"
			label="Rua"
			autocomplete="address-line1"
			bind:value={values.street}
			error={errorFor('street')}
			onblur={touch('street')}
		/>
		<div class="row">
			<TextField
				id="numero"
				label="Número"
				bind:value={values.number}
				error={errorFor('number')}
				onblur={touch('number')}
			/>
			<TextField
				id="complemento"
				label="Complemento"
				autocomplete="address-line2"
				optional
				bind:value={values.complement}
				onblur={touch('complement')}
			/>
		</div>
		<TextField
			id="bairro"
			label="Bairro"
			autocomplete="address-level3"
			bind:value={values.neighborhood}
			error={errorFor('neighborhood')}
			onblur={touch('neighborhood')}
		/>
		<div class="row">
			<TextField
				id="cidade"
				label="Cidade"
				autocomplete="address-level2"
				bind:value={values.city}
				error={errorFor('city')}
				onblur={touch('city')}
			/>
			<div class="field">
				<label for="uf">Estado</label>
				<select
					id="uf"
					name="uf"
					autocomplete="address-level1"
					bind:value={values.state}
					aria-required="true"
					aria-invalid={errorFor('state') ? 'true' : undefined}
					aria-describedby={errorFor('state') ? 'uf-erro' : undefined}
					onblur={touch('state')}
				>
					<option value="">Selecione</option>
					{#each UFS as uf (uf)}
						<option value={uf}>{uf}</option>
					{/each}
				</select>
				{#if errorFor('state')}<p class="error" id="uf-erro">{errorFor('state')}</p>{/if}
			</div>
		</div>
	</fieldset>

	<button type="submit" class="button">Confirmar pedido</button>
</form>

<style>
	form {
		display: grid;
		gap: var(--space-4);
	}

	fieldset {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: var(--space-3);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
		min-width: 0;
	}

	legend {
		padding: 0 var(--space-1);
		font-size: 1.125rem;
		font-weight: 700;
	}

	.row {
		display: grid;
		gap: var(--space-3);
	}

	.field {
		display: grid;
		gap: var(--space-1);
	}

	.field label {
		font-weight: 600;
	}

	select {
		min-height: 2.75rem;
		padding: var(--space-2);
		border: 1px solid var(--color-muted);
		border-radius: var(--radius);
		background: var(--color-surface);
		color: var(--color-text);
	}

	select[aria-invalid='true'] {
		border: 2px solid var(--color-danger);
	}

	.error {
		margin: 0;
		color: var(--color-danger);
		font-size: 0.875rem;
		font-weight: 600;
	}

	.cep-status {
		margin: calc(-1 * var(--space-2)) 0 0;
		min-height: 1.5em;
		color: var(--color-muted);
		font-size: 0.875rem;
	}

	.cep-status.warning {
		color: var(--color-danger);
		font-weight: 600;
	}

	@media (min-width: 40rem) {
		.row {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
