import { describe, expect, it } from 'vitest';
import { fortaleza, meta, state } from '../../test/fixtures.ts';
import { brasilia, dfMeta } from '../../test/fixtures-df.ts';
import { campinas, holambra, saoPaulo, spMeta, spState } from '../../test/fixtures-sp.ts';
import { ESTIMATE_NOTICE } from './estimates.ts';
import { staticSummary } from './staticSummary.ts';
import { withoutSheetSummary } from './staticSummaryWithoutSheet.ts';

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
      'Fortaleza é a 1ª cidade com mais horas sem energia entre as 3 cidades do Ceará com ficha própria.',
      'Abril é o mês em que a energia mais falta. Na quadra chuvosa, de fevereiro a maio, ficam 57% das horas sem energia do ano.',
      'A maior parte das horas sem energia (60%) veio da natureza: chuva, raios, vento e árvores.',
      'A chance de uma interrupção relevante na próxima semana e no próximo mês é recalculada toda semana e aparece na página interativa.',
      ESTIMATE_NOTICE,
    ]);
    expect(summary.paragraphs.join(' ')).not.toMatch(/40%|70%/);
    expect(summary.link).toEqual({ href: '/estado/ceara', text: 'Ver as outras cidades do Ceará no Luzômetro' });
  });

  it('estado: sem a posição, com "do Ceará", e o link para a busca', () => {
    const summary = staticSummary(state, meta);
    expect(summary.title).toBe('Falta de energia no Ceará · Luzômetro');
    expect(summary.heading).toBe('Falta de energia no Ceará');
    expect(summary.paragraphs[0]).toBe(
      'De outubro de 2025 a setembro de 2026, cada consumidor do Ceará ficou em média 14,0 horas sem energia, em 7,2 interrupções.',
    );
    expect(summary.paragraphs.some((p) => p.includes('cidade com'))).toBe(false);
    expect(summary.link).toEqual({ href: '/', text: 'Buscar outra cidade no Luzômetro' });
  });

  it('estado de São Paulo: período com o mês de fora e sem a quadra chuvosa', () => {
    const summary = staticSummary(spState, spMeta);
    expect(summary.title).toBe('Falta de energia no estado de São Paulo · Luzômetro');
    expect(summary.heading).toBe('Falta de energia no estado de São Paulo');
    expect(summary.description).toBe(
      'No estado de São Paulo, cada consumidor ficou em média 5,4 horas sem energia de janeiro a outubro de 2026, ' +
        'sem setembro de 2026. Posição no estado, meses e causas mais comuns, com dados públicos da ANEEL.',
    );
    expect(summary.paragraphs.slice(0, 2)).toEqual([
      'De janeiro a outubro de 2026, sem setembro de 2026, cada consumidor do estado de São Paulo ficou em média ' +
        '5,4 horas sem energia, em 3,1 interrupções.',
      'Outubro é o mês em que a energia mais falta.',
    ]);
    expect(summary.paragraphs.join(' ')).not.toMatch(/quadra/);
  });

  it('cidade de São Paulo: sigla no título, posição entre as cidades com ficha e link para o estado', () => {
    const summary = staticSummary(saoPaulo, spMeta);
    expect(summary.title).toBe('Falta de energia em São Paulo (SP) · Luzômetro');
    expect(summary.paragraphs[1]).toBe(
      'São Paulo é a 1ª cidade com menos horas sem energia entre as 2 cidades do estado de São Paulo com ficha própria.',
    );
    expect(summary.link).toEqual({
      href: '/estado/sao-paulo',
      text: 'Ver as outras cidades do estado de São Paulo no Luzômetro',
    });
  });

  it('única cidade do estado: a frase do Distrito Federal no lugar da posição, e o link para a busca', () => {
    const summary = staticSummary(brasilia, dfMeta, { sole: true });
    expect(summary.title).toBe('Falta de energia em Brasília (DF) · Luzômetro');
    expect(summary.description).toBe(
      'Em Brasília, cada consumidor ficou em média 5,8 horas sem energia de novembro de 2025 a outubro de 2026. ' +
        'Meses e causas mais comuns, com dados públicos da ANEEL.',
    );
    expect(summary.paragraphs[1]).toBe(
      'Os dados tratam o Distrito Federal como uma cidade só. Taguatinga, Ceilândia e as outras regiões entram no mesmo número.',
    );
    expect(summary.paragraphs.join(' ')).not.toMatch(/ª cidade|ficha própria/);
    expect(summary.link).toEqual({ href: '/', text: 'Buscar outra cidade no Luzômetro' });
    expect(staticSummary({ ...brasilia, hours: null }, dfMeta, { sole: true }).description).toBe(
      'Falta de energia em Brasília: meses e causas mais comuns, com dados públicos da ANEEL.',
    );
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

describe('resumo da cidade sem ficha', () => {
  it('motivo, distribuidora e link para a ficha do estado', () => {
    const summary = withoutSheetSummary(campinas, spMeta);
    expect(summary.title).toBe('Falta de energia em Campinas (SP) · Luzômetro');
    expect(summary.heading).toBe('Campinas (SP) não tem ficha própria');
    expect(summary.description).toBe(
      'Campinas (SP) não tem ficha própria no Luzômetro (dados incompletos). ' +
        'Veja a ficha do estado de São Paulo, com dados públicos da ANEEL.',
    );
    expect(summary.paragraphs[0]).toBe('Distribuidora: CPFL Paulista');
    expect(summary.paragraphs[1]).toMatch(/^Parte das interrupções registradas em Campinas/);
    expect(summary.paragraphs.at(-1)).toBe(ESTIMATE_NOTICE);
    expect(summary.link).toEqual({ href: '/estado/sao-paulo', text: 'Ver a ficha do estado de São Paulo no Luzômetro' });
  });

  it('sem distribuidora (Holambra), só o motivo e o aviso', () => {
    expect(withoutSheetSummary(holambra, spMeta).paragraphs).toEqual([
      'O arquivo de interrupções que a ANEEL publica para 2026 não tem nenhum registro de Holambra.',
      ESTIMATE_NOTICE,
    ]);
  });
});
