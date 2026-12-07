export type AppError =
	| { kind: 'network' }
	| { kind: 'http'; status: number }
	| { kind: 'not-found' }
	| { kind: 'invalid-payload' };

export type RemoteData<T> =
	| { status: 'loading' }
	| { status: 'success'; data: T }
	| { status: 'error'; error: AppError };

/** What a finished request resolves to: a RemoteData that is no longer loading. */
export type Settled<T> = Exclude<RemoteData<T>, { status: 'loading' }>;

export const loading = { status: 'loading' } as const;

export function success<T>(data: T): Settled<T> {
	return { status: 'success', data };
}

export function failure<T = never>(error: AppError): Settled<T> {
	return { status: 'error', error };
}

export function errorMessage(error: AppError): string {
	switch (error.kind) {
		case 'network':
			return 'Não foi possível conectar. Verifique sua internet.';
		case 'http':
			return `O servidor respondeu com erro (${error.status}).`;
		case 'not-found':
			return 'Não encontramos o que você procurou.';
		case 'invalid-payload':
			return 'Recebemos uma resposta inesperada do servidor.';
	}
}
