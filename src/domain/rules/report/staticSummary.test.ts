import { describe, expect, it } from 'vitest';
import { guidesByState } from '../outage/byState.ts';
import { reportSummary } from './staticSummary.ts';
import { REPORT_LEAD } from './texts.ts';

describe('página pronta do Relatório do município', () => {
  const summary = reportSummary();
  const text = summary.paragraphs.join(' ');

  it('diz o que é, o que a folha traz e onde há dados', () => {
    expect(summary.heading).toBe('Relatório do município');
    expect(summary.title).toBe('Relatório do município sobre a falta de luz · Luzômetro');
    expect(summary.description.length).toBeLessThanOrEqual(160);
    expect(text).toContain(REPORT_LEAD);
    expect(text).toMatch(/imprimir ou salvar em PDF/);
    for (const state of guidesByState()) expect(text).toContain(state.name);
  });

  it('avisa que não é indicador oficial nem número de um endereço, e leva à página das prefeituras', () => {
    expect(text).toMatch(/Não são os indicadores oficiais \(DEC e FEC\)/);
    expect(text).toMatch(/não para um endereço/);
    expect(summary.link).toEqual({ href: '/prefeituras', text: 'Para prefeituras' });
  });

  it('pergunta, não acusa', () => {
    expect(`${summary.description} ${text}`).not.toMatch(/multa|culpa|descumpr|cobrar/i);
  });
});
