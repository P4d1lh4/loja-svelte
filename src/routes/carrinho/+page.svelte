<script lang="ts">
	import { resolve } from '$app/paths';
	import { announce } from '#lib/announcer.svelte.ts';
	import { cart } from '#lib/cart/cart.svelte.ts';
	import type { CartLine } from '#lib/cart/cart.ts';
	import QuantityInput from '#lib/components/QuantityInput.svelte';
	import { formatBRL, type Cents } from '#lib/format/money.ts';

	let heading: HTMLHeadingElement;

	function changeQuantity(line: CartLine, quantity: number): void {
		cart.setQuantity(line.product.id, quantity);
		announce(
			`Quantidade de ${line.product.title}: ${quantity}. Subtotal: ${formatBRL(cart.subtotal)}.`
		);
	}

	function remove(line: CartLine): void {
		cart.remove(line.product.id);
		announce(`${line.product.title} removido do carrinho.`);
		// The focused button no longer exists; keep keyboard users in a predictable place.
		heading.focus();
	}

	function lineTotal(line: CartLine): Cents {
		return (line.product.price * line.quantity) as Cents;
	}
</script>

<svelte:head>
	<title>Carrinho | Loja Svelte</title>
</svelte:head>

<h1 bind:this={heading} tabindex="-1">Carrinho</h1>

{#if cart.lines.length === 0}
	<div class="empty">
		<p>Seu carrinho está vazio.</p>
		<a class="button" href={resolve('/')}>Ver catálogo</a>
	</div>
{:else}
	<div class="layout">
		<ul class="lines">
			{#each cart.lines as line (line.product.id)}
				<li>
					<img src={line.product.thumbnail} alt="" width="96" height="96" />
					<div class="info">
						<a href={resolve('/produto/[id]', { id: String(line.product.id) })}>
							{line.product.title}
						</a>
						<p class="unit">{formatBRL(line.product.price)} cada</p>
					</div>
					<QuantityInput
						id={`quantidade-${line.product.id}`}
						label={`Quantidade de ${line.product.title}`}
						value={line.quantity}
						max={line.product.stock}
						hideLabel
						onchange={(q: number) => changeQuantity(line, q)}
					/>
					<p class="total">{formatBRL(lineTotal(line))}</p>
					<button
						type="button"
						class="remove"
						aria-label={`Remover ${line.product.title}`}
						onclick={() => remove(line)}
					>
						Remover
					</button>
				</li>
			{/each}
		</ul>

		<section class="summary" aria-labelledby="resumo">
			<h2 id="resumo">Resumo</h2>
			<p class="row">
				<span>Itens</span>
				<span>{cart.count}</span>
			</p>
			<p class="row subtotal">
				<span>Subtotal</span>
				<span data-testid="subtotal">{formatBRL(cart.subtotal)}</span>
			</p>
			<a class="button" href={resolve('/checkout')}>Finalizar compra</a>
		</section>
	</div>
{/if}

<style>
	h1:focus {
		outline: none;
	}

	h1:focus-visible {
		outline: 3px solid var(--color-focus);
	}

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

	.lines {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 4.5rem 1fr;
		gap: var(--space-2) var(--space-3);
		align-items: center;
		padding: var(--space-3);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	img {
		grid-row: span 2;
		width: 4.5rem;
		height: 4.5rem;
		object-fit: contain;
	}

	.info a {
		font-weight: 600;
	}

	.unit,
	.total {
		margin: 0;
	}

	.unit {
		color: var(--color-muted);
		font-size: 0.875rem;
	}

	.total {
		font-weight: 700;
	}

	.remove {
		justify-self: start;
		min-height: 2.75rem;
		padding: 0 var(--space-2);
		border: 0;
		background: none;
		color: var(--color-danger);
		text-decoration: underline;
		cursor: pointer;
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

	.row {
		display: flex;
		justify-content: space-between;
	}

	.subtotal {
		font-size: 1.125rem;
		font-weight: 700;
	}

	.summary .button {
		width: 100%;
	}

	@media (min-width: 48rem) {
		.layout {
			grid-template-columns: 2fr 1fr;
		}

		li {
			grid-template-columns: 4.5rem 1fr auto auto auto;
		}

		img {
			grid-row: auto;
		}
	}
</style>
