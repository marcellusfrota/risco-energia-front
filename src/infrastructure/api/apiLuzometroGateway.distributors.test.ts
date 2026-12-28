// Respostas SINTÉTICAS no formato da API /v1, para testar os mapeadores das distribuidoras.
import { describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '../../application/errors.ts';
import { piratiningaPage } from '../../test/fixtures-distributors.ts';
import { createHttpClient } from '../http/httpClient.ts';
import { ApiLuzometroGateway } from './apiLuzometroGateway.ts';
import type { DistributorListDto, DistributorPageDto } from './dtoDistributors.ts';

const API = 'http://api.example';
const { code, name, header, series, character, dataQuality, cities, model } = piratiningaPage;

const pageDto = {
  code,
  name,
  header,
  series,
  character,
  dataQuality,
  cities: {
    meanHours: cities.meanHours,
    // A linha oculta vem com número, por engano: o mapeador não pode mostrá-lo.
    withSheet: cities.withSheet.map((c) => (c.hidden ? { ...c, hours: 3, ratio: 1.2, band: 'near' as const } : c)),
    withoutSheet: [{ code: '3599904', name: 'Indaiatuba', reason: 'incomplete_data' as const }],
  },
  model: { week: { model: 'J1D', criteria: model.week }, month: { model: 'J1D', criteria: model.month } },
} satisfies DistributorPageDto;

/** Como a API anterior manda: sem o campo das interrupções curtas. */
const previousPageDto = {
  ...pageDto,
  code: 'enel_sp',
  dataQuality: {
    ...dataQuality,
    byYear: [{ year: 2026, read: 10, nearDuplicates: 1, withoutSingleCircuit: 1, kept: 8, causesWithoutGroup: 0, repeatedCodes: 0 }],
  },
} satisfies DistributorPageDto;

const shortPageDto = {
  ...pageDto,
  code: 'edp_es',
  dataQuality: { ...dataQuality, byYear: dataQuality.byYear.map((y) => ({ ...y, shortSegments: 7 })) },
} satisfies DistributorPageDto;

const listDto = {
  dataUntil: '2026-10-31',
  items: [
    { code: 'enel_sp', name: 'Enel SP', customers: 9, circuits: 2, municipalitiesWithSheet: 1, municipalitiesWithoutSheet: 0 },
    { code: 'cpfl_piratininga', name: 'CPFL Piratininga', customers: 5, circuits: 1, municipalitiesWithSheet: 1, municipalitiesWithoutSheet: 1 },
  ],
} satisfies DistributorListDto;

const responses: Record<string, unknown> = {
  '/v1/states/sp/distributors': listDto,
  '/v1/states/sp/distributors/cpfl_piratininga': pageDto,
  '/v1/states/sp/distributors/enel_sp': previousPageDto,
  '/v1/states/es/distributors/edp_es': shortPageDto,
};

const fetchFn = vi.fn<typeof fetch>((input) => {
  const path = (input instanceof Request ? input.url : input.toString()).replace(API, '');
  const body = responses[path];
  return Promise.resolve(new Response(JSON.stringify(body ?? { error: { code: 'not_found', message: 'x' } }), { status: body ? 200 : 404 }));
});
const gateway = new ApiLuzometroGateway(createHttpClient({ baseUrl: API, fetchFn }), API);

describe('adaptador da API: distribuidoras', () => {
  it('pede a listagem e a página pelos caminhos da API', async () => {
    await gateway.listDistributors('sp');
    await gateway.getDistributor('sp', 'cpfl_piratininga');
    const paths = fetchFn.mock.calls.map(([input]) => (input instanceof Request ? input.url : input.toString()).replace(API, ''));
    expect(paths).toContain('/v1/states/sp/distributors');
    expect(paths).toContain('/v1/states/sp/distributors/cpfl_piratininga');
  });

  it('converte a página, com shareOver4h e as datas em ISO', async () => {
    const page = await gateway.getDistributor('sp', 'cpfl_piratininga');
    expect(page.state).toBe('sp');
    expect(page.character.duration?.shareOver4h).toBe(0.05);
    expect(page.dataQuality.snapshot).toBe('2026-12-14');
    expect(page.series).toEqual(piratiningaPage.series);
  });

  it('interrupções curtas: o número da API; nulo na API anterior, que não o manda', async () => {
    expect((await gateway.getDistributor('es', 'edp_es')).dataQuality.byYear.map((y) => y.shortSegments)).toEqual([7, 7, 7]);
    expect((await gateway.getDistributor('sp', 'enel_sp')).dataQuality.byYear.map((y) => y.shortSegments)).toEqual([null]);
  });

  it('cidade sem ficha ganha o estado e a distribuidora', async () => {
    const page = await gateway.getDistributor('sp', 'cpfl_piratininga');
    expect(page.cities.withoutSheet[0]).toEqual({
      code: '3599904', name: 'Indaiatuba', state: 'sp', distributors: ['cpfl_piratininga'], reason: 'incomplete_data',
    });
  });

  it('linha oculta nunca traz números, mesmo que a resposta traga', async () => {
    const page = await gateway.getDistributor('sp', 'cpfl_piratininga');
    expect(page.cities.withSheet[2]).toEqual({
      code: '3599903', name: 'Boituva', divided: false, hidden: true, hours: null, ratio: null, band: null,
    });
  });

  it('o modelo fica só com os critérios', async () => {
    const page = await gateway.getDistributor('sp', 'cpfl_piratininga');
    expect(page.model.month).toEqual(pageDto.model.month.criteria);
    expect(page.model.week).toEqual(pageDto.model.week.criteria);
  });

  it('a listagem sai em ordem alfabética', async () => {
    const list = await gateway.listDistributors('sp');
    expect(list.dataUntil).toBe('2026-10-31');
    expect(list.items.map((d) => d.name)).toEqual(['CPFL Piratininga', 'Enel SP']);
  });

  it('404 vira NotFoundError', async () => {
    await expect(gateway.listDistributors('ce')).rejects.toBeInstanceOf(NotFoundError);
    await expect(gateway.getDistributor('sp', 'enel_rj')).rejects.toBeInstanceOf(NotFoundError);
  });
});
