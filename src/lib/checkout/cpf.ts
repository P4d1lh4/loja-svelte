const CPF_FORMAT = /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/;

function checkDigit(digits: readonly number[]): number {
	const weightStart = digits.length + 1;
	const sum = digits.reduce((acc, digit, i) => acc + digit * (weightStart - i), 0);
	const rest = (sum * 10) % 11;
	return rest === 10 ? 0 : rest;
}

/** Accepts "000.000.000-00" or 11 bare digits and checks both verification digits. */
export function isValidCpf(input: string): boolean {
	const trimmed = input.trim();
	if (!CPF_FORMAT.test(trimmed)) return false;
	const digits = trimmed.replace(/\D/g, '').split('').map(Number);
	// Repeated digits pass the checksum but are not issued.
	if (digits.every((d) => d === digits[0])) return false;
	const first = checkDigit(digits.slice(0, 9));
	const second = checkDigit(digits.slice(0, 10));
	return first === digits[9] && second === digits[10];
}
