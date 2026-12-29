import { describe, expect, it } from 'vitest';
import { INDEPENDENCE } from '../independence.ts';
import { guidesByState } from '../outage/byState.ts';
import { PROJECT_LEAD, PROJECT_SECTIONS } from './project.ts';
import { projectSummary } from './staticSummary.ts';

const text = [PROJECT_LEAD, ...PROJECT_SECTIONS.flatMap((section) => section.text)].join(' ');

describe('Sobre o projeto', () => {
  it('diz quem faz: independente, com a frase uma vez só', () => {
    expect(text.split(INDEPENDENCE)).toHaveLength(2);
    expect(PROJECT_SECTIONS.find((s) => s.title === 'Quem faz')?.text).toContain(INDEPENDENCE);
  });

  it('cita todos os estados com dados', () => {
    for (const state of guidesByState()) expect(text).toContain(state.name);
  });

  it('separa a estimativa do indicador oficial e do aviso, e diz o atraso dos dados', () => {
    expect(text).toMatch(/são estimativas\. Não são os indicadores oficiais nem um aviso de que vai faltar luz/);
    expect(text).toMatch(/cerca de dois meses de atraso/);
  });

  it('diz que não registra a falta e leva a quem registra', () => {
    const section = PROJECT_SECTIONS.find((s) => s.title === 'O que ele não faz');
    expect(section?.text.join(' ')).toMatch(/Não registramos a falta de luz, não avisamos a distribuidora/);
    expect(section?.links?.map((l) => l.href)).toEqual(['#sem-luz']);
  });

  it('conta que a publicidade ajuda a manter o projeto e não muda os números', () => {
    expect(text).toMatch(/marcados como publicidade/);
    expect(text).toMatch(/não muda nenhum número/);
  });

  it('fala com quem usa o site: sem nome de fornecedor nem jargão nosso', () => {
    expect(text).not.toMatch(/Cloudflare|AWS|Amazon|API\b|repositório|servidor|BDGD/i);
  });

  it('a página estática traz o mesmo texto, com o contato', () => {
    const summary = projectSummary();
    expect(summary.heading).toBe('Sobre o projeto');
    expect(summary.description.length).toBeLessThanOrEqual(160);
    const html = summary.paragraphs.join(' ');
    for (const section of PROJECT_SECTIONS) for (const paragraph of section.text) expect(html).toContain(paragraph);
    expect(html).toContain('contato@luzometro.com.br');
  });
});
