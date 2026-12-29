import { describe, expect, it } from 'vitest';
import { METHOD, methodLine } from './method.ts';
import { solarSummary } from './staticSummary.ts';

describe('página pronta da calculadora', () => {
  const summary = solarSummary();
  const text = summary.paragraphs.join(' ');

  it('diz o que a calculadora faz e como, com as fontes, para quem lê sem abrir a ferramenta', () => {
    expect(summary.heading).toBe('Calculadora de energia solar');
    expect(summary.title).toBe('Calculadora de energia solar e baterias · Luzômetro');
    expect(summary.description.length).toBeLessThanOrEqual(165);
    for (const step of METHOD) expect(text).toContain(methodLine(step));
    expect(text).toContain('Consumo: a potência do aparelho vezes as horas de uso.');
    expect(text).toContain('Fontes: ANEEL, tarifas em vigor;');
    expect(text).toContain('A sua lista fica guardada só neste dispositivo e não é enviada.');
  });

  it('leva ao artigo, e não indica marca nem loja', () => {
    expect(summary.link).toEqual({ href: '/taxacao-do-sol', text: 'Entenda a taxação do sol' });
    expect(text).toContain('Não indicamos marca nem loja.');
  });
});
