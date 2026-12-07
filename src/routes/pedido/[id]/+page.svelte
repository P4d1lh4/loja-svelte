<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { loadOrder, maskCpf } from '#lib/checkout/orders.ts';
	import { formatBRL } from '#lib/format/money.ts';

	const order = $derived(loadOrder(page.params.id ?? ''));
</script>

<svelte:head>
	<title>{order ? `Pedido ${order.id}` : 'Pedido não encontrado'} | Loja Svelte</title>
</svelte:head>

{#if !order}
	<h1>Pedido não encontrado</h1>
	<p>Os pedidos ficam salvos só neste navegador. Confira o endereço ou faça uma nova compra.</p>
	<a class="button" href={resolve('/')}>Ver catálogo</a>
{:else}
	{@const c = order.customer}
	<h1>Pedido confirmado</h1>
	<p class="lead">
		Obrigado, {c.name.split(' ')[0]}! Seu pedido <strong>nº {order.id}</strong> foi registrado.
	</p>
	<p>Nenhum pagamento foi cobrado: esta loja é um projeto de demonstração.</p>

	<div class="layout">
		<section aria-labelledby="itens">
			<h2 id="itens">Itens</h2>
			<ul>
				{#each order.lines as line (line.product.id)}
					<li>
						<span>{line.quantity} × {line.product.title}</span>
						<span>{formatBRL(line.product.price)}</span>
					</li>
				{/each}
			</ul>
			<p class="subtotal"><span>Subtotal</span> <span>{formatBRL(order.subtotal)}</span></p>
		</section>

		<section aria-labelledby="entrega">
			<h2 id="entrega">Entrega</h2>
			<address>
				{c.name}<br />
				{c.street}, {c.number}{c.complement ? ` – ${c.complement}` : ''}<br />
				{c.neighborhood}, {c.city} – {c.state}<br />
				CEP {c.cep}
			</address>
			<p>E-mail: {c.email}<br />CPF: {maskCpf(c.cpf)}</p>
		</section>
	</div>

	<a class="button" href={resolve('/')}>Continuar comprando</a>
{/if}

<style>
	.lead {
		font-size: 1.125rem;
	}

	.layout {
		display: grid;
		gap: var(--space-4);
		margin-bottom: var(--space-4);
	}

	section {
		padding: var(--space-3);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	h2 {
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

	address {
		font-style: normal;
	}

	@media (min-width: 48rem) {
		.layout {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
