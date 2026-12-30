import { describe, expect, it } from 'vitest';
import { INDEPENDENCE } from '../independence.ts';
import { guidesByState } from '../outage/byState.ts';
import { PROJECT_SECTIONS } from './project.ts';
import { projectSummary } from './staticSummary.ts';

const text = PROJECT_SECTIONS.flatMap(({ title, text: paragraphs, closing }) => [title, ...paragraphs, ...(closing === undefined ? [] : [closing])]).join(' ');

describe('Sobre o projeto', () => {
  it('diz quem faz: independente, com a frase uma vez só', () => {
    expect(text.split(INDEPENDENCE)).toHaveLength(2);
    expect(PROJECT_SECTIONS.find((s) => s.title === 'Quem faz')?.text).toContain(INDEPENDENCE);
  });

  it('cita todos os estados com dados', () => {
    for (const state of guidesByState()) expect(text).toContain(state.name);
  });

  it('separa a estimativa do aviso e do dado em tempo real', () => {
    expect(text).toMatch(/nossas estimativas não representam garantias de interrupção ou informações em tempo real/);
  });

  it('cita as fontes dos dados', () => {
    for (const source of ['ANEEL', 'FUNCEME', 'NOAA', 'Inmetro', 'NASA']) expect(text).toContain(source);
  });

  // A licença deixa ler e usar, mas não vender: não é "código aberto" no sentido comum do termo.
  it('diz que o código está publicado, sem chamar de aberto, e leva a ele e ao estúdio', () => {
    expect(text).toMatch(/O código está publicado/);
    const who = PROJECT_SECTIONS.find((s) => s.title === 'Quem faz');
    expect(who?.links).toEqual([{ href: 'https://github.com/alphapixelstudio/projeto-luzometro', text: 'Código do projeto' }]);
    expect(who?.inlineLinks).toEqual([{ href: 'https://alphapixelstudio.com.br', text: 'Alpha Pixel Studio' }]);
    expect(text).not.toMatch(/código (é )?aberto|open source/i);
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
    for (const { title, text: paragraphs, closing } of PROJECT_SECTIONS) for (const paragraph of [title, ...paragraphs, closing ?? '']) expect(html).toContain(paragraph);
    expect(html).not.toMatch(/[.?]:/);
    expect(html).toContain('contato@luzometro.com.br');
  });
});
