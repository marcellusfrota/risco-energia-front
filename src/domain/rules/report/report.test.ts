import { describe, expect, it } from 'vitest';
import { cacapava, saoPaulo, spMeta, spState } from '../../../test/fixtures-sp.ts';
import { piratiningaPage, piratiningaRecent } from '../../../test/fixtures-distributors.ts';
import { brasilia, dfMeta, dfState } from '../../../test/fixtures-df.ts';
import { ceReportMeta, ceReportState, sobral } from '../../../test/fixtures-report.ts';
import type { RecentComparison } from '../../models/distributorSeries.ts';
import { cityReport, type ReportInput } from './report.ts';

const base: ReportInput = {
  city: sobral, state: ceReportState, meta: ceReportMeta, alone: false, series: null, today: '2026-12-30',
};
const report = (change: Partial<ReportInput> = {}) => {
  const made = cityReport({ ...base, ...change });
  if (made === null) throw new Error('sem folha');
  return made;
};
/** A distribuidora da cidade sem comparação própria: os dois últimos anos completos são 2024 e 2025. */
const fullYears = piratiningaPage.series.years.map((y) => ({ ...y, missingMonths: [] as readonly string[] }));
const ofDistributor = (recent: RecentComparison | null, years = fullYears) =>
  report({ city: { ...sobral, yearComparison: null }, series: { years, recent } }).years;
const allText = (change: Partial<ReportInput> = {}) => JSON.stringify(report(change));

describe('Sobral, como no desenho', () => {
  const sheet = report();

  it('diz a cidade, o período, os consumidores e a distribuidora', () => {
    expect(sheet.title).toBe('Falta de luz em Sobral (CE)');
    expect(sheet.subtitle).toBe('Novembro de 2025 a outubro de 2026 · 91.187 consumidores · Enel CE');
  });

  it('traz as horas, a média do estado e a posição, contada do lado mais perto', () => {
    expect(sheet.figures).toEqual([
      { value: '8,9 horas', text: 'sem luz por consumidor' },
      { value: '13,4 horas', text: 'é a média do Ceará' },
      { value: '15ª cidade', text: 'com menos horas entre as 168 do Ceará com dados suficientes' },
    ]);
  });

  it('compara os dois anos nos mesmos meses, com a barra maior cheia', () => {
    expect(sheet.years).toEqual({
      title: 'Horas sem luz de janeiro a outubro',
      note: null,
      bars: [{ year: 2025, text: '7,0 horas', share: 7 / 8.6 }, { year: 2026, text: '8,6 horas', share: 1 }],
    });
  });

  it('lista as causas da maior para a menor e em quanto tempo a luz volta', () => {
    expect(sheet.causes).toEqual([
      { name: 'Problemas na própria rede', share: '53%' }, { name: 'Natureza', share: '34%' },
      { name: 'Ações de terceiros', share: '9%' }, { name: 'Outras causas', share: '5%' },
    ]);
    expect(sheet.back).toEqual([
      'Em 9 de cada 10 quedas, a luz voltou em até 3h17.',
      'Mês com mais horas sem luz, de 2018 a 2025: março.',
    ]);
  });

  it('mostra os três piores circuitos com 1.000 consumidores ou mais, acima da média da cidade', () => {
    expect(sheet.circuits).toEqual({
      kind: 'list',
      rows: [
        { code: 'SBC01L5', hours: '45,3', customers: '1.218' },
        { code: 'SBU01S7', hours: '13,7', customers: '8.262' },
        { code: 'CRC01C3', hours: '12,2', customers: '8.338' },
      ],
    });
  });

  it('avisa o que os números não são e quando a folha foi feita', () => {
    expect(sheet.footnote).toMatch(/dados públicos da ANEEL/);
    expect(sheet.footnote).toMatch(/Não são os indicadores oficiais \(DEC e FEC\)/);
    expect(sheet.footnote).toMatch(/não para um endereço/);
    expect(sheet.footnote).toMatch(/gerado em 30\/12\/2026/);
  });
});

describe('quando falta alguma coisa', () => {
  it('um circuito só: diz o código, sem lista', () => {
    expect(report({ city: { ...sobral, circuits: sobral.circuits.slice(0, 1) } }).circuits).toEqual({ kind: 'single', code: 'SBU01S7' });
  });

  it('nenhum circuito grande acima da média: sem lista; o oculto e o pequeno nunca entram', () => {
    expect(report({ city: { ...sobral, circuits: sobral.circuits.slice(2, 3).concat(sobral.circuits.slice(5)) } }).circuits).toEqual({ kind: 'none' });
    expect(allText()).not.toMatch(/SBX01|SBC01P9/);
  });

  it('sem comparação da cidade: a da distribuidora com mais consumidores nela, e diz por quê', () => {
    const city = { ...sobral, yearComparison: null, distributors: [{ code: 'cpfl_paulista', name: 'CPFL Paulista' }, { code: 'elektro', name: 'Neoenergia Elektro' }] };
    const { years, subtitle } = report({ city, series: piratiningaPage.series });
    expect(years?.title).toBe('Horas sem luz em toda a área da CPFL Paulista, de janeiro a outubro, sem setembro');
    expect(years?.note).toBe('Os dados não permitem comparar os dois anos só em Sobral.');
    expect(years?.bars.map((bar) => bar.year)).toEqual([2025, 2026]);
    expect(subtitle).toContain('CPFL Paulista e Neoenergia Elektro');
  });

  it('sem nenhuma das duas comparações, a folha sai sem essa parte', () => {
    const none = { ...piratiningaRecent, current: { ...piratiningaRecent.current, hours: null } };
    expect(report({ city: { ...sobral, yearComparison: null } }).years).toBeNull();
    expect(ofDistributor(none)).toBeNull();
  });

  it.each([
    ['um mês', { ...piratiningaRecent, year: 2026, label: 'janeiro', monthsOut: [] }],
    ['dois meses', { ...piratiningaRecent, label: 'janeiro a fevereiro', monthsOut: [] }],
    ['três com um sem dado', { ...piratiningaRecent, label: 'janeiro a março', monthsOut: [2] }],
    ['dados até dezembro', null],
  ])('%s do ano: a distribuidora compara os dois últimos anos completos', (_, recent) => {
    const years = ofDistributor(recent);
    expect(years?.title).toBe('Horas sem luz em toda a área da Enel CE, de janeiro a dezembro');
    expect(years?.bars.map((bar) => bar.year)).toEqual([2024, 2025]);
  });

  it('com três meses do ano, vale o ano; ano completo com mês sem dado não entra', () => {
    const march = { ...piratiningaRecent, label: 'janeiro a março', monthsOut: [] };
    expect(ofDistributor(march)?.bars.map((bar) => bar.year)).toEqual([2025, 2026]);
    const gap = fullYears.map((y) => (y.year === 2024 ? { ...y, missingMonths: ['2024-10-01'] } : y));
    expect(ofDistributor(null, gap)).toBeNull();
    expect(ofDistributor(null, fullYears.slice(-1))).toBeNull();
  });

  it('com a comparação da cidade, a da distribuidora não aparece', () => {
    expect(report({ series: piratiningaPage.series }).years?.note).toBeNull();
  });

  it('São Paulo: o período e a comparação dizem o mês que ficou fora', () => {
    const sheet = report({ city: saoPaulo, state: spState, meta: spMeta });
    expect(sheet.subtitle).toMatch(/^Janeiro a outubro de 2026, sem setembro de 2026 · /);
    expect(sheet.years?.title).toBe('Horas sem luz de janeiro a outubro, sem setembro');
    expect(sheet.figures[1]?.text).toBe('é a média do estado de São Paulo');
  });

  it('Distrito Federal: sem posição nem média do estado, e diz que é uma cidade só nos dados', () => {
    const sheet = report({ city: brasilia, state: dfState, meta: dfMeta, alone: true });
    expect(sheet.figures).toEqual([{ value: '5,8 horas', text: 'sem luz por consumidor' }]);
    expect(sheet.note).toMatch(/uma cidade só/);
    expect(report().note).toBeNull();
  });

  it('sem o tempo de volta da cidade, usa o do estado e diz', () => {
    const [first] = report({ city: { ...sobral, duration: null } }).back;
    expect(first).toBe('Em 9 de cada 10 quedas no Ceará, a luz voltou em até 4h48. Sobral teve poucas quedas registradas no período. Com tão poucas, o número não seria confiável.');
    expect(report({ city: { ...sobral, duration: null }, state: { ...ceReportState, duration: null } }).back).toHaveLength(1);
  });

  it.each([[45, '45 minutos'], [60, '1 hora'], [120, '2 horas'], [185, '3h05'], [1500, '25 horas']])('%i minutos: %s', (minutes, label) => {
    const duration = sobral.duration && { ...sobral.duration, coversNinetyPercentMinutes: minutes };
    expect(report({ city: { ...sobral, duration } }).back[0]).toBe(`Em 9 de cada 10 quedas, a luz voltou em até ${label}.`);
  });

  it('sem mês de pico, sem causa ou com horas zero, nenhuma linha vazia', () => {
    const highlights = { peakMonth: null, rainySeasonShare: null, mainCause: null };
    const empty = { ...sobral, hours: 0, causeShares: [0, 0, 0, 0], highlights, yearComparison: null, duration: null };
    const sheet = report({ city: empty, state: { ...ceReportState, duration: null } });
    expect(sheet.causes).toEqual([]);
    expect(sheet.back).toEqual([]);
    expect(JSON.stringify(sheet)).not.toMatch(/NaN|Infinity|undefined|—/);
  });

  it('cidade sem horas não tem folha', () => {
    expect(cityReport({ ...base, city: { ...sobral, hours: null } })).toBeNull();
  });
});

it('a folha não acusa nem fala do ano em que é lida', () => {
  const texts = [allText(), allText({ city: cacapava, state: spState, meta: spMeta, series: piratiningaPage.series }), allText({ city: brasilia, state: dfState, meta: dfMeta, alone: true })];
  for (const text of texts) expect(text).not.toMatch(/multa|culpa|descumpr|este ano|ano passado|próxima semana|quadra/i);
});
