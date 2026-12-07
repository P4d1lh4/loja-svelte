/** Integer amount of centavos. Prices are stored in cents so cart math never meets float rounding. */
export type Cents = number & { readonly __brand: 'Cents' };

export function toCents(amount: number): Cents {
	return Math.round(amount * 100) as Cents;
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatBRL(cents: Cents): string {
	return brl.format(cents / 100);
}
