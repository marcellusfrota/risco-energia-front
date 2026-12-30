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

  it('leva à calculadora, ao artigo, à conta do negócio e às páginas para empresas e para prefeituras, também na página estática', () => {
    const found = PROJECT_SECTIONS.find((s) => s.title === 'O que você encontra aqui');
    expect(found?.links?.map((l) => l.href)).toEqual(['#calculadora-solar', '#taxacao-do-sol', '#prepare-seu-negocio', '#empresas', '#prefeituras']);
    expect(projectSummary().links).toEqual([
      { href: '/calculadora-solar', text: 'Calculadora de energia solar' },
      { href: '/taxacao-do-sol', text: 'Taxação do sol' },
      { href: '/prepare-seu-negocio', text: 'Prepare seu negócio' },
      { href: '/empresas', text: 'Para empresas' },
      { href: '/prefeituras', text: 'Para prefeituras' },
    ]);
  });

  it('separa a estimativa do indicador oficial e do aviso, e diz o atraso dos dados', () => {
    expect(text).toMatch(/são estimativas\. Não são os indicadores oficiais nem um aviso de que vai faltar luz/);
    expect(text).toMatch(/cerca de dois meses de atraso/);
  });

  it('cita as fontes de clima e as da calculadora, além da ANEEL', () => {
    const sources = PROJECT_SECTIONS.find((s) => s.title === 'De onde vêm os números')?.text.join(' ');
    expect(sources).toMatch(/ANEEL/);
    expect(sources).toMatch(/FUNCEME/);
    expect(sources).toMatch(/NOAA/);
    expect(sources).toMatch(/calculadora de energia solar[^.]*Inmetro/);
    expect(sources).toMatch(/NASA/);
  });

  // A licença deixa ler e usar, mas não vender: não é "código aberto" no sentido comum do termo.
  it('diz que o código está publicado, sem chamar de aberto', () => {
    expect(text).toMatch(/O código está publicado/);
    expect(text).not.toMatch(/código (é )?aberto|open source/i);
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
