<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Página não encontrada' : 'Erro'} | Loja Svelte</title>
</svelte:head>

<h1>{notFound ? 'Página não encontrada' : 'Algo deu errado'}</h1>
<p>
	{notFound
		? 'O endereço que você abriu não existe na loja.'
		: 'Tente recarregar a página em alguns instantes.'}
</p>
<a class="button" href={resolve('/')}>Ver catálogo</a>
