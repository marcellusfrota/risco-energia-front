// Respostas SINTÉTICAS no formato da API /v1, para testar os mapeadores.
import { describe, expect, it, vi } from 'vitest';
import { UnexpectedResponseError } from '../../application/errors.ts';
import type { DayTable } from '../../domain/models/hourProfile.ts';
import { createHttpClient } from '../http/httpClient.ts';
import { ApiLuzometroGateway } from './apiLuzometroGateway.ts';
import type { MetaDto, MunicipalityDto, ShowcaseDto, StateDto } from './dto.ts';
import type { StateListDto, StateMunicipalityListDto } from './dtoStates.ts';

const API = 'http://api.example';
const chances = { week: 0.2, month: 0.5 };
const highlights = { peakMonth: 4, rainySeasonShare: 0.5, mainCause: 0 };
const season = { mean: 7, minimum: 4.8, maximum: 13.3, scenarios: { tipico: { central: 5.1, low: 4, high: 6.4 } }, elNinoRange: [3.3, 7.5] as [number, number] };
const place = {
  circuitCount: 2, customers: 900, hours: 10, interruptions: 5, chances,
  monthShares: Array<number>(12).fill(1 / 12), causeShares: [0.4, 0.3, 0.2, 0.1], season, highlights,
};
const dayTable = (value: number) => ({ weekday: [value], saturday: [value, 0], sunday: [0, value] }) satisfies DayTable;
const hourProfile = { hours: dayTable(0.2), outages: dayTable(0.1) };
const noSheet = { customers: null, hours: null, position: null, chances: null };

const responses: Record<string, unknown> = {
  '/v1/states': {
    items: [{ code: 'sp', abbreviation: 'SP', name: 'São Paulo', municipalityCount: 1, dataUntil: '2026-10-31' }],
  } satisfies StateListDto,
  '/v1/states/ce': {
    ...place, municipalityCount: 1, medianMunicipalityHours: 9, fewestHours: [], mostHours: [], hourProfile,
  } satisfies StateDto,
  '/v1/states/sp': {
    ...place, season: null, highlights: { ...highlights, rainySeasonShare: null },
    municipalityCount: 1, medianMunicipalityHours: 9, fewestHours: [], mostHours: [],
  } satisfies StateDto,
  '/v1/states/ce/municipalities': {
    items: [
      { code: '2304400', name: 'Fortaleza', distributors: ['enel_ce'], customers: 500, hours: 10, position: 1, chances, withoutSheet: null },
      { code: '2301406', name: 'Aratuba', distributors: ['enel_ce'], ...noSheet, withoutSheet: 'served_by_neighbors' },
    ],
  } satisfies StateMunicipalityListDto,
  // Contrato quebrado: cidade "com ficha" sem números.
  '/v1/states/sp/municipalities': {
    items: [{ code: '3550308', name: 'São Paulo', distributors: ['enel_sp'], ...noSheet, withoutSheet: null }],
  } satisfies StateMunicipalityListDto,
  '/v1/municipalities/2304400': {
    ...place, code: '2304400', name: 'Fortaleza', position: 1, state: 'ce', distributors: [{ code: 'enel_ce', name: 'Enel CE' }],
    duration: { records: 400, bandShares: [0.7, 0.2, 0.06, 0.04], coversNinetyPercentMinutes: 236, worstDayShare: 0.1 },
    restoration: { stepMinutes: 15, stillOut: [1, 0.5, 0.2] },
    yearComparison: { year: 2026, label: 'janeiro a outubro', monthsOut: [9], hours: 8.6, previousHours: 7 },
    monthlyHours: [{ month: '2025-11', hours: 0.412 }, { month: '2025-12', hours: 0 }],
    circuits: [{ code: 'X1', hidden: true, customers: null, hours: null, interruptions: null, relevantDays: null, chances: { week: null, month: null } }],
  } satisfies MunicipalityDto,
  '/v1/showcase': {
    products: [
      { title: 'Nobreak', store: 'Loja', url: 'https://loja.example/a', photoPath: '/v1/showcase/photos/a.webp', category: 'energia-de-reserva' },
      { title: 'Ruim', store: 'Loja', url: 'javascript:alert(1)', photoPath: '/v1/showcase/photos/b.webp', category: 'protecao' },
    ],
    categories: [
      { slug: 'energia-de-reserva', label: 'Energia de reserva' },
      { slug: 'protecao', label: 'Proteção dos aparelhos' },
    ],
    advertiserFormUrl: 'http://forms.example/sem-https',
  } satisfies ShowcaseDto,
  '/v1/states/sp/meta': {
    generatedLabel: 'g',
    forecast: {
      today: '2026-12-05', todayLabel: 't', weekStart: '2026-12-07', weekLabel: 'w', monthStart: '2027-01-01',
      monthLabel: 'm', dataUntil: '2026-10-31', dataUntilLabel: 'd', fitUntilLabel: 'f', finalTest: null,
    },
    sheet: {
      start: '2026-01-01', endExclusive: '2026-11-01', label: 'janeiro a outubro de 2026', withheldLabel: null,
      months: 9, excludedMonths: ['2026-09-01'], excludedLabel: 'setembro de 2026',
    },
    monthProfile: { years: 8, label: '2018 a 2025' },
    causes: [{ key: 'Outras', name: 'Outras causas', examples: 'e', origin: 'o' }],
    coverage: { municipalities: 1, circuits: 1, customers: 1, minCustomersPerCircuit: 50 },
    season: {
      year: 2027, referenceYears: [2019, 2026], useClimate: true, elNinoSeasons: 9, firstElNinoYear: 1983,
      referenceRainRange: [-0.18, 0.18],
      scenarios: [{ id: 'tipico', name: 'El Niño típico', rain: -0.2, temperature: 0.3, extrapolation: false, mechanisms: [{ name: 'raios', change: -0.1 }] }],
    },
    state: { code: 'sp', abbreviation: 'SP', name: 'São Paulo' },
    distributors: [{ code: 'edp_sp', name: 'EDP SP', notes: { week: [], month: [{ criterion: 'ece', value: 0.052, limit: 0.05 }] } }],
  } satisfies MetaDto,
};

const spMetaDto = responses['/v1/states/sp/meta'] as MetaDto;
// Resposta de antes do campo novo: `undefined` some no JSON.
responses['/v1/municipalities/2312908'] = { ...(responses['/v1/municipalities/2304400'] as MunicipalityDto), yearComparison: undefined, monthlyHours: undefined };
responses['/v1/states/es/meta'] = { ...spMetaDto, sheet: { ...spMetaDto.sheet, minimumMinutes: 3 } } satisfies MetaDto;

const fetchFn = vi.fn<typeof fetch>((input) => {
  const path = (input instanceof Request ? input.url : input.toString()).replace(API, '');
  const body = responses[path];
  return Promise.resolve(new Response(JSON.stringify(body ?? { error: { code: 'not_found', message: 'x' } }), { status: body ? 200 : 404 }));
});
const gateway = new ApiLuzometroGateway(createHttpClient({ baseUrl: API, fetchFn }), API);

describe('adaptador da API', () => {
  it('lista os estados com dados', async () => {
    expect(await gateway.listStates()).toEqual([
      { code: 'sp', abbreviation: 'SP', name: 'São Paulo', municipalityCount: 1, dataUntil: '2026-10-31' },
    ]);
  });

  it('o estado ganha o código e o nome da lista dos estados; fora do Ceará, sem quadra', async () => {
    const sp = await gateway.getState({ code: 'sp', name: 'São Paulo' });
    expect(sp).toMatchObject({ kind: 'state', code: 'sp', name: 'São Paulo', municipalityCount: 1, season: null });
    expect(sp.highlights.rainySeasonShare).toBeNull();
  });

  it('município com circuito oculto, quadra, estado e distribuidoras', async () => {
    const m = await gateway.getMunicipality('2304400');
    expect(m).toMatchObject({ kind: 'municipality', name: 'Fortaleza', position: 1, state: 'ce' });
    expect(m.distributors).toEqual([{ code: 'enel_ce', name: 'Enel CE' }]);
    expect(m.circuits[0]).toMatchObject({ hidden: true, hours: null });
    expect(m.season?.scenarios?.tipico?.central).toBe(5.1);
  });

  it('as horas em dois anos: as da API; nulas quando ela não manda', async () => {
    expect((await gateway.getMunicipality('2304400')).yearComparison).toEqual({
      year: 2026, label: 'janeiro a outubro', monthsOut: [9], hours: 8.6, previousHours: 7,
    });
    expect((await gateway.getMunicipality('2312908')).yearComparison).toBeNull();
  });

  it('traz as horas de cada mês, e a API anterior a elas responde sem o campo', async () => {
    expect((await gateway.getMunicipality('2304400')).monthlyHours).toEqual([
      { month: '2025-11', hours: 0.412 },
      { month: '2025-12', hours: 0 },
    ]);
    expect((await gateway.getMunicipality('2312908')).monthlyHours).toBeNull();
  });

  it('tempo de volta da luz: o da API; nulo quando ela não manda', async () => {
    expect((await gateway.getMunicipality('2304400')).duration).toEqual({
      records: 400, bandShares: [0.7, 0.2, 0.06, 0.04], coversNinetyPercentMinutes: 236, worstDayShare: 0.1,
    });
    expect((await gateway.getState({ code: 'sp', name: 'São Paulo' })).duration).toBeNull();
    expect((await gateway.getMunicipality('2304400')).restoration).toEqual({ stepMinutes: 15, stillOut: [1, 0.5, 0.2] });
    expect((await gateway.getState({ code: 'sp', name: 'São Paulo' })).restoration).toBeNull();
  });

  it('padrão de horário do estado: o da API; nulo quando ela não manda', async () => {
    expect((await gateway.getState({ code: 'ce', name: 'Ceará' })).hourProfile).toEqual(hourProfile);
    expect((await gateway.getState({ code: 'sp', name: 'São Paulo' })).hourProfile).toBeNull();
  });

  it('lista do estado: cidades com ficha e, à parte, as sem ficha com o motivo', async () => {
    const cities = await gateway.listMunicipalities('ce');
    expect(cities.withSheet).toEqual([{ code: '2304400', name: 'Fortaleza', customers: 500, hours: 10, position: 1, chances, distributors: ['enel_ce'], sun: null }]);
    expect(cities.withoutSheet).toEqual([
      { code: '2301406', name: 'Aratuba', state: 'ce', distributors: ['enel_ce'], reason: 'served_by_neighbors', sun: null },
    ]);
  });

  it('cidade com ficha sem números é erro de contrato, não zero', async () => {
    await expect(gateway.listMunicipalities('sp')).rejects.toBeInstanceOf(UnexpectedResponseError);
  });

  it('meta do estado: estado, meses de fora, notas e mecanismos em dicionário', async () => {
    const meta = await gateway.getMeta('sp');
    expect(meta.state).toEqual({ code: 'sp', abbreviation: 'SP', name: 'São Paulo' });
    expect(meta.sheet).toMatchObject({ months: 9, excludedMonths: ['2026-09-01'], excludedLabel: 'setembro de 2026' });
    expect(meta.distributors[0]?.notes.month).toEqual([{ criterion: 'ece', value: 0.052, limit: 0.05 }]);
    expect(meta.season?.scenarios[0]?.mechanisms).toEqual({ raios: -0.1 });
  });

  it('duração mínima: o valor da API; nula na API anterior, que não a manda', async () => {
    expect((await gateway.getMeta('sp')).sheet.minimumMinutes).toBeNull();
    expect((await gateway.getMeta('es')).sheet.minimumMinutes).toBe(3);
  });

  it('vitrine: foto com o endereço da API e só links https', async () => {
    const showcase = await gateway.getShowcase();
    expect(showcase.products).toEqual([
      {
        title: 'Nobreak', store: 'Loja', url: 'https://loja.example/a',
        photoUrl: 'http://api.example/v1/showcase/photos/a.webp', category: 'energia-de-reserva',
      },
    ]);
    // A categoria do link recusado some junto com ele.
    expect(showcase.categories).toEqual([{ slug: 'energia-de-reserva', label: 'Energia de reserva' }]);
    expect(showcase.advertiserFormUrl).toBeNull();
  });
});
