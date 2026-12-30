import { describe, expect, it } from 'vitest';
import { COMING_SOON } from '../tools.ts';
import { AUDIENCES, type Audience, CITY_HALLS, COMPANIES } from './audiences.ts';
import { audienceSummary } from './staticSummary.ts';

const textOf = ({ lead, ready, upcoming, sections }: Audience) =>
  [...lead, ...ready.flatMap((tool) => [tool.title, tool.text]), ...upcoming.flatMap((tool) => [tool.title, tool.text]), ...sections.flatMap((section) => section.text)].join(' ');

describe.each(AUDIENCES.map((audience) => [audience.name, audience] as const))('%s', (_, audience) => {
  const text = textOf(audience);
  const summary = audienceSummary(audience);

  it('diz quais ferramentas ainda vão entrar; sem nenhuma pronta, avisa logo na abertura', () => {
    expect(audience.ready.length + audience.upcoming.length).toBeGreaterThanOrEqual(1);
    expect(audience.lead.join(' ').includes('entram aqui nos próximos dias')).toBe(audience.ready.length === 0);
  });

  it('a descrição para buscadores e a página estática não apresentam como pronta a ferramenta que falta', () => {
    expect(summary.description.includes(COMING_SOON)).toBe(audience.upcoming.length > 0);
    expect(summary.description.startsWith(COMING_SOON)).toBe(audience.ready.length === 0);
    for (const tool of audience.upcoming) expect(summary.intro).toContain(`${COMING_SOON}: ${tool.title}. ${tool.text}`);
  });

  it('separa a estimativa do aviso e diz que o número é da cidade, não do endereço', () => {
    expect(text).toMatch(/estimativas/);
    expect(text).toMatch(/não para um endereço/);
    expect(text).toMatch(/não são aviso de que vai faltar luz/);
  });

  it('fala com quem usa o site: sem jargão nosso, sem publicidade e sem dizer quem faz', () => {
    expect(text).not.toMatch(/API\b|BDGD|circuito|servidor|patrocin|projeto independente/i);
  });

  it('a página estática traz o mesmo texto e leva a endereços sem #', () => {
    expect(summary.heading).toBe(audience.title);
    expect(summary.description.length).toBeLessThanOrEqual(160);
    const html = [...(summary.intro ?? []), ...summary.paragraphs].join(' ');
    for (const paragraph of audience.lead) expect(html).toContain(paragraph);
    for (const tool of audience.ready) expect(html).toContain(tool.text);
    for (const tool of audience.upcoming) expect(html).toContain(tool.text);
    expect(html).toContain('contato@luzometro.com.br');
    expect(summary.links?.length).toBeGreaterThanOrEqual(1);
    for (const { href } of summary.links ?? []) expect(href).toMatch(/^\/[a-z-]*$/);
  });
});

it('para empresas, as duas ferramentas estão prontas, também na página estática, e nada mais vem aí', () => {
  expect(COMPANIES.ready.map((tool) => tool.link)).toEqual([
    { href: '#prepare-seu-negocio', text: 'Prepare seu negócio' }, { href: '#comparar-cidades', text: 'Comparar cidades' },
  ]);
  expect(audienceSummary(COMPANIES).links?.slice(0, 2)).toEqual([
    { href: '/prepare-seu-negocio', text: 'Prepare seu negócio' }, { href: '/comparar-cidades', text: 'Comparar cidades' },
  ]);
  expect(COMPANIES.upcoming).toEqual([]);
  expect(textOf(COMPANIES)).not.toMatch(/prejuízo/i);
});

it.each([COMPANIES, CITY_HALLS])('$name: depois das ferramentas vêm só como ler os números e o convite para escrever', ({ sections }) => {
  expect(sections.map((section) => section.title)).toEqual(['Como ler os números', 'Ajude a escolher']);
});

it('para prefeituras, o relatório está pronto e só as causas em detalhe ainda vêm aí', () => {
  expect(CITY_HALLS.ready.map((tool) => tool.link)).toEqual([{ href: '#relatorio-do-municipio', text: 'Relatório do município' }]);
  expect(audienceSummary(CITY_HALLS).links?.[0]).toEqual({ href: '/relatorio-do-municipio', text: 'Relatório do município' });
  expect(CITY_HALLS.upcoming.map((tool) => tool.title)).toEqual(['Causas em detalhe']);
});

it('para prefeituras, avisa que os números não são o DEC e o FEC', () => {
  expect(textOf(CITY_HALLS)).toMatch(/não são os indicadores oficiais \(DEC e FEC\)/i);
});
