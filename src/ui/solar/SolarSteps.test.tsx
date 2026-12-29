import { act, cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { EMPTY_DRAFT } from '../../domain/rules/solar/draft.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { solarGateway } from '../../test/solarGateway.ts';
import { goToStep, inStep } from '../../test/solarSteps.ts';

async function open(state: unknown = null) {
  window.history.replaceState(state, '', '/#calculadora-solar');
  renderWithProviders(<App />, solarGateway(), undefined, { load: () => ({ ...EMPTY_DRAFT, city: '2304400' }), save: vi.fn(), clear: vi.fn() });
  await screen.findByRole('navigation', { name: 'Passos da calculadora' });
  return userEvent.setup();
}

const current = () => within(screen.getByRole('navigation', { name: 'Passos da calculadora' })).getAllByRole('button')
  .find((button) => button.getAttribute('aria-current') === 'step');
const button = (name: string) => screen.getByRole('button', { name });

/** O jsdom avisa o `popstate` depois, e não na hora. */
async function goBackInBrowser() {
  await act(async () => {
    const arrived = new Promise((resolve) => { window.addEventListener('popstate', resolve, { once: true }); });
    window.history.back();
    await arrived;
  });
}

beforeEach(async () => { await new Promise((resolve) => { setTimeout(resolve, 0); }); });
afterEach(() => { window.history.replaceState(null, '', '/'); });

describe('Passos da calculadora', () => {
  it('abre no primeiro, sem tirar o foco de onde está, e mostra um de cada vez', async () => {
    await open();
    expect(current()).toHaveAccessibleName('Passo 1: Cidade');
    expect(inStep('cidade').getByText('Passo 1 de 5')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Escolha a sua cidade' })).not.toHaveFocus();
    expect(screen.queryByRole('group', { name: 'Geladeira duplex' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Voltar' })).not.toBeInTheDocument();
  });

  it('vai e volta pelos botões, com o foco no título do passo', async () => {
    const user = await open();
    await user.click(button('Continuar'));
    expect(screen.getByRole('heading', { name: 'Adicione os seus aparelhos' })).toHaveFocus();
    expect(current()).toHaveAccessibleName('Passo 2: Aparelhos');
    await user.click(button('Continuar'));
    await user.click(button('Continuar'));
    expect(inStep('equipamentos').getByRole('textbox', { name: 'Potência de cada painel solar, em watts (W)' })).toBeInTheDocument();
    await user.click(button('Ver o resultado'));
    expect(inStep('resultado').getByRole('button', { name: 'Imprimir lista' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continuar' })).not.toBeInTheDocument();
    await user.click(button('Voltar'));
    expect(screen.getByRole('heading', { name: 'Confira os equipamentos' })).toHaveFocus();
  });

  it('dá para ir direto a qualquer passo, e o resumo da lista leva ao resultado', async () => {
    const user = await open();
    await goToStep(user, 'sistema');
    await goToStep(user, 'aparelhos');
    await user.click(await screen.findByRole('button', { name: 'Ver o resultado' }));
    expect(screen.getByRole('heading', { name: 'Resultado' })).toHaveFocus();
  });

  it('o botão de voltar do navegador volta um passo, sem sair da calculadora', async () => {
    const user = await open();
    await goToStep(user, 'aparelhos');
    await goToStep(user, 'resultado');
    await goBackInBrowser();
    expect(current()).toHaveAccessibleName('Passo 2: Aparelhos');
    await goBackInBrowser();
    expect(current()).toHaveAccessibleName('Passo 1: Cidade');
    expect(window.location.hash).toBe('#calculadora-solar');
  });

  it('quem cuida da rolagem ao voltar é a calculadora, e só enquanto está aberta', async () => {
    window.history.scrollRestoration = 'auto';
    await open();
    expect(window.history.scrollRestoration).toBe('manual');
    cleanup();
    expect(window.history.scrollRestoration).toBe('auto');
  });

  it('ao sair depois de ter voltado à calculadora, a rolagem também é devolvida ao navegador', async () => {
    window.history.scrollRestoration = 'manual';
    await open();
    cleanup();
    expect(window.history.scrollRestoration).toBe('auto');
  });

  it('ao recarregar a página, abre no passo em que estava', async () => {
    await open({ passo: 'sistema' });
    expect(current()).toHaveAccessibleName('Passo 3: Sistema');
  });

  it('a lista não se perde ao mudar de passo', async () => {
    const user = await open();
    await goToStep(user, 'aparelhos');
    await user.click(button('Remover Geladeira duplex'));
    await goToStep(user, 'cidade');
    await goToStep(user, 'aparelhos');
    expect(screen.queryByRole('group', { name: 'Geladeira duplex' })).not.toBeInTheDocument();
  });

  it('a explicação da conta fica embaixo, em todos os passos', async () => {
    const user = await open();
    expect(button('Como fazemos esta conta')).toBeInTheDocument();
    await goToStep(user, 'resultado');
    expect(button('Como fazemos esta conta')).toBeInTheDocument();
  });
});
