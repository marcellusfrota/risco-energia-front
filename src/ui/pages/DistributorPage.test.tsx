import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataUnavailableError, NotFoundError } from '../../application/errors.ts';
import { App } from '../../app/App.tsx';
import { DISTRIBUTOR_NOTICE } from '../../domain/rules/distributor/opening.ts';
import { ceDistributors } from '../../test/fixtures-distributors.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';

const UNKNOWN = 'Não achamos essa distribuidora nesta base. Escolha uma cidade na lista.';

function open(hash: string, gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

// A limpeza comum (src/test/setup.ts) zera o hash, e o jsdom entrega esse hashchange depois,
// já com o App do teste seguinte montado. Esperar uma volta da fila tira esse evento do caminho.
beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  delete document.documentElement.dataset.distribuidora;
  window.history.replaceState(null, '', '/');
});

describe('página da distribuidora', () => {
  it('abre a página da Enel CE pelo endereço #d=enel-ce', async () => {
    open('#d=enel-ce');
    expect(await screen.findByRole('heading', { level: 2, name: 'Enel CE' })).toBeInTheDocument();
    expect(screen.getByText('A Enel CE distribui energia em 184 cidades do Ceará.')).toBeInTheDocument();
    expect(screen.getByText(DISTRIBUTOR_NOTICE)).toBeInTheDocument();
    expect(document.title).toBe('Enel CE · Luzômetro');
    const nav = screen.getByRole('navigation', { name: 'Telas de Enel CE' });
    const links = within(nav).getAllByRole('link');
    expect(links).toHaveLength(8);
    expect(links[1]).toHaveAttribute('href', '#d=enel-ce&tela=anos');
    expect(screen.getByRole('status')).toHaveTextContent('Enel CE: 8 telas. Role para avançar.');
    const bar = within(screen.getByRole('banner'));
    expect(bar.getByRole('link', { name: 'Enel CE: trocar distribuidora' })).toHaveAttribute('href', '#distribuidoras=ce');
    expect(bar.queryByRole('link', { name: /trocar cidade/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver a página do Ceará' })).toHaveAttribute('href', '#m=ce');
    expect(screen.getByRole('link', { name: 'Está sem luz? Veja como avisar a Enel CE' })).toHaveAttribute('href', '#sem-luz=enel-ce');
  });

  it('código fora do formato volta à busca sem pedir nada à API', async () => {
    const { gateway } = open('#d=ENEL-CE');
    expect(await screen.findByText(UNKNOWN)).toBeInTheDocument();
    expect(gateway.listDistributors).not.toHaveBeenCalled();
    expect(gateway.getDistributor).not.toHaveBeenCalled();
  });

  it('distribuidora que não existe volta à busca', async () => {
    const { gateway } = open('#d=enel-rj');
    expect(await screen.findByText(UNKNOWN)).toBeInTheDocument();
    expect(gateway.getDistributor).not.toHaveBeenCalled();
  });

  it('um estado ainda sem páginas não impede a do outro', async () => {
    const gateway = fakeGateway({
      listDistributors: vi.fn((uf: string) =>
        uf === 'ce' ? Promise.resolve(ceDistributors) : Promise.reject(new NotFoundError('sem páginas')),
      ),
    });
    open('#d=enel-ce', gateway);
    expect(await screen.findByRole('heading', { level: 2, name: 'Enel CE' })).toBeInTheDocument();
  });

  it('API fora do ar: mensagem e tentar de novo', async () => {
    const listDistributors = vi.fn(() => Promise.reject(new DataUnavailableError()));
    open('#d=enel-ce', fakeGateway({ listDistributors }));
    expect(await screen.findByText(/Não conseguimos carregar os dados agora\./)).toBeInTheDocument();
    const calls = listDistributors.mock.calls.length;
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => { expect(listDistributors.mock.calls.length).toBeGreaterThan(calls); });
  });

  it('na página estática, o endereço sem # abre a distribuidora', async () => {
    document.documentElement.dataset.distribuidora = 'enel-ce';
    open('');
    expect(await screen.findByRole('heading', { level: 2, name: 'Enel CE' })).toBeInTheDocument();
  });
});
