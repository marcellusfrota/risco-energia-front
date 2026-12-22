import { describe, expect, it } from 'vitest';
import { screenLayout } from './screenLayout.ts';

const classes = (value: string) => value.split(/\s+/).filter(Boolean);

describe('disposição das telas', () => {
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

  it('a abertura da distribuidora é centralizada; as cidades e os dados ficam numa coluna', () => {
    expect(classes(screenLayout('abertura', false).content)).toContain('text-center');
    expect(classes(screenLayout('cidades', true).content)).toContain('wide:gap-8');
    expect(classes(screenLayout('dados', true).content)).not.toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
    expect(classes(screenLayout('anos', true).content)).toContain('wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]');
  });

  it('a nota de rodapé da tela ocupa a linha inteira, abaixo das colunas', () => {
    expect(classes(screenLayout('quadra', true).footnote)).toContain('wide:col-span-full');
  });
});
