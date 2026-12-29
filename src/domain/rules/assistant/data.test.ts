import { describe, expect, it } from 'vitest';
import type { AssistantData } from '../../models/assistantData.ts';
import { ceCities, meta } from '../../../test/fixtures.ts';
import { dfCities, dfMeta } from '../../../test/fixtures-df.ts';
import { spCities, spMeta } from '../../../test/fixtures-sp.ts';
import { placePath } from '../addresses.ts';
import { OUTAGE_GUIDES } from '../outage/guides/index.ts';
import { RIGHT_TOPICS } from '../rights/topics.ts';
import { reasonText } from '../withoutSheet.ts';
import { buildAssistantData } from './data.ts';

const data: AssistantData = buildAssistantData({
  states: [{ meta, cities: ceCities }, { meta: spMeta, cities: spCities }],
  site: 'https://luzometro.com.br',
  generatedOn: '2026-12-27',
});
const listed = [ceCities, spCities].flatMap((c) => [...c.withSheet, ...c.withoutSheet]);

describe('arquivo de dados para assistentes', () => {
  it('versão, data, endereço e os estados', () => {
    expect(data).toMatchObject({ schema: 1, generatedOn: '2026-12-27', site: 'https://luzometro.com.br' });
    expect(data.states).toEqual([
      { code: 'ce', abbreviation: 'CE', name: 'Ceará', path: '/estado/ceara', note: null },
      { code: 'sp', abbreviation: 'SP', name: 'São Paulo', path: '/estado/sao-paulo', note: null },
    ]);
  });

  it('estado com uma cidade só: o endereço é o da cidade, com a explicação', () => {
    const { states } = buildAssistantData({
      states: [{ meta: dfMeta, cities: dfCities }], site: 'https://luzometro.com.br', generatedOn: '2026-12-28',
    });
    expect(states).toEqual([
      {
        code: 'df', abbreviation: 'DF', name: 'Distrito Federal', path: '/cidade/brasilia',
        note: 'Os dados tratam o Distrito Federal como uma cidade só. Taguatinga, Ceilândia e as outras regiões entram no mesmo número.',
      },
    ]);
  });

  it('cada cidade das listas uma vez, com o endereço da página dela', () => {
    expect(data.cities.map((c) => c.code).sort()).toEqual(listed.map((c) => c.code).sort());
    for (const city of data.cities) expect(city.path).toBe(placePath(city.name));
  });

  it('cidade com ficha sem motivo; sem ficha, com o motivo escrito como no site', () => {
    const byName = (name: string) => data.cities.find((c) => c.name === name);
    expect(byName('Fortaleza')).toMatchObject({ state: 'ce', distributors: ['enel_ce'], withoutSheet: null });
    const [without] = ceCities.withoutSheet;
    expect(byName(without?.name ?? '')?.withoutSheet).toBe(
      reasonText(without?.reason ?? 'no_records', without?.name ?? '', 'do Ceará', meta.forecast.dataUntil),
    );
  });

  it('todos os guias, com os canais, os passos e a data; e os oito assuntos', () => {
    expect(data.outage.guides.map((g) => g.code)).toEqual(OUTAGE_GUIDES.map((g) => g.code));
    const enel = data.outage.guides.find((g) => g.code === 'enel_ce');
    expect(enel).toMatchObject({ name: 'Enel CE', state: 'ce', path: '/sem-luz/enel-ce', checkedOn: '2026-12-27' });
    expect(enel?.channels[0]).toMatchObject({ label: 'WhatsApp', value: '(21) 99601-9608', href: 'https://wa.me/5521996019608' });
    expect(enel?.steps.join(' ')).toContain('ouvidoria da Enel CE: 0800 280 4100');
    expect(data.rights.topics.map((t) => t.id)).toEqual(RIGHT_TOPICS.map((t) => t.id));
    expect(data.rights.path).toBe('/direitos');
  });

  it('cada resposta é lida fora do site: os avisos dizem quem faz e que a falta não é registrada', () => {
    expect(data.notice).toBe('O Luzômetro é um projeto independente de pesquisa, sem relação com as distribuidoras nem com a ANEEL.');
    expect(data.outage.notice).toBe(
      'O Luzômetro é um projeto independente, sem relação com as distribuidoras. Não registramos a falta de luz, não sabemos ' +
        'quando ela volta e não pedimos seus dados.',
    );
  });

  it('a chance vem com a explicação do site, como frase inteira', () => {
    expect(data.chanceNote).toBe(
      'Chance de faltar luz para 100 ou mais consumidores em pelo menos um dia, no circuito de um consumidor típico da cidade.',
    );
    expect(data.cityWideNote).toBe('Na cidade toda, a chance de isso acontecer em algum circuito é maior.');
  });

  it('sem publicidade e sem espaço especial, que atrapalha quem copia o telefone', () => {
    const text = JSON.stringify(data);
    expect(text).not.toMatch(/anunci|afiliad|vitrine/i);
    expect(text).not.toContain('\u00a0');
  });
});
