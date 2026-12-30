import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LastDistributorStore } from '../../application/ports/lastDistributor.ts';
import { App } from '../../app/App.tsx';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { fortaleza } from '../../test/fixtures.ts';
import { renderWithProviders } from '../../test/render.tsx';

function memory(initial: string | null = null) {
  let code = initial;
  return { load: () => code, save: vi.fn((next: string) => { code = next; }) } satisfies LastDistributorStore;
}

function open(hash: string, lastDistributor?: LastDistributorStore, gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway, undefined, undefined, lastDistributor);
}

const footer = () => within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Estou sem luz' });
const goesTo = (href: string) => waitFor(() => { expect(footer()).toHaveAttribute('href', href); });

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => { window.history.replaceState(null, '', '/'); });

describe('"Estou sem luz" direto na distribuidora', () => {
  it.each(['#m=2304400', '#m=ce', '#d=enel-ce', '#distribuidoras=ce', '#cidade=2304400', '#m=2301406'])(
    'em %s abre a Enel CE, mesmo com outra lembrada', async (hash) => {
      open(hash, memory('enel_sp'));
      await goesTo('#sem-luz=enel-ce');
    },
  );

  it('também no menu do celular', async () => {
    open('#cidade=2304400');
    await goesTo('#sem-luz=enel-ce');
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const menu = within(screen.getByRole('navigation', { name: 'Principal' }));
    expect(menu.getByRole('link', { name: 'Estou sem luz' })).toHaveAttribute('href', '#sem-luz=enel-ce');
  });

  it('cidade ou estado com mais de uma distribuidora: a escolha, mesmo com uma lembrada', async () => {
    const distributors = [{ code: 'enel_sp', name: 'Enel SP' }, { code: 'edp_sp', name: 'EDP SP' }];
    open('#cidade=2304400', memory('enel_sp'), fakeGateway({ getMunicipality: () => Promise.resolve({ ...fortaleza, distributors }) }));
    await screen.findByRole('region', { name: 'Está sem luz agora?' });
    await goesTo('#sem-luz');
  });

  it('na tela inicial, nada lembrado abre a escolha; depois de um guia aberto, ele', async () => {
    const store = memory();
    open('', store);
    expect(await screen.findByRole('heading', { name: /ferramentas/ })).toBeInTheDocument();
    const tile = () => within(screen.getByRole('main')).getByRole('link', { name: 'Estou sem luz' });
    expect(tile()).toHaveAttribute('href', '#sem-luz');
    window.location.hash = '#sem-luz=enel-sp';
    await screen.findByRole('heading', { level: 1, name: 'Sem luz na área da Enel SP' });
    await waitFor(() => { expect(store.save).toHaveBeenCalledWith('enel_sp'); });
    window.location.hash = '#inicio';
    await screen.findByRole('heading', { name: /ferramentas/ });
    await waitFor(() => { expect(tile()).toHaveAttribute('href', '#sem-luz=enel-sp'); });
    expect(footer()).toHaveAttribute('href', '#sem-luz=enel-sp');
  });

  it('visitar uma cidade não muda a lembrada', async () => {
    const store = memory('enel_ce');
    open('#m=3550308', store);
    await goesTo('#sem-luz=enel-sp');
    expect(store.save).not.toHaveBeenCalled();
  });

  it('trocar de distribuidora leva à escolha, que não volta sozinha para a lembrada', async () => {
    open('#sem-luz=enel-ce', memory('enel_ce'));
    expect(screen.getByRole('link', { name: 'Enel CE: trocar distribuidora' })).toHaveAttribute('href', '#sem-luz');
    expect(screen.getByRole('link', { name: 'Escolher outra distribuidora' })).toHaveAttribute('href', '#sem-luz');
    await goesTo('#sem-luz=enel-ce');
    window.location.hash = '#sem-luz';
    expect(await screen.findByRole('heading', { level: 1, name: 'Estou sem luz' })).toBeInTheDocument();
    await goesTo('#sem-luz');
  });

  it('código guardado que não existe mais: a escolha', async () => {
    open('', memory('distribuidora_que_saiu'));
    expect(await screen.findByRole('heading', { name: /ferramentas/ })).toBeInTheDocument();
    expect(footer()).toHaveAttribute('href', '#sem-luz');
  });
});
