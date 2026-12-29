import { describe, expect, it } from 'vitest';
import { guidesByState } from '../outage/byState.ts';
import { COMING_SOON } from '../tools.ts';
import { AUDIENCES, type Audience } from './audiences.ts';
import { audienceSummary } from './staticSummary.ts';

const textOf = ({ lead, upcoming, sections }: Audience) =>
  [...lead, ...upcoming.flatMap((tool) => [tool.title, tool.text]), ...sections.flatMap((section) => section.text)].join(' ');

describe.each(AUDIENCES.map((audience) => [audience.name, audience] as const))('%s', (_, audience) => {
  const text = textOf(audience);
  const summary = audienceSummary(audience);

  it('diz que as ferramentas ainda vão entrar, e quais são', () => {
    expect(audience.lead.join(' ')).toMatch(/entram aqui nos próximos dias/);
    expect(audience.upcoming.length).toBeGreaterThanOrEqual(2);
  });

  it('a descrição para buscadores e a página estática não apresentam como pronta a ferramenta que falta', () => {
    expect(summary.description.startsWith(COMING_SOON)).toBe(true);
    for (const tool of audience.upcoming) expect(summary.intro).toContain(`${COMING_SOON}: ${tool.title}. ${tool.text}`);
  });

  it('cita todos os estados com dados', () => {
    for (const state of guidesByState()) expect(text).toContain(state.name);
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
    for (const tool of audience.upcoming) expect(html).toContain(tool.text);
    expect(html).toContain('contato@luzometro.com.br');
    expect(summary.links?.length).toBeGreaterThanOrEqual(4);
    for (const { href } of summary.links ?? []) expect(href).toMatch(/^\/[a-z-]*$/);
  });
});

it('para prefeituras, avisa que os números não são o DEC e o FEC', () => {
  const cityHalls = AUDIENCES.find((audience) => audience.kind === 'cityHalls');
  expect(cityHalls && textOf(cityHalls)).toMatch(/não são os indicadores oficiais \(DEC e FEC\)/i);
});
