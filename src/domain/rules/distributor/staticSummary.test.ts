import { describe, expect, it } from 'vitest';
import { brasilia, dfDistributors, neoenergiaBrasiliaPage } from '../../../test/fixtures-df.ts';
import { ceDistributors, enelCePage, spDistributors } from '../../../test/fixtures-distributors.ts';
import { DISTRIBUTOR_NOTICE, openingParagraphs } from './opening.ts';
import { recentSentences } from './series.ts';
import { distributorSummary, distributorsSummary } from './staticSummary.ts';

const CE = { code: 'ce', abbreviation: 'CE', name: 'Ceará' };
const DF = { code: 'df', abbreviation: 'DF', name: 'Distrito Federal' };
const SP = { code: 'sp', abbreviation: 'SP', name: 'São Paulo' };

describe('resumo estático da distribuidora', () => {
  it('título e descrição da página da distribuidora', () => {
    const summary = distributorSummary(enelCePage, CE);
    expect(summary.title).toBe('Enel CE: interrupções de energia no Ceará · Luzômetro');
    expect(summary.description).toBe(
      'Enel CE no Ceará: como o serviço mudou desde 2018, quanto duram as interrupções, as 184 cidades atendidas e a qualidade dos dados abertos. Estimativas com dados públicos da ANEEL.',
    );
    expect(summary.heading).toBe('Enel CE: interrupções de energia no Ceará');
    expect(summary.link).toEqual({ href: '/estado/ceara', text: 'Ver as cidades do Ceará no Luzômetro' });
    expect(summary.paragraphs).toEqual(expect.arrayContaining([...recentSentences(enelCePage.series.recent), openingParagraphs(enelCePage, CE)[0], DISTRIBUTOR_NOTICE]));
  });

  it('única cidade do estado: "a cidade atendida" e o link para a página dela', () => {
    const summary = distributorSummary(neoenergiaBrasiliaPage, DF, brasilia);
    expect(summary.description).toContain('quanto duram as interrupções, a cidade atendida e a qualidade dos dados abertos.');
    const link = { href: '/cidade/brasilia', text: 'Ver a página de Brasília no Luzômetro' };
    expect(summary.link).toEqual(link);
    expect(distributorsSummary(dfDistributors, DF, brasilia).link).toEqual(link);
  });

  it('listagem', () => {
    const sp = distributorsSummary(spDistributors, SP);
    expect(sp.title).toBe('Distribuidoras de energia do estado de São Paulo · Luzômetro');
    expect(sp.description).toBe('As distribuidoras do estado de São Paulo no Luzômetro: CPFL Piratininga e Enel SP. Estimativas com dados públicos da ANEEL.');
    expect(sp.heading).toBe('As distribuidoras do estado de São Paulo');
    expect(sp.paragraphs).toEqual(['CPFL Piratininga e Enel SP.', DISTRIBUTOR_NOTICE]);
    expect(sp.link).toEqual({ href: '/estado/sao-paulo', text: 'Ver as cidades do estado de São Paulo no Luzômetro' });
    const ce = distributorsSummary(ceDistributors, CE);
    expect(ce.title).toBe('Distribuidora de energia do Ceará · Luzômetro');
    expect(ce.description).toBe('A distribuidora do Ceará no Luzômetro: Enel CE. Estimativas com dados públicos da ANEEL.');
  });
});
