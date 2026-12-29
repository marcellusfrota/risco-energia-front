import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { commonHouse } from '../../test/fixtures-solar.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { solarGateway } from '../../test/solarGateway.ts';
import { goToStep, inStep } from '../../test/solarSteps.ts';

const FORTALEZA = { ...EMPTY_DRAFT, items: commonHouse, city: '2304400' };

function open(draft: unknown) {
  window.history.replaceState(null, '', '/#calculadora-solar');
  renderWithProviders(<App />, solarGateway(), undefined, { load: () => draft, save: vi.fn(), clear: vi.fn() });
  return { user: userEvent.setup() };
}

const result = () => inStep('resultado');

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2026-12-29T12:00:00-03:00'), toFake: ['Date'] });
  // Como em DurationPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, '', '/');
});

describe('Passo dos equipamentos', () => {
  it('explica cada equipamento, em três partes, com as horas sem luz da cidade', async () => {
    const { user } = open(FORTALEZA);
    await screen.findByText('Fortaleza (CE)');
    const step = await goToStep(user, 'equipamentos');
    for (const name of ['Painel solar', 'Bateria', 'Ligação com a rua']) expect(step.getByRole('heading', { level: 3, name })).toBeInTheDocument();
    expect(step.getByText(/^É a placa que vai no telhado/)).toBeInTheDocument();
    expect(step.getByRole('textbox', { name: 'Horas sem luz que a bateria deve aguentar' })).toHaveAccessibleDescription(
      'Em branco, usamos 4 horas: em Fortaleza, 9 de cada 10 quedas acabam até aí.',
    );
    expect(step.getByRole('radio', { name: /^Monofásica/ })).toHaveAccessibleName(/pelo menos 30.kWh por mês/);
  });

  it('sem a rede da rua, a bateria é para a noite, e não há ligação para escolher', async () => {
    const { user } = open({ ...FORTALEZA, settings: { ...EMPTY_DRAFT.settings, mode: 'offGrid' } });
    const step = await goToStep(user, 'equipamentos');
    expect(step.getByText(/^Guarda a energia do sol para a noite/)).toBeInTheDocument();
    expect(step.queryByRole('heading', { name: 'Ligação com a rua' })).not.toBeInTheDocument();
    expect(step.queryByRole('textbox', { name: /Horas sem luz/ })).not.toBeInTheDocument();
  });

  it('os equipamentos mudam a conta; número fora do limite não', async () => {
    const { user } = open(FORTALEZA);
    await screen.findByText('Fortaleza (CE)');
    const settings = await goToStep(user, 'equipamentos');
    const watts = settings.getByRole('textbox', { name: 'Potência de cada painel solar, em watts (W)' });
    await user.clear(watts);
    await user.type(watts, '400');
    expect(settings.getByText(/7 painéis/)).toBeInTheDocument();
    await user.clear(watts);
    await user.type(watts, '9');
    await user.tab();
    expect(watts).toHaveAccessibleDescription(/Digite um número inteiro, de 50 a 1\.000\. A conta segue com 400\./);
    await user.click(settings.getByRole('radio', { name: /^Chumbo/ }));
    await goToStep(user, 'resultado');
    expect(result().getByText('7 painéis solares de 400 W')).toBeInTheDocument();
    expect(result().getByText('2 baterias de 5,12 kWh')).toBeInTheDocument();
  });
});
