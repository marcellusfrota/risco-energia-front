import { describe, expect, it } from 'vitest';
import { DISTRIBUTOR_SCREEN_IDS } from '../../domain/rules/distributor/screens.ts';
import { SCREEN_IDS } from '../../domain/rules/screens.ts';
import { screenLayout } from './screenLayout.ts';

const classes = (value: string) => value.split(/\s+/).filter(Boolean);

describe('disposição das telas', () => {
  it('toda tela começa e termina com o cabeçalho e o rodapé, sem recuo só dela', () => {
    for (const id of [...SCREEN_IDS, ...DISTRIBUTOR_SCREEN_IDS]) {
      const { section, content } = screenLayout(id, true);
      expect(classes(content), id).toEqual(expect.arrayContaining(['mx-auto', 'w-full', 'max-w-site']));
      expect(classes(section), id).toContain('px-page');
      expect(section, id).not.toMatch(/\bp[lr]-/);
    }
  });

  it('a quadra divide a tela ao meio, com as colunas alinhadas pelo topo', () => {
    const content = classes(screenLayout('quadra', true).content);
    expect(content).toContain('wide:grid-cols-2');
    expect(content).toContain('wide:items-start');
    expect(content).not.toContain('wide:items-center');
  });

  it('meses continua com o texto menor que o gráfico, centrado na vertical', () => {
    const content = classes(screenLayout('meses', true).content);
    expect(content).toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
    expect(content).toContain('wide:items-center');
  });

  it('o F.A.Q. fica numa coluna centralizada, com o texto alinhado à esquerda', () => {
    const text = classes(screenLayout('sobre', false).text);
    expect(text).toEqual(expect.arrayContaining(['mx-auto', 'w-full', 'max-w-[60rem]']));
    expect(text).not.toContain('justify-items-center');
  });

  it('a abertura da distribuidora é centralizada; os dados ficam numa coluna', () => {
    expect(classes(screenLayout('abertura', false).content)).toContain('text-center');
    expect(classes(screenLayout('dados', true).content)).toContain('wide:gap-8');
    expect(classes(screenLayout('dados', true).content)).not.toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
    expect(classes(screenLayout('anos', true).content)).toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
  });

  it('tela de uma coluna só: o texto fica num bloco centralizado, alinhado à esquerda (QA de 2026-12-22)', () => {
    for (const [id, hasVisual] of [['dados', true], ['modelo', true], ['circuitos', true], ['produtos', true], ['anos', false]] as const) {
      const text = classes(screenLayout(id, hasVisual).text);
      expect(text, id).toEqual(expect.arrayContaining(['mx-auto', 'w-full']));
      expect(text, id).not.toContain('justify-items-center');
      expect(classes(screenLayout(id, hasVisual).content), id).not.toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
    }
  });

  it('com o visual embaixo, o cabeçalho tem a largura do F.A.Q., e os parágrafos a acompanham (2ª rodada do QA)', () => {
    for (const id of ['dados', 'modelo', 'circuitos', 'produtos'] as const) {
      expect(classes(screenLayout(id, true).text), id).toEqual(expect.arrayContaining(['max-w-[60rem]', '[&_p]:max-w-none']));
    }
    expect(classes(screenLayout('anos', false).text)).toContain('max-w-[40rem]');
    expect(classes(screenLayout('anos', false).text)).not.toContain('[&_p]:max-w-none');
  });

  it('a duração da distribuidora é centralizada, como a abertura (2ª rodada do QA)', () => {
    expect(classes(screenLayout('duracao', false).content)).toContain('text-center');
    expect(classes(screenLayout('duracao', false).text)).toContain('justify-items-center');
  });

  it('com o visual ao lado, o texto continua à esquerda da coluna dele', () => {
    expect(classes(screenLayout('anos', true).text)).not.toContain('mx-auto');
    expect(classes(screenLayout('quadra', true).text)).not.toContain('mx-auto');
  });

  it('o modelo da distribuidora fica numa coluna: o texto em cima, as tabelas embaixo', () => {
    expect(classes(screenLayout('modelo', true).content)).toContain('wide:gap-8');
  });

  it('a nota de rodapé da tela ocupa a linha inteira, abaixo das colunas', () => {
    expect(classes(screenLayout('quadra', true).footnote)).toContain('wide:col-span-full');
  });
});
