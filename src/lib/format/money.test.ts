import { describe, expect, it } from 'vitest';
import { formatBRL, toCents } from './money';

describe('formatBRL', () => {
	it('formata centavos como reais', () => {
		expect(formatBRL(toCents(1234.5))).toBe('R$ 1.234,50');
		expect(formatBRL(toCents(9.99))).toBe('R$ 9,99');
	});
});
