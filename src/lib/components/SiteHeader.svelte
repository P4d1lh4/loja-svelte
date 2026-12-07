<script lang="ts">
	import { resolve } from '$app/paths';
	import { cart } from '#lib/cart/cart.svelte.ts';

	const cartLabel = $derived(
		cart.count === 1 ? 'Carrinho, 1 item' : `Carrinho, ${cart.count} itens`
	);
</script>

<header>
	<div class="bar">
		<a class="brand" href={resolve('/')}>Loja Svelte</a>
		<nav aria-label="Principal">
			<a class="cart-link" href={resolve('/carrinho')} aria-label={cartLabel}>
				<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
					<path
						fill="currentColor"
						d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5.2 4l.6 3H21l-2 8H7.4L4.4 2H1v2h3.2Z"
					/>
				</svg>
				<span class="label">Carrinho</span>
				<span class="badge" data-testid="cart-count">{cart.count}</span>
			</a>
		</nav>
	</div>
</header>

<style>
	header {
		background: var(--color-surface);
		border-bottom: 1px solid var(--color-border);
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		max-width: var(--content-width);
		margin: 0 auto;
		padding: var(--space-2) var(--space-3);
	}

	.brand {
		font-size: 1.25rem;
		font-weight: 700;
		text-decoration: none;
	}

	.cart-link {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 2.75rem;
		padding: 0 var(--space-2);
		color: var(--color-text);
		text-decoration: none;
	}

	.label {
		display: none;
	}

	.badge {
		min-width: 1.5rem;
		padding: 0 var(--space-1);
		border-radius: 999px;
		background: var(--color-primary);
		color: var(--color-on-primary);
		font-size: 0.875rem;
		font-weight: 700;
		text-align: center;
	}

	@media (min-width: 40rem) {
		.label {
			display: inline;
		}
	}
</style>
