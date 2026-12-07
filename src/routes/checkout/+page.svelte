<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { cart } from '#lib/cart/cart.svelte.ts';
	import { createOrder, newOrderId, saveOrder } from '#lib/checkout/orders.ts';
	import type { CheckoutData } from '#lib/checkout/schema.ts';
	import CheckoutForm from '#lib/components/CheckoutForm.svelte';
	import { formatBRL } from '#lib/format/money.ts';

	let saveFailed = $state(false);
	/** Set once the order is saved, so a second click while navigating cannot save it twice. */
	let placedOrderId: string | null = null;

	async function placeOrder(customer: CheckoutData): Promise<void> {
		if (placedOrderId === null) {
			const order = createOrder(customer, cart.lines, newOrderId(), new Date());
			saveFailed = !saveOrder(order);
			if (saveFailed) return;
			placedOrderId = order.id;
		}
		await goto(resolve('/pedido/[id]', { id: placedOrderId }));
		cart.clear();
	}
</script>

<svelte:head>
	<title>Finalizar compra | Loja Svelte</title>
</svelte:head>

<h1>Finalizar compra</h1>

{#if cart.lines.length === 0}
	<div class="empty">
		<p>Seu carrinho está vazio. Adicione produtos antes de finalizar a compra.</p>
		<a class="button" href={resolve('/')}>Ver catálogo</a>
	</div>
{:else}
	<div class="layout">
		<section class="summary" aria-labelledby="resumo-pedido">
			<h2 id="resumo-pedido">Resumo do pedido</h2>
			<ul>
				{#each cart.lines as line (line.product.id)}
					<li>
						<span>{line.quantity} × {line.product.title}</span>
						<span>{formatBRL(line.product.price)}</span>
					</li>
				{/each}
			</ul>
			<p class="subtotal"><span>Subtotal</span> <span>{formatBRL(cart.subtotal)}</span></p>
			<p class="note">
				Esta loja é um projeto de demonstração. Nenhum pagamento é solicitado ou cobrado.
			</p>
		</section>

		<div>
			{#if saveFailed}
				<p class="error" role="alert">
					Não foi possível salvar o pedido neste navegador. Verifique se o armazenamento local está
					liberado e tente de novo.
				</p>
			{/if}
			<CheckoutForm onsubmit={placeOrder} />
		</div>
	</div>
{/if}

<style>
	.empty {
		padding: var(--space-4);
		border: 1px dashed var(--color-border);
		border-radius: var(--radius);
		text-align: center;
	}

	.layout {
		display: grid;
		gap: var(--space-4);
	}

	.summary {
		align-self: start;
		padding: var(--space-3);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	.summary h2 {
		margin-top: 0;
		font-size: 1.25rem;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li,
	.subtotal {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-1) 0;
	}

	.subtotal {
		border-top: 1px solid var(--color-border);
		font-weight: 700;
	}

	.note {
		color: var(--color-muted);
		font-size: 0.875rem;
	}

	.error {
		padding: var(--space-3);
		border: 1px solid var(--color-danger);
		border-radius: var(--radius);
		background: var(--color-danger-bg);
		color: var(--color-danger);
	}

	@media (min-width: 56rem) {
		.layout {
			grid-template-columns: 3fr 2fr;
		}

		.summary {
			order: 2;
		}
	}
</style>
