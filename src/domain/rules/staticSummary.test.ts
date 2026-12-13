import { describe, expect, it } from 'vitest';
import { fortaleza, meta, state } from '../../test/fixtures.ts';
import { staticSummary } from './staticSummary.ts';

describe('resumo da página estática', () => {
  it('município: horas, interrupções, posição, mês, causa, período e aviso, sem a chance', () => {
    const summary = staticSummary(fortaleza, meta);
    expect(summary.title).toBe('Falta de energia em Fortaleza (CE) · Luzômetro');
    expect(summary.heading).toBe('Falta de energia em Fortaleza');
    expect(summary.description).toBe(
      'Em Fortaleza, cada consumidor ficou em média 20,0 horas sem energia de outubro de 2025 a setembro de 2026. ' +
        'Posição no estado, meses e causas mais comuns, com dados públicos da ANEEL.',
    );
    expect(summary.paragraphs).toEqual([
      'De outubro de 2025 a setembro de 2026, cada consumidor de Fortaleza ficou em média 20,0 horas sem energia, em 8,4 interrupções.',
      'Fortaleza é a 1ª cidade com mais horas sem energia entre os 3 municípios do Ceará com dados.',
      'Abril é o mês em que a energia mais falta. Na quadra chuvosa, de fevereiro a maio, ficam 57% das horas sem energia do ano.',
      'A maior parte das horas sem energia (60%) veio da natureza: chuva, raios, vento e árvores.',
      'A chance de uma interrupção relevante na próxima semana e no próximo mês é calculada todo dia e aparece na página interativa.',
      meta.notice,
    ]);
    expect(summary.paragraphs.join(' ')).not.toMatch(/40%|70%/);
  });

  it('estado: sem a posição, com "do Ceará"', () => {
    const summary = staticSummary(state, meta);
    expect(summary.title).toBe('Falta de energia no Ceará · Luzômetro');
    expect(summary.heading).toBe('Falta de energia no Ceará');
    expect(summary.paragraphs[0]).toBe(
      'De outubro de 2025 a setembro de 2026, cada consumidor do Ceará ficou em média 14,0 horas sem energia, em 7,2 interrupções.',
    );
    expect(summary.paragraphs.some((p) => p.includes('cidade com'))).toBe(false);
  });

  it('sem registros suficientes, não inventa números', () => {
    const empty = { ...fortaleza, hours: null, interruptions: null, highlights: { peakMonth: null, rainySeasonShare: 0, mainCause: null } };
    const summary = staticSummary(empty, meta);
    expect(summary.paragraphs[0]).toBe('Ainda não há registros suficientes para calcular as horas sem energia de Fortaleza neste período.');
    expect(summary.description).toBe(
      'Falta de energia em Fortaleza: posição no estado, meses e causas mais comuns, com dados públicos da ANEEL.',
    );
    expect(summary.paragraphs.some((p) => p.includes('mês em que'))).toBe(false);
    expect(summary.paragraphs.some((p) => p.includes('veio'))).toBe(false);
  });
});
