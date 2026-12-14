// Respostas SINTÉTICAS no formato da API /v1, para testar os mapeadores.
import { describe, expect, it, vi } from 'vitest';
import { createHttpClient } from '../http/httpClient.ts';
import { ApiLuzometroGateway } from './apiLuzometroGateway.ts';
import type { MetaDto, MunicipalityDto, ShowcaseDto, StateDto } from './dto.ts';

const API = 'http://api.example';
const highlights = { peakMonth: 4, rainySeasonShare: 0.5, mainCause: 0 };
const season = { mean: 7, minimum: 4.8, maximum: 13.3, scenarios: { tipico: { central: 5.1, low: 4, high: 6.4 } }, elNinoRange: [3.3, 7.5] as [number, number] };
const place = {
  circuitCount: 2, customers: 900, hours: 10, interruptions: 5, chances: { week: 0.2, month: 0.5 },
  monthShares: Array<number>(12).fill(1 / 12), causeShares: [0.4, 0.3, 0.2, 0.1], season, highlights,
};

const responses: Record<string, unknown> = {
  '/v1/state': { ...place, municipalityCount: 2, medianMunicipalityHours: 9, fewestHours: [], mostHours: [] } satisfies StateDto,
  '/v1/municipalities': { items: [{ code: '2304400', name: 'Fortaleza', customers: 500, hours: 10, position: 1, chances: { week: 0.2, month: 0.5 } }] },
  '/v1/municipalities/2304400': {
    ...place, code: '2304400', name: 'Fortaleza', position: 1,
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
  '/v1/meta': {
    generatedLabel: 'g', notice: 'n',
    forecast: {
      today: '2026-12-05', todayLabel: 't', weekStart: '2026-12-07', weekLabel: 'w', monthStart: '2027-01-01',
      monthLabel: 'm', dataUntil: '2026-09-30', dataUntilLabel: 'd', fitUntilLabel: 'f', finalTest: null,
    },
    sheet: { start: '2025-10-01', endExclusive: '2026-10-01', label: 's', withheldLabel: null },
    monthProfile: { years: 7, label: 'p' },
    causes: [{ key: 'Outras', name: 'Outras causas', examples: 'e', origin: 'o' }],
    coverage: { municipalities: 1, circuits: 1, customers: 1, minCustomersPerCircuit: 50 },
    season: {
      year: 2027, referenceYears: [2019, 2026], useClimate: true, elNinoSeasons: 9, firstElNinoYear: 1983,
      referenceRainRange: [-0.18, 0.18],
      scenarios: [{ id: 'tipico', name: 'El Niño típico', rain: -0.2, temperature: 0.3, extrapolation: false, mechanisms: [{ name: 'raios', change: -0.1 }] }],
    },
  } satisfies MetaDto,
};

const fetchFn = vi.fn<typeof fetch>((input) => {
  const path = (input instanceof Request ? input.url : input.toString()).replace(API, '');
  const body = responses[path];
  return Promise.resolve(new Response(JSON.stringify(body ?? { error: { code: 'not_found', message: 'x' } }), { status: body ? 200 : 404 }));
});
const gateway = new ApiLuzometroGateway(createHttpClient({ baseUrl: API, fetchFn }), API);

describe('adaptador da API', () => {
  it('o estado ganha o código e o nome da v1', async () => {
    expect(await gateway.getState()).toMatchObject({ kind: 'state', code: 'ce', name: 'Ceará', municipalityCount: 2 });
  });

  it('município com circuito oculto e quadra', async () => {
    const m = await gateway.getMunicipality('2304400');
    expect(m).toMatchObject({ kind: 'municipality', name: 'Fortaleza', position: 1 });
    expect(m.circuits[0]).toMatchObject({ hidden: true, hours: null });
    expect(m.season?.scenarios?.tipico?.central).toBe(5.1);
  });

  it('lista de cidades', async () => {
    expect(await gateway.listMunicipalities()).toHaveLength(1);
  });

  it('mecanismos viram dicionário', async () => {
    const meta = await gateway.getMeta();
    expect(meta.season?.scenarios[0]?.mechanisms).toEqual({ raios: -0.1 });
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
