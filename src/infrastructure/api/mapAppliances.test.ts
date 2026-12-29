// Respostas SINTÉTICAS no formato da API /v1, para testar o que a calculadora de energia solar lê.
import { describe, expect, it, vi } from 'vitest';
import { DataUnavailableError, NotFoundError } from '../../application/errors.ts';
import { appliances, enelCeTariff, fortalezaSun, fridgeModels } from '../../test/fixtures-solar.ts';
import { createHttpClient } from '../http/httpClient.ts';
import { ApiLuzometroGateway } from './apiLuzometroGateway.ts';

const API = 'http://api.example';
const city = { code: '2304400', name: 'Fortaleza', distributors: ['enel_ce'], customers: 5, hours: 1, position: 1, chances: { week: 0.1, month: 0.2 }, withoutSheet: null };
const noSheet = { customers: null, hours: null, position: null, chances: null, withoutSheet: 'served_by_neighbors' };
const distributor = { code: 'enel_ce', name: 'Enel CE', customers: 9, circuits: 2, municipalitiesWithSheet: 1, municipalitiesWithoutSheet: 0 };

const responses: Record<string, unknown> = {
  '/v1/appliances': appliances,
  '/v1/appliances/geladeira/models': {
    group: 'geladeira', unit: 'kwh_month', items: fridgeModels.items.map((m) => [m.brand, m.model, m.size, m.value]),
  },
  '/v1/states/ce/distributors': { dataUntil: '2026-10-31', items: [{ ...distributor, tariff: enelCeTariff }] },
  '/v1/states/sp/distributors': { dataUntil: '2026-10-31', items: [distributor] },
  '/v1/states/ce/municipalities': {
    items: [
      { ...city, sun: fortalezaSun },
      { ...city, code: '2301406', name: 'Aratuba', ...noSheet, sun: { year: 5.1, worstMonth: 4.2 } },
      { ...city, code: '2300101', name: 'Abaiara', sun: null },
    ],
  },
  '/v1/states/sp/municipalities': { items: [city] },
};
const fetchFn = vi.fn<typeof fetch>((input) => {
  const path = (input instanceof Request ? input.url : input.toString()).replace(API, '');
  if (path.includes('fora-do-ar')) {
    return Promise.resolve(new Response(JSON.stringify({ error: { code: 'appliances_unavailable', message: 'x' } }), { status: 503 }));
  }
  const body = responses[path];
  return Promise.resolve(new Response(JSON.stringify(body ?? { error: { code: 'appliance_group_not_found', message: 'x' } }), { status: body ? 200 : 404 }));
});
const gateway = new ApiLuzometroGateway(createHttpClient({ baseUrl: API, fetchFn }), API);

describe('adaptador da API: calculadora de energia solar', () => {
  it('os tipos de aparelho, com as fontes e os grupos', async () => {
    expect(await gateway.listAppliances()).toEqual(appliances);
  });

  it('os modelos chegam em linhas e viram objetos', async () => {
    expect(await gateway.listApplianceModels('geladeira')).toEqual(fridgeModels);
  });

  it('o preço do kWh vem com a distribuidora; a API anterior não o manda', async () => {
    expect((await gateway.listDistributors('ce')).items[0]?.tariff).toEqual(enelCeTariff);
    expect((await gateway.listDistributors('sp')).items[0]?.tariff).toBeNull();
  });

  it('o sol vem com a cidade, com e sem ficha; a API anterior não o manda', async () => {
    const ce = await gateway.listMunicipalities('ce');
    expect(ce.withSheet.map((c) => c.sun)).toEqual([fortalezaSun, null]);
    expect(ce.withoutSheet[0]?.sun).toEqual({ year: 5.1, worstMonth: 4.2 });
    expect((await gateway.listMunicipalities('sp')).withSheet[0]?.sun).toBeNull();
  });

  it('grupo que não existe e lista fora do ar', async () => {
    await expect(gateway.listApplianceModels('foguete')).rejects.toBeInstanceOf(NotFoundError);
    await expect(gateway.listApplianceModels('fora-do-ar')).rejects.toBeInstanceOf(DataUnavailableError);
  });
});
