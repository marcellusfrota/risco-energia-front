import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import type { SolarDraftStore } from '../../application/ports/solarDraft.ts';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { ceDistributors } from '../../test/fixtures-distributors.ts';
import { enelCeTariff } from '../../test/fixtures-solar.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { priced, solarGateway } from '../../test/solarGateway.ts';

const TITLE = 'Calculadora de energia solar';
const FORTALEZA = { ...EMPTY_DRAFT, city: '2304400' };

const storeWith = (draft: unknown = null): SolarDraftStore => ({ load: vi.fn(() => draft), save: vi.fn(), clear: vi.fn() });

function open(draft: unknown = null, gateway = solarGateway(), store = storeWith(draft)) {
  window.history.replaceState(null, '', '/#calculadora-solar');
  return { store, user: userEvent.setup(), ...renderWithProviders(<App />, gateway, undefined, store) };
}

const result = () => within(screen.getByRole('region', { name: 'Resultado' }));
const findResult = async (text: string | RegExp) => within(await screen.findByRole('region', { name: 'Resultado' })).findByText(text);
const row = async (name: string) => within(await screen.findByRole('group', { name }));

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2026-12-29T12:00:00-03:00'), toFake: ['Date'] });
  // Como em DurationPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('Calculadora solar: como abre', () => {
  it('com o título, a casa comum e o consumo dela, antes de escolher a cidade', async () => {
    open();
    expect(screen.getByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
    expect(document.title).toBe(`${TITLE} · Luzômetro`);
    expect(await screen.findAllByRole('group', { name: /./ })).not.toHaveLength(0);
    expect((await row('Lâmpada LED')).getByRole('textbox', { name: 'Quantidade' })).toHaveValue('6');
    expect(await findResult('307 kWh por mês')).toBeInTheDocument();
    expect(result().getByText(/Escolha a cidade para ver o gasto/)).toBeInTheDocument();
    expect(result().queryByText(/painéis de 550 W/)).not.toBeInTheDocument();
    expect(document.querySelector('[rel~="sponsored"]')).toBeNull();
  });

  it('escolher a cidade mostra o gasto, o preço com a data e o sistema', async () => {
    const { user, store } = open();
    await user.type(await screen.findByRole('combobox', { name: 'Escolha a cidade' }), 'fortaleza');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    expect(await findResult('5 painéis de 550 W')).toBeInTheDocument();
    expect(result().getByText('R$ 216')).toBeInTheDocument();
    expect(result().getByText('R$ 2.588')).toBeInTheDocument();
    expect(result().getByText('R$ 25.885')).toBeInTheDocument();
    expect(result().getByText(/Preço usado: R\$ 0,70 por kWh, da Enel CE, em vigor desde 26\/08\/2026/)).toBeInTheDocument();
    expect(result().getByText('De R$ 21 a R$ 106 por mês')).toBeInTheDocument();
    expect(result().getByText('1 bateria de 5,12 kWh')).toBeInTheDocument();
    expect(result().getByText('Inversor híbrido a partir de 2,1 kW')).toBeInTheDocument();
    expect(result().getByText(/^Em Fortaleza, 9 de cada 10 quedas acabam em até 4 horas\./)).toBeInTheDocument();
    expect(result().getByText(/^Valor aproximado, de acordo com a lista/)).toBeInTheDocument();
    expect(store.save).toHaveBeenLastCalledWith(expect.objectContaining({ city: '2304400' }));
    expect(screen.getByRole('button', { name: 'Trocar cidade' })).toHaveFocus();
  });

  it('com a lista guardada no aparelho, volta pronta', async () => {
    open(FORTALEZA);
    expect(await findResult('5 painéis de 550 W')).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Escolha a cidade' })).not.toBeInTheDocument();
  });

  it.each([['estragada', 'x{'], ['de outra versão', { version: 9 }], ['com cidade que não existe', { ...EMPTY_DRAFT, city: '2399999' }]])(
    'lista guardada %s: abre do começo, sem quebrar', async (_, draft) => {
      open(draft);
      expect(await screen.findByRole('combobox', { name: 'Escolha a cidade' })).toBeInTheDocument();
      expect(await findResult('307 kWh por mês')).toBeInTheDocument();
    },
  );

  it('sem a lista de aparelhos, avisa e deixa tentar de novo', async () => {
    open(null, solarGateway({ listAppliances: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(await screen.findByText('A lista de aparelhos não está disponível agora.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });
});

describe('Calculadora solar: a cidade e o preço', () => {
  it('cidade com duas distribuidoras: a pessoa escolhe a dela', async () => {
    const { user } = open({ ...EMPTY_DRAFT, city: '3550308' });
    const select = await screen.findByRole('combobox', { name: 'Qual é a sua distribuidora?' });
    expect(result().getByText(/Escolha a distribuidora para ver o gasto/)).toBeInTheDocument();
    expect(result().getByText(/painéis de 550 W/)).toBeInTheDocument();
    await user.selectOptions(select, 'CPFL Piratininga');
    expect(await findResult(/R\$ 0,76 por kWh, da CPFL Piratininga/)).toBeInTheDocument();
    expect(result().getByText('R$ 233')).toBeInTheDocument();
  });

  it('cidade sem ficha: usa o tempo do estado e diz isso', async () => {
    open({ ...EMPTY_DRAFT, city: '2301406' });
    expect(await findResult(/^Aratuba não tem um número próprio\. No Ceará, 9 de cada 10 quedas acabam em até 5 horas\./)).toBeInTheDocument();
  });

  it('o preço da conta da pessoa muda o gasto, e dá para voltar ao da ANEEL', async () => {
    const { user } = open(FORTALEZA);
    await findResult('R$ 216');
    await user.click(result().getByRole('button', { name: 'Usar o preço da minha conta' }));
    await user.type(result().getByRole('textbox', { name: 'Preço do kWh na sua conta' }), '1,00');
    expect(result().getByText('R$ 307')).toBeInTheDocument();
    expect(result().getByText('Preço usado: R$ 1,00 por kWh, da sua conta.')).toBeInTheDocument();
    await user.click(result().getByRole('button', { name: 'Voltar ao preço da ANEEL' }));
    expect(result().getByText('R$ 216')).toBeInTheDocument();
  });

  it('preço vencido continua valendo, com o aviso', async () => {
    const old = priced(ceDistributors, { enel_ce: { ...enelCeTariff, validUntil: '2026-12-28' } });
    open(FORTALEZA, solarGateway({ listDistributors: () => Promise.resolve(old) }));
    expect(await findResult('Este preço valia até 28/12/2026, e o novo ainda não chegou aqui.')).toBeInTheDocument();
    expect(result().getByText('R$ 216')).toBeInTheDocument();
  });

  it('sem o preço da distribuidora, pede o da conta e mostra o resto', async () => {
    open(FORTALEZA, solarGateway({ listDistributors: () => Promise.resolve(ceDistributors) }));
    expect(await findResult(/Ainda não temos o preço da Enel CE/)).toBeInTheDocument();
    expect(result().getByText('5 painéis de 550 W')).toBeInTheDocument();
  });

  it('de 2029 em diante, sem a conta com painéis, e diz por quê', async () => {
    vi.setSystemTime(new Date('2029-01-02T12:00:00-03:00'));
    open(FORTALEZA);
    expect(await findResult(/^A regra de 2029 para quem tem painéis ainda não foi definida\./)).toBeInTheDocument();
    expect(result().queryByText(/^De R\$/)).not.toBeInTheDocument();
  });

  it('dados da cidade fora do ar: avisa, e o consumo continua na tela', async () => {
    open(FORTALEZA, solarGateway({ getMunicipality: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(await findResult('Os dados da cidade não estão disponíveis agora.')).toBeInTheDocument();
    expect(result().getByText('307 kWh por mês')).toBeInTheDocument();
  });
});

describe('Calculadora solar: o sistema', () => {
  it('sem a rede da rua muda os painéis, as baterias e o inversor', async () => {
    const { user } = open(FORTALEZA);
    await findResult('5 painéis de 550 W');
    await user.click(result().getByRole('radio', { name: /Sem a rede da rua/ }));
    expect(result().getByText('8 painéis de 550 W')).toBeInTheDocument();
    expect(result().getByText('8 baterias de 5,12 kWh')).toBeInTheDocument();
    expect(result().getByText('Inversor off-grid a partir de 4,1 kW')).toBeInTheDocument();
    expect(result().queryByText(/9 de cada 10 quedas/)).not.toBeInTheDocument();
  });

  it('os ajustes mudam a conta; número fora do limite não', async () => {
    const { user } = open(FORTALEZA);
    await findResult('5 painéis de 550 W');
    await user.click(result().getByRole('button', { name: /Ajustes/ }));
    const watts = result().getByRole('textbox', { name: 'Potência de cada painel, em W' });
    await user.clear(watts);
    await user.type(watts, '400');
    expect(result().getByText('7 painéis de 400 W')).toBeInTheDocument();
    await user.clear(watts);
    await user.type(watts, '9');
    await user.tab();
    expect(watts).toHaveAccessibleDescription(/Digite de 50 a 1\.000\. A conta segue com 400\./);
    expect(result().getByText('7 painéis de 400 W')).toBeInTheDocument();
    await user.click(result().getByRole('radio', { name: 'Chumbo' }));
    expect(result().getByText('2 baterias de 5,12 kWh')).toBeInTheDocument();
  });

  it('o orçamento vira tempo de conta de luz, sem falar em retorno garantido', async () => {
    const { user } = open(FORTALEZA);
    await findResult('R$ 216');
    await user.type(result().getByRole('textbox', { name: /orçamento/ }), '20.000');
    expect(result().getByText('R$ 20.000 equivalem a 7 anos e 8 meses do gasto calculado aqui.')).toBeInTheDocument();
  });

  it('só baixa os modelos quando a pessoa pede', async () => {
    const { gateway } = open(FORTALEZA);
    await findResult('5 painéis de 550 W');
    await waitFor(() => { expect(gateway.listAppliances).toHaveBeenCalledTimes(1); });
    expect(gateway.listApplianceModels).not.toHaveBeenCalled();
  });
});
