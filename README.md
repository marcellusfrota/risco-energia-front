# Luzômetro · interface

A interface do [Luzômetro](https://luzometro.com.br), que estima com dados públicos a chance de interrupções **não programadas** de energia no Ceará, no Distrito Federal, no Espírito Santo e em São Paulo. Para cada estado e para 655 municípios com ficha própria (168 no Ceará, 1 no Distrito Federal, 75 no Espírito Santo e 411 em São Paulo), ela mostra:

- as horas sem energia por consumidor no ano;
- a posição do lugar no estado;
- no estado, um mapa das cidades pelas horas sem energia;
- os meses e as causas mais comuns;
- os circuitos;
- a perspectiva da quadra chuvosa, só no Ceará;
- a probabilidade de uma interrupção relevante na próxima semana e no próximo mês.

Há também seis ferramentas: como avisar a distribuidora quando falta luz, em quanto tempo a luz costuma voltar, uma **calculadora de energia solar e baterias**, com um artigo sobre a cobrança de quem tem painel (a "taxação do sol"), **Prepare seu negócio**, que diz quantas horas de gerador ou bateria bastam na cidade e quanto tempo a luz faltou com o negócio aberto, **Comparar cidades**, que põe duas lado a lado, nos mesmos meses, e diz se a diferença é grande o bastante para contar, e o **Relatório do município**, uma folha para imprimir com os números da cidade e as perguntas que eles levantam para a distribuidora.

As outras 253 cidades (16 no Ceará, 3 no Espírito Santo e 234 em São Paulo) têm uma página que explica por que não têm ficha própria. Os dados tratam o Distrito Federal como uma cidade só: a página de Brasília responde pelos dois endereços.

Os dados vêm só da API, que está em [risco-energia-api](https://github.com/marcellusfrota/risco-energia-api), junto com a pesquisa e o modelo.

**É um projeto independente de pesquisa, não um serviço operacional nem um sistema de alertas, e não tem relação com as distribuidoras nem com a ANEEL.** Os números são estimativas estatísticas, não avisos oficiais.

## Stack

- React 19, TypeScript em modo estrito e Vite.
- Tailwind CSS 4, com os tokens de cor e tipografia no `@theme`.
- TanStack Query para os dados da API.
- Vitest e Testing Library nos testes. ESLint com `typescript-eslint`, `react-hooks` e `jsx-a11y`.
- Fontes servidas pelo próprio site: Fraunces e Atkinson Hyperlegible.

## Como está organizado

```
src/
├── domain/          # modelos e regras puras: formatação pt-BR, textos, ordem das telas
├── application/     # porta de acesso aos dados (interface) e consultas
├── infrastructure/  # cliente HTTP, DTOs da API /v1 e mapeadores DTO → domínio
├── ui/              # componentes, gráficos em SVG, uma tela por arquivo, layout
└── app/             # composição: provedores, injeção da porta, rotas
```

As dependências só apontam para dentro: o domínio não conhece React nem `fetch`. Os componentes recebem a porta de dados por contexto, e nos testes ela é trocada por uma porta falsa, sem rede.

## Decisões de interface

- **Acessibilidade como requisito**, com meta WCAG 2.2 AA:
  - navegação por teclado, foco visível e avisos ao leitor de tela;
  - respeito a `prefers-reduced-motion`;
  - nenhuma informação só pela cor;
  - nenhum carrossel que gire sozinho.
- **Gráficos em SVG**, sem biblioteca de gráficos, cada um com uma tabela ou um texto equivalente.
- **Tom sóbrio:** os riscos aparecem como estimativas, sem alarme.
- **Páginas estáticas por lugar** (`estado/<slug>/` e `cidade/<slug>/`, com e sem ficha), geradas depois do build a partir da API, com `sitemap.xml` e `llms.txt`, para buscadores e leitores automáticos. Endereço que não existe recebe uma página própria (`404.html`), com o código 404.
- **Instalável, com os contatos de emergência sem internet:** o navegador guarda uma cópia pequena do site (`scripts/offline/worker.js`), que só entra em uso quando a rede falha. Com ela abrem os contatos das distribuidoras e os direitos de quem ficou sem luz. Os números das cidades vêm sempre da API.
- **Chance de a luz voltar:** em "Estou sem luz", a conta usa a curva de quedas passadas que a API entrega e é feita no navegador (`src/domain/rules/restoration/`). O horário informado não sai da página nem fica guardado; a cidade da última conta fica só no aparelho da pessoa.
- **Calculadora de energia solar:** a conta é feita no navegador, por funções puras (`src/domain/rules/solar/`), e a lista da pessoa fica só no aparelho dela. A API entrega os preços, o sol de cada cidade e os aparelhos; a lista de modelos, maior, só é baixada quando a pessoa abre "Sei o modelo". A calculadora não indica marca, loja nem produto da vitrine.
- **Aba Produtos:** publicidade marcada como tal, com links `rel="sponsored"`. Ela não depende da cidade nem dos números de risco.

## Uso local

Requer Node 22.

```
npm install
cp .env.example .env.local   # defina VITE_API_URL, por exemplo http://127.0.0.1:8000
npm run dev                  # http://localhost:5173
npm run lint
npm run typecheck
npm test
npm run build
```

Para ver dados de verdade, suba a API localmente (instruções no repositório da API). A origem `http://localhost:5173` precisa estar liberada no CORS dela.

## Publicação

`npm run publicar` faz o build com o endereço da API de produção e confere que o build não traz outro endereço. Depois gera as páginas estáticas e envia os arquivos, em lotes por tipo e cache, para um bucket S3 servido pelo CloudFront, nesta ordem:
1. os arquivos com hash no nome, com cache longo e imutável;
2. o resto, com cache curto;
3. o `index.html`;
4. o `sw.js`, que guarda a cópia do site no aparelho, por último: assim a cópia nova só começa com tudo no ar.

O `sw.js` é gravado depois do build por `scripts/offline.mjs`, com a lista de arquivos e um nome que muda com o conteúdo deles. Se ele der problema, `npm run publicar -- --bucket <bucket> --desligar-offline` publica no lugar um arquivo que apaga as cópias e desliga o uso sem internet. Para ver a cópia funcionando no computador: `npm run build`, `node scripts/offline.mjs --dist dist` e `npx vite preview`.

## Licença

O código está sob a licença MIT com a condição Commons Clause: pode ser usado, copiado e modificado, mas não vendido (ver [LICENSE](LICENSE)). As fotos e os nomes dos produtos da vitrine pertencem às lojas e não fazem parte do código.

Os contornos das cidades no mapa (`ceara.json`, `espirito-santo.json` e `sao-paulo.json`, em `src/ui/charts/maps/`) não fazem parte do código nem estão sob a licença dele. Eles vêm da Malha Municipal 2022 do IBGE, na versão simplificada da [API de malhas](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3), convertida por `scripts/malha.mjs`:
- é dado público federal, de livre utilização (Decreto 8.777/2016, art. 4º);
- o IBGE disponibiliza a malha municipal e os produtos derivados dela sob licença compatível com a Creative Commons BY 4.0;
- crédito: IBGE, Malha Municipal 2022;
- a malha não é a divisão político-administrativa oficial.

As bandeiras dos estados (`src/assets/bandeiras/`) são símbolos oficiais e estão em domínio público. Os desenhos vêm do Wikimedia Commons: [Ceará](https://commons.wikimedia.org/wiki/File:Bandeira_do_Cear%C3%A1.svg) (Srfortes), [Distrito Federal](https://commons.wikimedia.org/wiki/File:Bandeira_do_Distrito_Federal_(Brasil).svg), [Espírito Santo](https://commons.wikimedia.org/wiki/File:Bandeira_do_Esp%C3%ADrito_Santo.svg) (E2m) e [São Paulo](https://commons.wikimedia.org/wiki/File:Bandeira_do_estado_de_S%C3%A3o_Paulo.svg) (Felipe Micaroni Lalli e Giro720).
