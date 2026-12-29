import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import type { SolarDraftStore } from '../../application/ports/solarDraft.ts';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { ceDistributors } from '../../test/fixtures-distributors.ts';
import { ceCities } from '../../test/fixtures.ts';
import { commonHouse, enelCeTariff } from '../../test/fixtures-solar.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { priced, solarGateway } from '../../test/solarGateway.ts';
import { goToStep, inStep } from '../../test/solarSteps.ts';

const TITLE = 'Calculadora de energia solar';
const HOUSE = { ...EMPTY_DRAFT, items: commonHouse };
const FORTALEZA = { ...HOUSE, city: '2304400' };

const storeWith = (draft: unknown = null): SolarDraftStore => ({ load: vi.fn(() => draft), save: vi.fn(), clear: vi.fn() });

function open(draft: unknown = null, gateway = solarGateway(), store = storeWith(draft)) {
  window.history.replaceState(null, '', '/#calculadora-solar');
  return { store, user: userEvent.setup(), ...renderWithProviders(<App />, gateway, undefined, store) };
}

/** Abre a página já no último passo. */
async function openResult(draft: unknown = null, gateway = solarGateway()) {
  const page = open(draft, gateway);
  await goToStep(page.user, 'resultado');
  return page;
}

const result = () => inStep('resultado');
const findResult = (text: string | RegExp) => result().findByText(text);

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
  it('com o título, no passo da cidade; três aparelhos e o consumo deles já estão prontos', async () => {
    const { user } = open();
    expect(screen.getByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
    expect(document.title).toBe(`${TITLE} · Luzômetro`);
    expect(await screen.findByRole('combobox', { name: 'Escolha a cidade' })).toBeInTheDocument();
    await goToStep(user, 'aparelhos');
    for (const name of ['Geladeira duplex', 'Ar-condicionado 9.000 BTU', 'TV de 43 polegadas']) {
      expect(within(screen.getByRole('group', { name })).getByRole('textbox', { name: 'Quantidade' })).toHaveValue('1');
    }
    await goToStep(user, 'resultado');
    expect(result().getByText('226 kWh por mês')).toBeInTheDocument();
    expect(result().getByText(/Escolha a cidade para ver o gasto/)).toBeInTheDocument();
    expect(result().queryByText(/painéis solares de 550 W/)).not.toBeInTheDocument();
    expect(document.querySelector('[rel~="sponsored"]')).toBeNull();
  });

  it('escolher a cidade mostra o gasto, o preço com a data e o sistema', async () => {
    const { user, store } = open(HOUSE);
    await user.type(await screen.findByRole('combobox', { name: 'Escolha a cidade' }), 'fortaleza');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    expect(await screen.findByText('Fortaleza (CE)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trocar cidade' })).toHaveFocus();
    await goToStep(user, 'resultado');
    expect(result().getByText('5 painéis solares de 550 W')).toBeInTheDocument();
    expect(result().getByText('R$ 216')).toBeInTheDocument();
    expect(result().getByText('R$ 2.588')).toBeInTheDocument();
    expect(result().getByText('R$ 25.885')).toBeInTheDocument();
    expect(within(result().getByRole('list', { name: 'Gasto com energia hoje' })).getAllByRole('listitem').map((card) => card.textContent)).toEqual([
      'R$ 216por mês', 'R$ 2.588por ano', 'R$ 25.885em 10 anos, sem contar aumento de tarifa',
    ]);
    expect(result().getByText(/Preço usado: R\$ 0,70 por kWh, da Enel CE, em vigor desde 26\/08\/2026/)).toBeInTheDocument();
    expect(result().getByText('De R$ 21 a R$ 106 por mês')).toBeInTheDocument();
    expect(result().getByText('1 bateria de 5,12 kWh')).toBeInTheDocument();
    expect(result().getByText('Inversor híbrido a partir de 2,1 kW')).toBeInTheDocument();
    expect(result().getByText(/^Em Fortaleza, 9 de cada 10 quedas acabam em até 4 horas\./)).toBeInTheDocument();
    expect(result().getByText(/^Valor aproximado, de acordo com a lista/)).toBeInTheDocument();
    expect(store.save).toHaveBeenLastCalledWith(expect.objectContaining({ city: '2304400' }));
  });

  it('com a lista guardada no aparelho, volta pronta', async () => {
    const { user } = open(FORTALEZA);
    expect(await screen.findByText('Fortaleza (CE)')).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Escolha a cidade' })).not.toBeInTheDocument();
    await goToStep(user, 'resultado');
    expect(result().getByText('5 painéis solares de 550 W')).toBeInTheDocument();
  });

  it.each([['estragada', 'x{'], ['de outra versão', { version: 9 }], ['com cidade que não existe', { ...EMPTY_DRAFT, city: '2399999' }]])(
    'lista guardada %s: abre do começo, sem quebrar', async (_, draft) => {
      const { user } = open(draft);
      expect(await screen.findByRole('combobox', { name: 'Escolha a cidade' })).toBeInTheDocument();
      await goToStep(user, 'resultado');
      expect(result().getByText('226 kWh por mês')).toBeInTheDocument();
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
    const { user } = open({ ...HOUSE, city: '3550308' });
    await screen.findByRole('combobox', { name: 'Qual é a sua distribuidora?' });
    await goToStep(user, 'resultado');
    expect(result().getByText(/Escolha a distribuidora para ver o gasto/)).toBeInTheDocument();
    expect(result().getByText(/painéis solares de 550 W/)).toBeInTheDocument();
    await user.click(result().getByRole('button', { name: 'Escolher a distribuidora' }));
    await user.selectOptions(inStep('cidade').getByRole('combobox', { name: 'Qual é a sua distribuidora?' }), 'CPFL Piratininga');
    await goToStep(user, 'resultado');
    expect(await findResult(/R\$ 0,76 por kWh, da CPFL Piratininga/)).toBeInTheDocument();
    expect(result().getByText('R$ 233')).toBeInTheDocument();
  });

  it('cidade sem ficha: usa o tempo do estado e diz isso', async () => {
    await openResult({ ...EMPTY_DRAFT, city: '2301406' });
    expect(await findResult(/^Aratuba não tem um número próprio\. No Ceará, 9 de cada 10 quedas acabam em até 5 horas\./)).toBeInTheDocument();
  });

  it('o preço da conta da pessoa muda o gasto, e dá para voltar ao da ANEEL', async () => {
    const { user } = await openResult(FORTALEZA);
    await findResult('R$ 216');
    await user.click(result().getByRole('button', { name: 'Usar o preço da minha conta' }));
    expect(result().getByRole('textbox', { name: 'Preço do kWh na sua conta' })).toHaveFocus();
    await user.keyboard('1,00');
    expect(result().getByText('R$ 307')).toBeInTheDocument();
    expect(result().getByText('Preço usado: R$ 1,00 por kWh, da sua conta.')).toBeInTheDocument();
    await user.click(result().getByRole('button', { name: 'Voltar ao preço da ANEEL' }));
    expect(result().getByText('R$ 216')).toBeInTheDocument();
    expect(result().getByRole('button', { name: 'Usar o preço da minha conta' })).toHaveFocus();
  });

  it('preço vencido continua valendo, com o aviso', async () => {
    const old = priced(ceDistributors, { enel_ce: { ...enelCeTariff, validUntil: '2026-12-28' } });
    await openResult(FORTALEZA, solarGateway({ listDistributors: () => Promise.resolve(old) }));
    expect(await findResult('Este preço valia até 28/12/2026, e o novo ainda não chegou aqui.')).toBeInTheDocument();
    expect(result().getByText('R$ 216')).toBeInTheDocument();
  });

  it('sem o preço da distribuidora, pede o da conta e mostra o resto', async () => {
    await openResult(FORTALEZA, solarGateway({ listDistributors: () => Promise.resolve(ceDistributors) }));
    expect(await findResult(/Ainda não temos o preço da Enel CE/)).toBeInTheDocument();
    expect(result().getByText('5 painéis solares de 550 W')).toBeInTheDocument();
  });

  it('sem o sol da cidade, mostra o gasto e diz por que o sistema não aparece', async () => {
    await openResult(FORTALEZA, solarGateway({ listMunicipalities: () => Promise.resolve(ceCities) }));
    expect(await findResult('Ainda não temos o sol desta cidade. Sem ele, não dá para calcular o sistema.')).toBeInTheDocument();
    expect(result().getByText('R$ 216')).toBeInTheDocument();
  });

  it('com o preço da conta e sem a cidade, pede a cidade para calcular o sistema', async () => {
    const { user } = await openResult({ ...HOUSE, ownPrice: 1 });
    expect(await findResult('R$ 307')).toBeInTheDocument();
    expect(result().getByText('Escolha a cidade para ver o tamanho do sistema.')).toBeInTheDocument();
    await user.click(result().getByRole('button', { name: 'Escolher a cidade' }));
    expect(screen.getByRole('heading', { name: 'Escolha a sua cidade' })).toHaveFocus();
  });

  it('de 2029 em diante, sem a conta com painéis, e diz por quê', async () => {
    vi.setSystemTime(new Date('2029-01-02T12:00:00-03:00'));
    await openResult(FORTALEZA);
    expect(await findResult(/^A regra de 2029 para quem tem painéis ainda não foi definida\./)).toBeInTheDocument();
    expect(result().queryByText(/^De R\$/)).not.toBeInTheDocument();
  });

  it('dados da cidade fora do ar: avisa, e o consumo continua na tela', async () => {
    await openResult(FORTALEZA, solarGateway({ getMunicipality: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(await findResult('Os dados da cidade não estão disponíveis agora.')).toBeInTheDocument();
    expect(result().getByText('307 kWh por mês')).toBeInTheDocument();
  });
});

describe('Calculadora solar: o sistema', () => {
  it('sem a rede da rua muda os painéis, as baterias e o inversor', async () => {
    const { user } = await openResult(FORTALEZA);
    expect(await findResult('Inversor híbrido a partir de 2,1 kW')).toBeInTheDocument();
    const system = await goToStep(user, 'sistema');
    expect(system.getByRole('radio', { name: /Com a rede da rua/ })).toBeChecked();
    await user.click(system.getByRole('radio', { name: /Sem a rede da rua/ }));
    expect(system.getByText(/8 painéis/)).toBeInTheDocument();
    await goToStep(user, 'resultado');
    expect(result().getByText('8 painéis solares de 550 W')).toBeInTheDocument();
    expect(result().getByText('8 baterias de 5,12 kWh')).toBeInTheDocument();
    expect(result().getByText('Inversor off-grid a partir de 4,1 kW')).toBeInTheDocument();
    expect(result().queryByText(/9 de cada 10 quedas/)).not.toBeInTheDocument();
  });

  it('o preço do sistema vira tempo de conta de luz, sem falar em retorno garantido', async () => {
    const { user } = await openResult(FORTALEZA);
    await findResult('R$ 216');
    expect(result().getByRole('heading', { level: 3, name: 'Compare com um orçamento' })).toBeInTheDocument();
    await user.type(result().getByRole('textbox', { name: 'Preço do sistema instalado, em reais' }), '20.000');
    const sentence = result().getByText('Com R$ 20.000 você pagaria a sua conta de luz de hoje, de R$ 216 por mês, durante 7 anos e 8 meses.');
    // O valor não pode se separar do "R$" na virada da linha.
    expect(sentence.textContent).toContain('de R$\u00a0216 por mês');
    expect(result().getByText(/^Esse não é o tempo para o sistema se pagar\. Mesmo com painéis solares, uma parte da conta de luz continua\./)).toBeInTheDocument();
  });

  it('só baixa os modelos quando a pessoa pede', async () => {
    const { user, gateway } = open(FORTALEZA);
    await goToStep(user, 'aparelhos');
    await goToStep(user, 'resultado');
    await findResult('5 painéis solares de 550 W');
    await waitFor(() => { expect(gateway.listAppliances).toHaveBeenCalledTimes(1); });
    expect(gateway.listApplianceModels).not.toHaveBeenCalled();
  });
});
