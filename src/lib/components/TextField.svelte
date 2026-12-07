<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props {
		id: string;
		label: string;
		value: string;
		error?: string;
		hint?: string;
		/** Extra element ids that describe the field, e.g. a status message. */
		describedby?: string;
		optional?: boolean;
		type?: 'text' | 'email';
		autocomplete?: HTMLInputAttributes['autocomplete'];
		inputmode?: HTMLInputAttributes['inputmode'];
		maxlength?: number;
		placeholder?: string;
		onblur?: () => void;
		oninput?: () => void;
	}

	let {
		id,
		label,
		value = $bindable(),
		error,
		hint,
		describedby,
		optional = false,
		type = 'text',
		autocomplete,
		inputmode,
		maxlength,
		placeholder,
		onblur,
		oninput
	}: Props = $props();

	const hintId = $derived(`${id}-dica`);
	const errorId = $derived(`${id}-erro`);
	const describedBy = $derived(
		[hint && hintId, error && errorId, describedby].filter(Boolean).join(' ') || undefined
	);
</script>

<div class="field">
	<label for={id}>
		{label}
		{#if optional}<span class="optional">(opcional)</span>{/if}
	</label>
	{#if hint}<p class="hint" id={hintId}>{hint}</p>{/if}
	<input
		{id}
		name={id}
		{type}
		{autocomplete}
		{inputmode}
		{maxlength}
		{placeholder}
		bind:value
		aria-required={optional ? undefined : 'true'}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={describedBy}
		{onblur}
		{oninput}
	/>
	{#if error}<p class="error" id={errorId}>{error}</p>{/if}
</div>

<style>
	.field {
		display: grid;
		gap: var(--space-1);
	}

	label {
		font-weight: 600;
	}

	.optional,
	.hint {
		color: var(--color-muted);
		font-size: 0.875rem;
		font-weight: 400;
	}

	.hint,
	.error {
		margin: 0;
	}

	input {
		width: 100%;
		min-height: 2.75rem;
		padding: var(--space-2);
		border: 1px solid var(--color-muted);
		border-radius: var(--radius);
		background: var(--color-surface);
		color: var(--color-text);
	}

	input[aria-invalid='true'] {
		border: 2px solid var(--color-danger);
	}

	.error {
		color: var(--color-danger);
		font-size: 0.875rem;
		font-weight: 600;
	}
</style>
