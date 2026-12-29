import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import { RIGHTS_DISCLAIMER, RIGHTS_OTHER } from '../../domain/rules/rights/texts.ts';
import { RIGHT_TOPICS } from '../../domain/rules/rights/topics.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';

function open(hash: string) {
  window.history.replaceState(null, '', `/${hash}`);
  // Sem a API: a página não depende dela.
  return renderWithProviders(<App />, fakeGateway({ listStates: () => Promise.reject(new DataUnavailableError('x')) }));
}

// Como em OutagePage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  delete document.documentElement.dataset.pagina;
  window.history.replaceState(null, '', '/');
});

describe('Direitos e regras', () => {
  it('os oito assuntos, a ressalva, o que não cobrimos e o caminho para avisar a falta', () => {
    open('#direitos');
    expect(screen.getByRole('heading', { level: 1, name: 'Seus direitos quando falta luz' })).toBeInTheDocument();
    const main = within(screen.getByRole('main'));
    const titles = main.getAllByRole('button').map((button) => button.textContent.replace('+', ''));
    expect(titles).toEqual(RIGHT_TOPICS.map((topic) => topic.title));
    expect(main.getByText(RIGHTS_DISCLAIMER)).toBeInTheDocument();
    expect(main.getByText(RIGHTS_OTHER)).toBeInTheDocument();
    expect(main.getByRole('link', { name: 'Está sem luz? Veja como avisar a distribuidora' })).toHaveAttribute('href', '#sem-luz');
    expect(main.getByRole('link', { name: 'Tem painel solar? Entenda a taxação do sol' })).toHaveAttribute('href', '#taxacao-do-sol');
    expect(document.title).toBe('Seus direitos quando falta luz · Luzômetro');
  });

  it('o assunto aberto traz o texto, a fonte e a data da conferência', async () => {
    open('#direitos');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Corte por falta de pagamento' }));
    const panel = within(screen.getByRole('region', { name: 'Corte por falta de pagamento' }));
    expect(panel.getByText(/pelo menos 15 dias de antecedência/)).toBeVisible();
    expect(panel.getByRole('link', { name: /Resolução Normativa nº 1\.000\/2021, arts\. 356 a 360/ })).toHaveAttribute('rel', 'noopener');
    expect(panel.getByText('Conferido em 27/12/2026.')).toBeVisible();
  });

  it('na página estática, o endereço sem # abre a página, sem publicidade', () => {
    document.documentElement.dataset.pagina = 'direitos';
    open('');
    expect(screen.getByRole('heading', { level: 1, name: 'Seus direitos quando falta luz' })).toBeInTheDocument();
    expect(document.querySelector('[rel~="sponsored"]')).toBeNull();
  });

  it.each(['#sem-luz', '#sem-luz=enel-ce'])('quem está em %s chega aos direitos', (hash) => {
    open(hash);
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('link', { name: 'Veja seus direitos quando falta luz' })).toHaveAttribute('href', '#direitos');
  });
});
