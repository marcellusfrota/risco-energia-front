import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '../../application/errors.ts';
import { App } from '../../app/App.tsx';
import { DISTRIBUTOR_NOTICE } from '../../domain/rules/distributor/opening.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { dfGateway } from '../../test/fixtures-df.ts';
import { renderWithProviders } from '../../test/render.tsx';

const UNKNOWN = 'Não achamos as distribuidoras desse estado. Escolha uma cidade na lista.';
const TITLE = 'As distribuidoras do estado de São Paulo';

function open(hash: string, gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

// Como em DistributorPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  delete document.documentElement.dataset.distribuidoras;
  window.history.replaceState(null, '', '/');
});

describe('listagem das distribuidoras', () => {
  it('lista as distribuidoras de SP em ordem alfabética, sem números de desempenho', async () => {
    open('#distribuidoras=sp');
    expect(await screen.findByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
    const main = screen.getByRole('main');
    const links = within(within(main).getByRole('list')).getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual(['CPFL Piratininga', 'Enel SP']);
    expect(links[0]).toHaveAttribute('href', '#d=cpfl-piratininga');
    expect(within(main).getByText('4 cidades atendidas, 3 com ficha própria')).toBeInTheDocument();
    expect(within(main).getByText('2.000.000 consumidores e 500 circuitos')).toBeInTheDocument();
    expect(within(main).queryByText(/horas/)).not.toBeInTheDocument();
    expect(within(main).getByText('Dados até 31/10/2026.')).toBeInTheDocument();
    expect(within(main).getByText(DISTRIBUTOR_NOTICE)).toBeInTheDocument();
    expect(within(main).getByRole('link', { name: 'Ver a página do estado de São Paulo' })).toHaveAttribute('href', '#m=sp');
    expect(document.title).toBe(`${TITLE} · Luzômetro`);
  });

  it('leva à lista dos outros estados: no Ceará, com uma só, é o jeito de trocar de distribuidora', async () => {
    open('#distribuidoras=ce');
    await screen.findByRole('heading', { level: 1, name: 'A distribuidora do Ceará' });
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('link', { name: 'Distribuidoras do estado de São Paulo' })).toHaveAttribute('href', '#distribuidoras=sp');
    expect(main.queryByRole('link', { name: 'Distribuidoras do Ceará' })).not.toBeInTheDocument();
    const bar = within(screen.getByRole('banner'));
    expect(bar.getByRole('link', { name: 'Página inicial' })).toHaveAttribute('href', '#inicio');
    expect(bar.queryByRole('link', { name: 'Trocar cidade' })).not.toBeInTheDocument();
  });

  it('os outros estados vêm em ordem alfabética, e não na ordem da API', async () => {
    open('#distribuidoras=ce', dfGateway());
    await screen.findByRole('heading', { level: 1, name: 'A distribuidora do Ceará' });
    const links = within(screen.getByRole('main')).getAllByRole('link', { name: /^Distribuidoras d/ });
    expect(links.map((a) => a.textContent)).toEqual(['Distribuidoras do Distrito Federal', 'Distribuidoras do estado de São Paulo']);
  });

  it('estado desconhecido volta à busca', async () => {
    const { gateway } = open('#distribuidoras=rj');
    expect(await screen.findByText(UNKNOWN)).toBeInTheDocument();
    expect(gateway.listDistributors).not.toHaveBeenCalled();
  });

  it('estado sem páginas publicadas volta à busca com aviso', async () => {
    const listDistributors = vi.fn(() => Promise.reject(new NotFoundError('sem páginas')));
    open('#distribuidoras=sp', fakeGateway({ listDistributors }));
    expect(await screen.findByText(UNKNOWN)).toBeInTheDocument();
  });

  it('na página estática da listagem, o endereço sem # abre a lista', async () => {
    document.documentElement.dataset.distribuidoras = 'sp';
    open('');
    expect(await screen.findByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
  });
});
