# Loja Svelte

Loja Svelte é um mini e-commerce feito com SvelteKit e Svelte 5. O catálogo vem da API pública [DummyJSON](https://dummyjson.com/docs/products) e o endereço de entrega vem do [ViaCEP](https://viacep.com.br/). O projeto existe para mostrar componentes, páginas e formulários em Svelte, integração com APIs com estados de carregamento e erro, testes de jornada, acessibilidade e responsividade.

As telas são estas:

- `/` lista os produtos em grade, com busca por texto, filtro por categoria e paginação.
- `/produto/[id]` mostra o produto, o preço em reais e um seletor de quantidade limitado ao estoque.
- `/carrinho` permite mudar a quantidade, remover itens e ver o subtotal. O carrinho fica salvo no `localStorage`.
- `/checkout` pede nome, e-mail, CPF e endereço. O CEP preenche rua, bairro, cidade e UF.
- `/pedido/[id]` confirma o pedido salvo no navegador.

## Como rodar

O projeto foi testado com Node 26 e npm 11.

```sh
npm install
npm run dev
```

O servidor de desenvolvimento abre em `http://localhost:5173`.

Para rodar os testes ponta a ponta pela primeira vez, instale os navegadores do Playwright:

```sh
npx playwright install chromium webkit
```

## Scripts

| Script                       | O que faz                                                               |
| ---------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`                | Sobe o servidor de desenvolvimento.                                     |
| `npm run check`              | Roda o `svelte-check` com TypeScript estrito. Avisos também falham.     |
| `npm run lint`               | Confere a formatação com Prettier e roda o ESLint.                      |
| `npm run format`             | Formata o código com Prettier.                                          |
| `npm run test:unit -- --run` | Roda os testes unitários e de componente com Vitest uma vez.            |
| `npm run test:e2e`           | Gera o build, sobe o `vite preview` e roda o Playwright.                |
| `npm run build`              | Gera o site estático em `build/`.                                       |
| `npm run verify`             | Roda `check`, `lint`, testes unitários, testes ponta a ponta e `build`. |

Para gerar o build servido em um subcaminho, como no GitHub Pages, defina `BASE_PATH`:

```sh
BASE_PATH=/loja-svelte npm run build
```

No Git Bash do Windows, acrescente `MSYS_NO_PATHCONV=1` antes do comando. Sem isso, o Git Bash transforma `/loja-svelte` em um caminho do Windows e o build recusa o valor.

## Arquitetura

O app é uma SPA. O `src/routes/+layout.ts` desliga o SSR, e o `adapter-static` gera um `404.html` que serve qualquer rota. Os dados são buscados no navegador, então o carregamento e o erro aparecem de verdade na tela.

```
src/
  lib/
    api/          fetch, validação com Zod e mapeamento de erros
    cart/         funções puras do carrinho e a store com runes
    checkout/     schema do formulário, validação de CPF e pedidos
    components/   componentes de interface
    format/       centavos e formatação em reais
    catalog.ts    filtro do catálogo e leitura da URL
    remote.ts     RemoteData e AppError
  routes/         páginas
e2e/              testes Playwright e fixtures JSON
```

### Toda requisição vira um `RemoteData`

`src/lib/remote.ts` define o estado de qualquer requisição como uma união discriminada:

```ts
type RemoteData<T> =
	{ status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; error: AppError };
```

Os componentes renderizam com `{#if x.status === ...}`. Não existem pares de booleanos como `isLoading` e `hasError`, então o estado "carregando e com erro ao mesmo tempo" não pode ser escrito. O TypeScript só libera `data` dentro do ramo `success`.

`AppError` também é uma união: `network`, `http` com o status, `not-found` e `invalid-payload`. A função `errorMessage` transforma cada caso em uma frase para o usuário. A página de produto usa `not-found` para mostrar "Produto não encontrado" em vez do erro genérico.

### Dados externos são validados na borda

`src/lib/api/http.ts` tem uma única função, `getJson`, que faz o `fetch`, valida o corpo com um schema Zod e devolve sucesso ou um `AppError`. Ela nunca lança exceção. `products.ts` e `viacep.ts` definem os schemas e convertem os campos para o formato interno. Por exemplo, o preço vira centavos inteiros e a resposta `{"erro": true}` do ViaCEP vira `not-found`. O resto do código confia nos tipos e não valida de novo.

O mesmo vale para o `localStorage`. O carrinho e os pedidos salvos passam por um schema ao serem lidos. JSON quebrado ou num formato antigo resulta em carrinho vazio, sem derrubar a página. Cada pedido fica numa chave própria, então um registro corrompido não apaga os outros.

### O carrinho é feito de funções puras

`src/lib/cart/cart.ts` tem `addItem`, `setQuantity`, `removeItem`, `subtotal` e `count`. Cada função recebe um `Cart` (`ReadonlyArray<CartLine>`) e devolve um novo, sem alterar o original. A quantidade nunca passa do estoque. Os testes cobrem essas regras sem Svelte e sem navegador.

`cart.svelte.ts` envolve essas funções numa store com `$state` e `$derived`, e grava no `localStorage` a cada mudança. A store escuta o evento `storage`, então um item adicionado em outra aba aparece nesta e não é apagado na próxima gravação. Os valores em dinheiro usam o tipo `Cents`, um número inteiro de centavos, para que 3 × R$ 9,99 dê exatamente R$ 29,97.

### O filtro do catálogo mora na URL

A busca, a categoria e a página ficam em `?busca=`, `?categoria=` e `?pagina=`. O botão voltar do navegador funciona e um link copiado abre o mesmo resultado. `parseCatalogQuery` lê a URL para um `CatalogFilter`, que é `all`, `category` ou `search`. Busca e categoria são exclusivas porque a DummyJSON não combina as duas na mesma chamada.

### O formulário valida com Zod e mostra erros por campo

`src/lib/checkout/schema.ts` define o schema do checkout. `cpf.ts` confere o formato e os dois dígitos verificadores. Cada campo mostra o erro depois de perder o foco ou depois da primeira tentativa de envio. O erro fica ligado ao campo por `aria-describedby`. Ao enviar com erros, o foco vai para o primeiro campo inválido.

O CEP dispara a consulta ao ViaCEP quando tem 8 dígitos. Se o CEP não existe ou a rede falha, uma mensagem pede o endereço manual. Os campos de endereço nunca ficam bloqueados. Um campo que o usuário editou durante a consulta mantém o texto dele. Se o CEP mudar depois do preenchimento automático, o endereço antigo é apagado, e o envio espera a resposta do ViaCEP.

## Estratégia de testes

Os testes verificam comportamento visível, não detalhes de implementação.

**Unitários e de componente (Vitest).** Os testes em Node cobrem o carrinho (contas, limite de estoque e imutabilidade), o CPF (válidos e inválidos), o mapeamento das respostas da DummyJSON e do ViaCEP, a leitura da URL do catálogo, o schema do checkout e os pedidos. As funções da API recebem um `fetch` falso por parâmetro, então nenhum teste usa a rede. Os testes de componente rodam em jsdom com Testing Library. `ProductGrid` é testado nos estados de carregamento, erro, sucesso e vazio. `CheckoutForm` é testado no envio inválido, no foco no primeiro erro, no preenchimento pelo CEP e no CEP não encontrado.

**Ponta a ponta (Playwright).** Os testes rodam contra o build de produção em três projetos: Chromium desktop, Pixel 7 (Chromium) e iPhone 14 (WebKit). `e2e/support.ts` intercepta a DummyJSON, o CDN de imagens e o ViaCEP com `page.route` e responde com as fixtures de `e2e/fixtures/`. Qualquer outro host externo é bloqueado. Os testes não dependem da internet nem dos dados mudarem na API. As jornadas cobertas são estas:

- Compra completa: catálogo, busca, filtro, produto, carrinho, checkout com CEP e confirmação.
- Paginação e estado vazio.
- Erro da API com "Tentar novamente" que funciona na segunda tentativa.
- Produto inexistente.
- Formulário inválido que bloqueia o envio.
- CEP não encontrado com endereço manual e falha de rede no ViaCEP.

## Acessibilidade

- Link "Pular para o conteúdo", landmarks `header`, `nav`, `main` e `footer`, e um `h1` por página.
- Foco visível em todos os controles, com contorno próprio.
- Uma região `role="status"` anuncia mudanças no carrinho. A consulta do CEP tem uma região `aria-live` própria.
- Todo campo tem `label`. Erros ficam ligados por `aria-describedby` e marcados com `aria-invalid`.
- Ao remover um item do carrinho, o foco vai para o título da página, porque o botão focado deixou de existir.
- O `@axe-core/playwright` roda no catálogo, no produto, no carrinho, no checkout com erros e na confirmação, nos três projetos. O teste exige zero violações e nenhuma rolagem horizontal.

O CSS é escrito à mão, mobile-first, com propriedades customizadas em `src/app.css` e estilos com escopo em cada componente. Não há framework de CSS.

## Decisões e limitações

- A DummyJSON devolve preços em dólar. A loja mostra o mesmo número formatado em reais, sem conversão.
- Não há pagamento. O checkout não tem campos de cartão e não chama nenhum serviço de cobrança.
- O pedido fica só no `localStorage` do navegador. Outro navegador não encontra o pedido. O CPF é salvo já mascarado.
- A busca e o filtro por categoria não se combinam, por limitação da API.
- No GitHub Pages, as rotas profundas são servidas pelo `404.html`. A página funciona, mas a resposta HTTP é 404.
- O CI e o deploy estão em `.github/workflows/`. O deploy publica no GitHub Pages em `/loja-svelte` a cada push na `main`.
