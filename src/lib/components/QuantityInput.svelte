<script lang="ts">
	interface Props {
		id: string;
		label: string;
		value: number;
		max: number;
		min?: number;
		/** Keeps the label for assistive tech only, for tight layouts like cart rows. */
		hideLabel?: boolean;
		onchange: (quantity: number) => void;
	}

	let { id, label, value, max, min = 1, hideLabel = false, onchange }: Props = $props();

	function clamp(n: number): number {
		return Math.min(max, Math.max(min, Math.trunc(n)));
	}

	function commitTyped(event: Event & { currentTarget: HTMLInputElement }) {
		const typed = Number(event.currentTarget.value);
		const next = Number.isFinite(typed) && event.currentTarget.value !== '' ? clamp(typed) : value;
		// The parent may keep the same value, so the field must be corrected by hand.
		event.currentTarget.value = String(next);
		if (next !== value) onchange(next);
	}
</script>

<div class="quantity">
	<label for={id} class:visually-hidden={hideLabel}>{label}</label>
	<div class="controls">
		<button
			type="button"
			aria-label="Diminuir quantidade"
			aria-controls={id}
			disabled={value <= min}
			onclick={() => onchange(clamp(value - 1))}
		>
			−
		</button>
		<input {id} type="number" inputmode="numeric" {min} {max} {value} onchange={commitTyped} />
		<button
			type="button"
			aria-label="Aumentar quantidade"
			aria-controls={id}
			disabled={value >= max}
			onclick={() => onchange(clamp(value + 1))}
		>
			+
		</button>
	</div>
</div>

<style>
	label {
		display: block;
		margin-bottom: var(--space-1);
		font-size: 0.875rem;
		font-weight: 600;
	}

	.controls {
		display: inline-flex;
		border: 1px solid var(--color-muted);
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	button {
		width: 2.75rem;
		min-height: 2.75rem;
		border: 0;
		background: transparent;
		color: var(--color-text);
		font-size: 1.25rem;
		cursor: pointer;
	}

	button:disabled {
		color: var(--color-muted);
		opacity: 0.5;
		cursor: not-allowed;
	}

	input {
		width: 3.5rem;
		border: 0;
		border-inline: 1px solid var(--color-border);
		background: transparent;
		color: var(--color-text);
		text-align: center;
	}
</style>
