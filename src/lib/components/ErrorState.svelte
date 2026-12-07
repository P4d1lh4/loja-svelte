<script lang="ts">
	import { errorMessage, type AppError } from '#lib/remote.ts';

	interface Props {
		error: AppError;
		title?: string;
		onretry: () => void;
	}

	let { error, title = 'Algo deu errado', onretry }: Props = $props();
</script>

<div class="error" role="alert">
	<p class="title">{title}</p>
	<p>{errorMessage(error)}</p>
	<button type="button" class="button" onclick={onretry}>Tentar novamente</button>
</div>

<style>
	.error {
		padding: var(--space-3);
		border: 1px solid var(--color-danger);
		border-radius: var(--radius);
		background: var(--color-danger-bg);
	}

	.title {
		margin-top: 0;
		font-weight: 700;
		color: var(--color-danger);
	}
</style>
