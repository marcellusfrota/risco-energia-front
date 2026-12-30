import { describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '../src/application/errors.ts';
import { fakeGateway as plainGateway } from '../src/test/fakeGateway.ts';
import { ceCities, fortaleza } from '../src/test/fixtures.ts';
import { brasilia, dfGateway } from '../src/test/fixtures-df.ts';
import { spCities } from '../src/test/fixtures-sp.ts';
import { solarGateway as fakeGateway } from '../src/test/solarGateway.ts';
import { canonicalPages, collectSite } from './paginas.mjs';
import { planUploads } from './publish-plan.mjs';

// A porta falsa só tem a ficha de três cidades; aqui, toda cidade das listas ganha uma ficha
// SINTÉTICA com o próprio nome, para as páginas dos estados não pararem a coleta.
const NAMES = new Map([...ceCities.withSheet, ...spCities.withSheet].map((c) => [c.code, c.name]));
const getMunicipality = vi.fn((code) =>
  Promise.resolve(code === brasilia.code ? brasilia : { ...fortaleza, code, name: NAMES.get(code) ?? code }));

describe('páginas estáticas: coleta na API', () => {
  it('junta as páginas das distribuidoras e das listagens', async () => {
    const { pages } = await collectSite(fakeGateway({ getMunicipality }));
    const paths = pages.map((p) => p.path);
    expect(paths).toEqual(expect.arrayContaining([
      '/distribuidora/enel-ce',
      '/distribuidora/cpfl-piratininga',
      '/distribuidora/enel-sp',
      '/distribuidoras/ceara',
      '/distribuidoras/sao-paulo',
      '/estado/ceara',
      '/cidade/fortaleza',
    ]));
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('toda página sobe com o próprio endereço como chave, sem extensão', async () => {
    const paths = (await collectSite(fakeGateway({ getMunicipality }))).pages.map((p) => p.path.slice(1));
    const keys = planUploads(paths.map((path) => `${path}/index.html`)).map((upload) => upload.key);
    expect([...keys].sort()).toEqual([...paths].sort());
    expect(keys).toEqual(expect.arrayContaining(['sem-luz', 'sem-luz/enel-ce', 'direitos', 'mcp', 'privacidade', 'tempo-sem-luz', 'empresas', 'prefeituras', 'sobre', 'distribuidoras', 'calculadora-solar', 'taxacao-do-sol', 'prepare-seu-negocio', 'relatorio-do-municipio', 'comparar-cidades']));
  });

  it('a lista de todas as distribuidoras leva a cada uma, com a marca vazia', async () => {
    const { pages } = await collectSite(fakeGateway({ getMunicipality }));
    const all = pages.find((p) => p.path === '/distribuidoras');
    expect(all).toMatchObject({ kind: 'distributors', attribute: 'data-distribuidoras', code: '', name: 'As distribuidoras de energia' });
    expect(all.summary.links).toHaveLength(11);
    expect(all.summary.links).toContainEqual({ href: '/distribuidora/enel-ce', text: 'Enel CE (Ceará)' });
  });

  it('só a página do projeto diz quem faz o site', async () => {
    const { pages } = await collectSite(fakeGateway({ getMunicipality }));
    const says = pages.filter((p) => /projeto independente|sem relação com/.test(JSON.stringify(p.summary)));
    expect(says.map((p) => p.path)).toEqual(['/sobre']);
  });

  it('a página da distribuidora leva o slug no atributo', async () => {
    const { pages } = await collectSite(fakeGateway({ getMunicipality }));
    const enel = pages.find((p) => p.path === '/distribuidora/enel-ce');
    expect(enel).toMatchObject({ kind: 'distributor', attribute: 'data-distribuidora', code: 'enel-ce', name: 'Enel CE' });
    expect(pages.find((p) => p.path === '/distribuidoras/sao-paulo')).toMatchObject({ kind: 'distributors', attribute: 'data-distribuidoras', code: 'sp' });
    expect(pages.find((p) => p.path === '/estado/ceara')?.attribute).toBeUndefined();
  });

  it('estado com uma cidade só: a página da cidade responde pelos dois endereços', async () => {
    const { pages } = await collectSite(dfGateway({ getMunicipality }));
    const city = pages.find((p) => p.path === '/cidade/brasilia');
    const state = pages.find((p) => p.path === '/estado/distrito-federal');
    expect(city).toMatchObject({ kind: 'city', code: '5300108', name: 'Brasília (DF)' });
    expect(state).toMatchObject({ kind: 'legacy', code: '5300108', canonical: '/cidade/brasilia' });
    expect(state.summary).toEqual(city.summary);
    expect(city.summary.paragraphs.join(' ')).toContain('Taguatinga, Ceilândia');
    for (const path of ['/distribuidora/neoenergia-brasilia', '/distribuidoras/distrito-federal']) {
      expect(pages.find((p) => p.path === path).summary.link.href).toBe('/cidade/brasilia');
    }
  });

  it('sitemap e llms.txt só com a página da cidade única, não com a do estado dela', async () => {
    const { pages } = await collectSite(dfGateway({ getMunicipality }));
    const paths = canonicalPages(pages).map((p) => p.path);
    expect(paths).toEqual(expect.arrayContaining(['/cidade/brasilia', '/estado/ceara', '/estado/sao-paulo']));
    expect(paths).not.toContain('/estado/distrito-federal');
    expect(paths).not.toContain('/cidade/ceara');
  });

  it('junta a escolha e o guia de cada distribuidora para quem está sem luz', async () => {
    const pages = (await collectSite(fakeGateway({ getMunicipality }))).pages.filter((p) => p.kind === 'outage');
    expect(pages).toHaveLength(12);
    expect(pages[0]).toMatchObject({ attribute: 'data-sem-luz', code: '', path: '/sem-luz', name: 'Estou sem luz' });
    expect(pages.find((p) => p.path === '/sem-luz/enel-ce')).toMatchObject({
      attribute: 'data-sem-luz', code: 'enel-ce', name: 'Sem luz na área da Enel CE',
    });
  });

  it('junta as páginas de direitos, do conector e de privacidade, com o texto das regras no HTML', async () => {
    const { pages } = await collectSite(fakeGateway({ getMunicipality }));
    const rights = pages.find((p) => p.path === '/direitos');
    expect(rights).toMatchObject({ kind: 'help', attribute: 'data-pagina', code: 'direitos', name: 'Seus direitos quando falta luz' });
    expect(rights.summary.paragraphs.join(' ')).toMatch(/Corte por falta de pagamento: .*15 dias.*Fontes: ANEEL.*Conferido em 27\/12\/2026/);
    const assistant = pages.find((p) => p.path === '/mcp');
    expect(assistant).toMatchObject({ kind: 'help', attribute: 'data-pagina', code: 'mcp', name: 'Use o Luzômetro no Claude' });
    expect(assistant.summary.paragraphs.join(' ')).toMatch(/Pela busca do Claude: .*Procure por Luzômetro.*Pelo endereço, https:\/\/mcp\.luzometro\.com\.br\/mcp: /);
    expect(assistant.summary.paragraphs.join(' ')).toMatch(/Crie um widget no celular\. Peça ao Claude: .*usando o conector Luzômetro.*planos pagos/);
    expect(pages.find((p) => p.path === '/privacidade')).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'privacidade', name: 'Política de privacidade',
    });
    expect(pages.find((p) => p.path === '/sobre')).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'sobre', name: 'Sobre o projeto',
    });
    expect(pages.find((p) => p.path === '/empresas')).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'empresas', name: 'Quanto a falta de luz pesa no seu negócio',
    });
    expect(pages.find((p) => p.path === '/prepare-seu-negocio')).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'prepare-seu-negocio', name: 'Prepare seu negócio para a falta de luz',
      summary: { link: { href: '/empresas' } },
    });
    expect(pages.find((p) => p.path === '/relatorio-do-municipio')).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'relatorio-do-municipio', name: 'Relatório do município',
      summary: { link: { href: '/prefeituras' } },
    });
    expect(pages.find((p) => p.path === '/prefeituras')).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'prefeituras', name: 'A falta de luz no seu município, em números',
    });
    expect(pages.find((p) => p.path === '/comparar-cidades')).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'comparar-cidades', name: 'Comparar cidades',
      summary: { link: { href: '/empresas' } },
    });
    expect(pages.filter((p) => p.kind === 'help')).toHaveLength(12);
  });

  it('a página do tempo de volta traz o número e o período de cada estado, sem a chance', async () => {
    const { pages } = await collectSite(dfGateway({
      getMunicipality: (code) => getMunicipality(code).then((m) => ({ ...m, duration: fortaleza.duration })),
    }));
    const page = pages.find((p) => p.path === '/tempo-sem-luz');
    expect(page).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'tempo-sem-luz', name: 'Quanto tempo a luz demora para voltar?',
    });
    const text = page.summary.paragraphs.join(' ');
    expect(text).toContain('No Ceará, em pelo menos 8 de cada 10 vezes a luz voltou em até 4 horas. De outubro de 2025 a setembro de 2026.');
    expect(text).toContain('No estado de São Paulo, em pelo menos 8 de cada 10 vezes a luz voltou em até 4 horas. De janeiro a outubro de 2026, sem setembro de 2026.');
    expect(text).toContain('No Distrito Federal, em pelo menos 9 de cada 10 vezes');
    expect(text).toContain('Está sem luz agora? Diga desde que horas está sem luz e veja a chance');
    expect(text).not.toMatch(/próxima semana|próximo mês|relevante/);
  });

  it('junta a calculadora e o artigo, com os valores de cada distribuidora no dia da geração', async () => {
    const { pages } = await collectSite(fakeGateway({ getMunicipality }), new Date('2026-12-29T12:00:00Z'));
    expect(pages.find((p) => p.path === '/calculadora-solar')).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'calculadora-solar', name: 'Calculadora de energia solar',
      summary: { link: { href: '/taxacao-do-sol' } },
    });
    const article = pages.find((p) => p.path === '/taxacao-do-sol');
    expect(article).toMatchObject({
      kind: 'help', attribute: 'data-pagina', code: 'taxacao-do-sol', name: 'Taxação do sol: o que é e quanto pesa na conta',
      summary: { link: { href: '/calculadora-solar' } },
    });
    const text = article.summary.paragraphs.join(' ');
    expect(text).toMatch(/Enel CE: R\$\s70,18 sem painel, R\$\s17,02 em 2026 e R\$\s34,38 em 2027\./);
    expect(text).toMatch(/CPFL Piratininga: .*Enel SP: /);
  });

  it('para se a API ainda não tiver o preço da energia: os dados vão ao ar antes do site', async () => {
    await expect(collectSite(plainGateway({ getMunicipality }))).rejects.toThrow(/A API não tem o preço da energia de nenhuma distribuidora/);
  });

  it('para se a API ainda não tiver o tempo de volta: os dados vão ao ar antes do site', async () => {
    const getState = vi.fn((ref) => fakeGateway().getState(ref).then((s) => ({ ...s, duration: ref.code === 'sp' ? null : s.duration })));
    await expect(collectSite(fakeGateway({ getMunicipality, getState }))).rejects.toThrow(/A API não tem o tempo de volta da luz de São Paulo/);
  });

  it('o arquivo para assistentes sai dos mesmos dados, sem pedir nada a mais à API', async () => {
    const gateway = fakeGateway({ getMunicipality });
    const { assistant } = await collectSite(gateway, new Date('2026-12-27T12:00:00Z'));
    expect(assistant).toMatchObject({ schema: 1, generatedOn: '2026-12-27', site: 'https://luzometro.com.br' });
    expect(assistant.states.map((s) => s.code)).toEqual(['ce', 'sp']);
    expect(gateway.getMeta).toHaveBeenCalledTimes(2);
    expect(gateway.listMunicipalities).toHaveBeenCalledTimes(2);
    expect(planUploads(['dados/assistentes.json'])[0]).toMatchObject({ key: 'dados/assistentes.json', contentType: 'application/json' });
  });

  it('para se a API tiver uma distribuidora sem guia', async () => {
    const listDistributors = vi.fn(async (uf) => {
      const list = await fakeGateway().listDistributors(uf);
      return { ...list, items: list.items.map((item) => ({ ...item, code: 'nova_sp', name: 'Nova SP' })) };
    });
    const getDistributor = vi.fn((uf) => fakeGateway().getDistributor(uf, uf === 'ce' ? 'enel_ce' : 'enel_sp'));
    await expect(collectSite(fakeGateway({ getMunicipality, listDistributors, getDistributor }))).rejects.toThrow(/guia de falta de luz de Nova SP/);
  });

  it('para sem gravar nada se um estado não tiver as páginas', async () => {
    const listDistributors = vi.fn((uf) => (uf === 'sp' ? Promise.reject(new NotFoundError('sem páginas')) : fakeGateway().listDistributors(uf)));
    await expect(collectSite(fakeGateway({ getMunicipality, listDistributors }))).rejects.toThrow(/A API não tem as páginas das distribuidoras de São Paulo/);
  });
});
