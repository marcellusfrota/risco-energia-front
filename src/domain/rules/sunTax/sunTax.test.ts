import { describe, expect, it } from 'vitest';
import { enelCeTariff, enelSpTariff } from '../../../test/fixtures-solar.ts';
import type { Tariff } from '../../models/tariff.ts';
import { SUN_TAX_SECTIONS } from './sections.ts';
import { sunTaxSummary } from './staticSummary.ts';
import { sunTaxTable, yearShares } from './table.ts';
import { SUN_TAX_DISCLAIMER, SUN_TAX_SUMMARY } from './texts.ts';

const tariff = (full: number, compensated: number, wireB: number): Tariff => ({ ...enelCeTariff, full, compensated, wireB });
const enelCe = { code: 'enel_ce', name: 'Enel CE', tariff: enelCeTariff };
const enelSp = { code: 'enel_sp', name: 'Enel SP', tariff: enelSpTariff };
const TODAY = '2026-12-29';

const section = (id: string) => {
  const found = SUN_TAX_SECTIONS.find((s) => s.id === id);
  if (found === undefined) throw new Error(`Sem a parte ${id}`);
  return found;
};
const textOf = (id: string) => [...section(id).text, ...(section(id).list ?? [])].join(' ');

describe('o texto, conferido nas normas em 29/12/2026', () => {
  it('as sete partes, nesta ordem', () => {
    expect(SUN_TAX_SECTIONS.map(({ id }) => id)).toEqual([
      'cobrado', 'percentuais', 'encargo', 'distribuidoras', 'quem-ja-tinha', 'conta-minima', 'pagar-menos',
    ]);
  });

  it('começa dizendo que não é imposto e quando a cobrança começou', () => {
    expect(SUN_TAX_SUMMARY).toMatch(/^Não é um imposto sobre a luz do sol\..*2023.*2028.*janeiro de 2027/);
    expect(SUN_TAX_DISCLAIMER).toMatch(/29\/12\/2026.*Não é parecer jurídico/);
  });

  it('a parte cobrada por ano, da lei, e a regra que ainda não existe', () => {
    expect(yearShares()).toEqual([
      { year: '2023', share: '15%' }, { year: '2024', share: '30%' }, { year: '2025', share: '45%' },
      { year: '2026', share: '60%' }, { year: '2027', share: '75%' }, { year: '2028', share: '90%' },
      { year: '2029 em diante', share: 'ainda sem regra' },
    ]);
    expect(textOf('percentuais')).toMatch(/entre 8 de janeiro e 7 de julho de 2023.*2031/);
  });

  it('o encargo: 52,9% em 2027, criado em 2025, e como aparece na conta', () => {
    expect(textOf('encargo')).toMatch(/A partir de janeiro de 2027.*novembro de 2025.*52,9%.*pode mudar.*junho de 2027/);
  });

  it('quem já tinha painel: a data, o prazo até 2045 e o que tira o direito', () => {
    const text = textOf('quem-ja-tinha');
    expect(text).toMatch(/até 7 de janeiro de 2023.*31 de dezembro de 2045/);
    expect(text).toMatch(/contrato.*encerrado.*medidor.*sem avisar/);
    expect(text).toContain('Trocar o titular da conta não tira o direito.');
    expect(text).toMatch(/700 GWh.*Santa Maria/);
  });

  it('a conta mínima: 30, 50 ou 100 kWh, com o encargo somado', () => {
    expect(textOf('conta-minima')).toMatch(/30 kWh.*monofásica.*50 kWh.*bifásica.*100 kWh.*trifásica.*A partir de janeiro de 2027, o ECR se soma/);
  });

  it('toda parte que cita regra tem fonte oficial; nenhuma tem conselho de compra', () => {
    for (const { id, sources } of SUN_TAX_SECTIONS) {
      if (id === 'pagar-menos') continue;
      expect(sources.length, id).toBeGreaterThan(0);
      for (const { url } of sources) expect(url).toMatch(/^https:\/\/([a-z0-9-]+\.)*(gov\.br|elfsm\.com\.br)\//);
    }
    const all = SUN_TAX_SECTIONS.map(({ id }) => textOf(id)).join(' ').toLowerCase();
    for (const word of ['vale a pena', 'compre', 'garantid', 'com certeza']) expect(all).not.toContain(word);
  });
});

describe('a tabela por distribuidora', () => {
  it('por 100 kWh, com a conta de 2026 e a de 2027', () => {
    const table = sunTaxTable([enelSp, enelCe], TODAY);
    expect(table?.years).toEqual([2026, 2027]);
    expect(table?.rows.map(({ name }) => name)).toEqual(['Enel CE', 'Enel SP']);
    const [ceara] = table?.rows ?? [];
    expect(ceara?.without).toBeCloseTo(70.18, 1);
    expect(ceara?.costs[0]).toBeCloseTo(17.02, 1);
    expect(ceara?.costs[1]).toBeCloseTo(34.38, 1);
    expect(ceara?.saving).toBeCloseTo(0.51, 2);
    expect(table?.notes).toEqual(['Preços conferidos na ANEEL em 29/12/2026. Cada distribuidora muda o dela uma vez por ano.']);
  });

  // Energês, "ECR: o encargo que a GD II passa a pagar em 2027" (dezembro de 2026): a mesma conta, feita por terceiros.
  it.each([
    ['Cemig', tariff(0.90329, 0.62352, 0.26819), 42.458],
    ['Light', tariff(0.88056, 0.63667, 0.22535), 41.64],
  ])('repete o exemplo publicado da %s: R$ %d por 100 kWh em 2027, 53%% de economia', (_, t, expected) => {
    const [row] = sunTaxTable([{ code: 'x', name: 'X', tariff: t }], TODAY)?.rows ?? [];
    expect(row?.costs[1]).toBeCloseTo(expected, 1);
    expect(row?.saving).toBeCloseTo(0.53, 2);
  });

  it('em 2028 anda um ano e diz de quando é o percentual do encargo; de 2029 em diante, não há conta', () => {
    const next = sunTaxTable([enelCe], '2028-02-01');
    expect(next?.years).toEqual([2027, 2028]);
    expect(next?.notes.join(' ')).toMatch(/percentual do ECR de 2028 ainda não estava publicado.*2027/);
    expect(sunTaxTable([enelCe], '2027-12-31')?.years).toEqual([2026, 2027]);
    expect(sunTaxTable([enelCe], '2029-01-01')).toBeNull();
  });

  it('distribuidora sem preço fica de fora, a repetida entra uma vez, e preço vencido é avisado', () => {
    const table = sunTaxTable([enelCe, enelCe, { code: 'y', name: 'Sem preço', tariff: null }, enelSp], '2027-05-01');
    expect(table?.rows.map(({ code }) => code)).toEqual(['enel_ce', 'enel_sp']);
    expect(table?.notes.join(' ')).toContain('O preço da Enel CE já venceu, e o novo ainda não chegou aqui.');
  });
});

describe('a página pronta para a busca', () => {
  it('traz o texto, os percentuais e os valores de cada distribuidora', () => {
    const { title, description, paragraphs, link } = sunTaxSummary([enelCe, enelSp], TODAY);
    expect(title).toBe('Taxação do sol: o que é e quanto pesa na conta · Luzômetro');
    expect(description.length).toBeLessThanOrEqual(180);
    const all = paragraphs.join('\n');
    expect(all).toContain('2026: 60%');
    expect(all).toContain('Enel CE: R$ 70,18 sem painel, R$ 17,02 em 2026 e R$ 34,38 em 2027.');
    expect(all).toContain('31 de dezembro de 2045');
    expect(link.href).toBe('/calculadora-solar');
  });

  it('de 2029 em diante, sai sem os valores e diz por quê', () => {
    const all = sunTaxSummary([enelCe], '2029-01-01').paragraphs.join('\n');
    expect(all).not.toContain('R$ 70,18');
    expect(all).toContain('ainda não foi definida');
  });
});
