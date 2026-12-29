import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { SUN_TAX_SECTIONS } from '../../domain/rules/sunTax/sections.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { solarGateway } from '../../test/solarGateway.ts';
import { goToStep } from '../../test/solarSteps.ts';

const TITLE = 'Taxação do sol: o que é e quanto pesa na conta';

function open(gateway = solarGateway(), hash = '#taxacao-do-sol') {
  window.history.replaceState(null, '', `/${hash}`);
  const draft = { ...EMPTY_DRAFT, city: '2304400' };
  renderWithProviders(<App />, gateway, undefined, { load: () => draft, save: vi.fn(), clear: vi.fn() });
  return userEvent.setup();
}

const on = (day: string) => { vi.useFakeTimers({ now: new Date(`${day}T12:00:00-03:00`), toFake: ['Date'] }); };
const values = () => screen.findByRole('table', { name: /^Preço de 100 kWh/ });

beforeEach(async () => {
  on('2026-12-29');
  // Como em DurationPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('Taxação do sol', () => {
  it('título, resumo, as sete partes com as fontes e a data, sem publicidade', () => {
    open();
    expect(screen.getByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
    expect(document.title).toBe(`${TITLE} · Luzômetro`);
    expect(screen.getByText(/^Não é um imposto sobre a luz do sol\./)).toBeInTheDocument();
    for (const { title } of SUN_TAX_SECTIONS) expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Lei 14\.300, de 2022/ })[0]).toHaveAttribute('href', expect.stringContaining('planalto.gov.br'));
    expect(screen.getByText(/^Resumo das regras, lidas nas normas em 29\/12\/2026/)).toBeInTheDocument();
    expect(document.querySelector('[rel~="sponsored"]')).toBeNull();
  });

  it('a parte cobrada em cada ano, em tabela', () => {
    open();
    const table = within(screen.getByRole('table', { name: 'Parte do Fio B cobrada em cada ano' }));
    expect(table.getByRole('row', { name: '2027 75%' })).toBeInTheDocument();
    expect(table.getByRole('row', { name: '2029 em diante ainda sem regra' })).toBeInTheDocument();
  });

  it('os valores por distribuidora, dos quatro estados, com a data', async () => {
    open();
    const table = within(await values());
    expect(table.getByRole('columnheader', { name: /Em 2026/ })).toBeInTheDocument();
    expect(table.getByRole('row', { name: 'Enel CE 70,18 17,02 34,38 51%' })).toBeInTheDocument();
    expect(table.getByRole('rowheader', { name: 'CPFL Piratininga' })).toBeInTheDocument();
    expect(screen.getByText(/^Preços conferidos na ANEEL em 29\/12\/2026/)).toBeInTheDocument();
  });

  it('sem os preços, o texto continua e dá para tentar de novo', async () => {
    const listDistributors = vi.fn(() => Promise.reject(new DataUnavailableError('x')));
    const user = open(solarGateway({ listDistributors }));
    expect(await screen.findByText('Os preços das distribuidoras não estão disponíveis agora.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Quem já tinha painel' })).toBeInTheDocument();
    const calls = listDistributors.mock.calls.length;
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(listDistributors.mock.calls.length).toBeGreaterThan(calls);
  });

  it('em 2029, sem regra, avisa no lugar da tabela', async () => {
    on('2029-02-01');
    open();
    expect(await screen.findByText(/^A regra de 2029 para quem tem painel ainda não foi definida/)).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: /^Preço de 100 kWh/ })).not.toBeInTheDocument();
  });

  it('leva à calculadora, e o resultado dela traz para cá', async () => {
    const user = open();
    await user.click(screen.getByRole('link', { name: 'Abrir a calculadora' }));
    const result = await goToStep(user, 'resultado');
    const link = await result.findByRole('link', { name: 'Entenda a taxação do sol' });
    expect(link).toHaveAttribute('href', '#taxacao-do-sol');
    await user.click(link);
    expect(await screen.findByRole('heading', { level: 1, name: TITLE })).toHaveFocus();
  });

  it('na folha para imprimir, o aviso da conta vai sem o link', async () => {
    const user = open(solarGateway(), '#calculadora-solar');
    const result = await goToStep(user, 'resultado');
    await result.findByRole('link', { name: 'Entenda a taxação do sol' });
    await user.click(await screen.findByRole('button', { name: 'Imprimir lista' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByText(/^A conta não zera\./)).toBeInTheDocument();
    expect(dialog.queryByRole('link')).not.toBeInTheDocument();
  });
});
