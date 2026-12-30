import { describe, expect, it } from 'vitest';
import { businessSummary } from './staticSummary.ts';

describe('página pronta de "Prepare seu negócio"', () => {
  const summary = businessSummary();
  const text = summary.paragraphs.join(' ');

  it('diz o que a pessoa informa, o que recebe e como a conta é feita', () => {
    expect(summary.heading).toBe('Prepare seu negócio para a falta de luz');
    expect(summary.title).toBe('Prepare seu negócio para a falta de luz · Luzômetro');
    expect(summary.description.length).toBeLessThanOrEqual(160);
    expect(text).toMatch(/horas de gerador ou bateria/);
    expect(text).toMatch(/cidade, as vendas do mês e o horário/);
    expect(text).toMatch(/9 de cada 10 quedas/);
    expect(text).toContain('nada do que você digita é guardado nem enviado');
  });

  it('é estimativa da cidade, sem marca nem loja, e leva à página para empresas', () => {
    expect(text).toMatch(/estimativa/);
    expect(text).toMatch(/não para um endereço/);
    expect(text).toContain('Não indicamos marca nem loja.');
    expect(summary.link).toEqual({ href: '/empresas', text: 'Para empresas' });
  });
});
