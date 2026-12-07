/** Text for the polite live region in the layout. */
export const announcer = $state({ message: '' });

export function announce(message: string): void {
	// Clearing first makes screen readers repeat an identical message, e.g. adding the same item twice.
	announcer.message = '';
	queueMicrotask(() => {
		announcer.message = message;
	});
}
