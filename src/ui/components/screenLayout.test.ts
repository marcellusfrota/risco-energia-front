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

  it('numa coluna só, o título começa junto com o cabeçalho e com a tabela embaixo dele (pedido de 2026-12-29)', () => {
    const oneColumn = [
      ['circuitos', true], ['produtos', true], ['dados', true], ['modelo', true], ['sobre', false], ['anos', false],
    ] as const;
    for (const [id, hasVisual] of oneColumn) {
      const text = classes(screenLayout(id, hasVisual).text);
      expect(text, id).toContain('w-full');
      expect(text, id).not.toContain('mx-auto');
      expect(text, id).not.toContain('justify-items-center');
      expect(text.filter((c) => c.startsWith('max-w-')), id).toEqual([]);
      expect(classes(screenLayout(id, hasVisual).content), id).not.toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
    }
  });

  it('numa coluna só, a linha dos parágrafos para em 60rem, para a leitura', () => {
    for (const id of ['circuitos', 'produtos', 'dados', 'modelo'] as const) {
      expect(classes(screenLayout(id, true).text), id).toContain('[&_p]:max-w-[60rem]');
    }
    expect(classes(screenLayout('sobre', false).text)).toContain('[&_p]:max-w-[60rem]');
    expect(classes(screenLayout('anos', true).text)).not.toContain('[&_p]:max-w-[60rem]');
  });

  it('a abertura da distribuidora é centralizada; os dados ficam numa coluna', () => {
    expect(classes(screenLayout('abertura', false).content)).toContain('text-center');
    expect(classes(screenLayout('dados', true).content)).toContain('wide:gap-8');
    expect(classes(screenLayout('dados', true).content)).not.toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
    expect(classes(screenLayout('anos', true).content)).toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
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
