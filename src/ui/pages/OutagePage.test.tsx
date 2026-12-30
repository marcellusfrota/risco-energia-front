import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import { OUTAGE_GUIDES } from '../../domain/rules/outage/guides/index.ts';
import { BILL_HINT, guideNotice, SAFETY } from '../../domain/rules/outage/texts.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { ceCities } from '../../test/fixtures.ts';
import { dfGateway } from '../../test/fixtures-df.ts';
import { cacapava, spCities, spMunicipalities } from '../../test/fixtures-sp.ts';
import { renderWithProviders } from '../../test/render.tsx';

const CITY = 'Qual é a sua cidade?';
const NO_SEARCH = 'A busca por cidade não está disponível agora. Escolha a distribuidora na lista.';

function open(hash: string, gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

const guideLinks = () =>
  within(screen.getByRole('main')).getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('#sem-luz='));

async function searchCity(name: string) {
  const user = userEvent.setup();
  await user.type(await screen.findByRole('combobox', { name: CITY }), name);
  await user.click(screen.getByRole('button', { name: 'Ver' }));
}

// Como em DistributorPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  delete document.documentElement.dataset.semLuz;
  window.history.replaceState(null, '', '/');
});

describe('Estou sem luz: escolha da distribuidora', () => {
  it('lista as 11 distribuidoras por estado, com a dica da conta e o aviso de segurança', async () => {
    open('#sem-luz');
    expect(screen.getByRole('heading', { level: 1, name: 'Estou sem luz' })).toBeInTheDocument();
    expect(guideLinks()).toHaveLength(11);
    expect(within(screen.getByRole('list', { name: 'Espírito Santo' })).getAllByRole('link').map((a) => a.textContent)).toEqual(['EDP ES', 'Santa Maria']);
    expect(within(screen.getByRole('list', { name: 'Ceará' })).getAllByRole('link').map((a) => a.textContent)).toEqual(['Enel CE']);
    expect(within(screen.getByRole('list', { name: 'São Paulo' })).getAllByRole('link')).toHaveLength(7);
    expect(screen.getByRole('link', { name: 'Enel CE' })).toHaveAttribute('href', '#sem-luz=enel-ce');
    expect(screen.getByText(BILL_HINT)).toBeInTheDocument();
    expect(screen.getByText(SAFETY.text)).toBeInTheDocument();
    expect(document.title).toBe('Estou sem luz: como avisar a distribuidora · Luzômetro');
    expect(await screen.findByRole('combobox', { name: CITY })).toBeInTheDocument();
  });

  it('cidade com uma distribuidora abre o guia dela, com o foco no título', async () => {
    open('#sem-luz');
    await searchCity('fortaleza');
    const title = await screen.findByRole('heading', { level: 1, name: 'Sem luz na área da Enel CE' });
    expect(window.location.hash).toBe('#sem-luz=enel-ce');
    await waitFor(() => { expect(title).toHaveFocus(); });
  });

  it('Brasília abre o guia da Neoenergia Brasília', async () => {
    open('#sem-luz', dfGateway());
    await searchCity('brasilia');
    expect(await screen.findByRole('heading', { level: 1, name: 'Sem luz na área da Neoenergia Brasília' })).toBeInTheDocument();
  });

  it('cidade com duas distribuidoras mostra as duas e pede para olhar a conta', async () => {
    const shared = { ...spCities, withSheet: spMunicipalities.map((c) => ({ ...c, distributors: ['edp_sp', 'enel_sp'] })) };
    const listMunicipalities = vi.fn((uf: string) => Promise.resolve(uf === 'sp' ? shared : ceCities));
    open('#sem-luz', fakeGateway({ listMunicipalities }));
    await searchCity(cacapava.name);
    const answer = await screen.findByText('Duas distribuidoras atendem Caçapava. Veja na conta de luz qual é a sua.');
    expect(answer).toHaveFocus();
    expect(screen.queryByText(BILL_HINT)).not.toBeInTheDocument();
    expect(guideLinks().map((a) => a.textContent)).toEqual(['EDP SP', 'Enel SP']);
    expect(window.location.hash).toBe('#sem-luz');
  });

  it('depois de um nome errado, a cidade certa apaga a mensagem de erro', async () => {
    const user = userEvent.setup();
    open('#sem-luz');
    await searchCity('Recife');
    expect(screen.getByText('Não achamos essa cidade. Escolha um nome da lista.')).toBeVisible();
    await user.clear(screen.getByRole('combobox', { name: CITY }));
    await searchCity('holambra');
    expect(screen.queryByText('Não achamos essa cidade. Escolha um nome da lista.')).not.toBeInTheDocument();
  });

  it('cidade sem distribuidora na base mostra as do estado', async () => {
    open('#sem-luz');
    await searchCity('holambra');
    expect(await screen.findByText(/Não temos a distribuidora de Holambra na nossa base/)).toHaveFocus();
    expect(guideLinks()).toHaveLength(7);
  });

  it('API fora do ar: sem a busca, com aviso, e a lista continua', async () => {
    open('#sem-luz', fakeGateway({ listStates: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(await screen.findByText(NO_SEARCH)).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(guideLinks()).toHaveLength(11);
  });

  it('se a lista de cidades falhar, dá para tentar de novo sem sair da página', async () => {
    const user = userEvent.setup();
    const listMunicipalities = vi.fn((uf: string) => Promise.resolve(uf === 'sp' ? spCities : ceCities));
    listMunicipalities.mockRejectedValueOnce(new DataUnavailableError('x'));
    open('#sem-luz', fakeGateway({ listMunicipalities }));
    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('combobox', { name: CITY })).toBeInTheDocument();
  });

  it('endereço de distribuidora desconhecida mostra a escolha', () => {
    open('#sem-luz=light-rj');
    expect(screen.getByRole('heading', { level: 1, name: 'Estou sem luz' })).toBeInTheDocument();
  });

  it('na página estática da escolha, o endereço sem # abre a escolha', () => {
    document.documentElement.dataset.semLuz = '';
    open('');
    expect(screen.getByRole('heading', { level: 1, name: 'Estou sem luz' })).toBeInTheDocument();
  });
});

describe('Estou sem luz: guia de uma distribuidora', () => {
  it.each(OUTAGE_GUIDES.map((g) => [g.name, g] as const))('%s: cada canal é um link com o endereço conferido', (name, guide) => {
    open(`#sem-luz=${guide.code.replaceAll('_', '-')}`);
    expect(screen.getByRole('heading', { level: 1, name: `Sem luz na área da ${name}` })).toBeInTheDocument();
    const channels = within(screen.getByRole('list', { name: `Avise a ${name}` })).getAllByRole('link');
    expect(channels.map((a) => a.getAttribute('href'))).toEqual(guide.channels.map((c) => c.href));
    guide.channels.forEach((channel, i) => {
      expect(channels[i]).toHaveTextContent(channel.value);
    });
    expect(document.title).toBe(`Sem luz na área da ${name}: como avisar · Luzômetro`);
  });

  it('segurança, conta por perto, protocolo, data da conferência, fontes e o aviso de que o site não registra a falta', () => {
    open('#sem-luz=enel-ce');
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('link', { name: 'Ligar para os bombeiros: 193' })).toHaveAttribute('href', 'tel:193');
    expect(main.getByText(/Deixe a conta de luz por perto/)).toBeInTheDocument();
    expect(main.getByText('Guarde o número do protocolo: a ouvidoria pede esse número.')).toBeInTheDocument();
    expect(main.getByText(/ouvidoria da Enel CE: 0800 280 4100/)).toBeInTheDocument();
    expect(main.getByText('Contatos conferidos em 27/12/2026.')).toBeInTheDocument();
    expect(main.getByRole('link', { name: /Enel Ceará, falta de luz/ })).toHaveAttribute('rel', 'noopener');
    expect(main.getByText(guideNotice('Enel CE'))).toBeInTheDocument();
    expect(main.getByRole('button', { name: 'O que fazer quando queimar aparelhos eletrônicos?' })).toBeInTheDocument();
    const another = main.getByRole('link', { name: 'Escolher outra distribuidora' });
    const inBar = within(screen.getByRole('banner')).getByRole('link', { name: 'Enel CE: trocar distribuidora' });
    expect(another).toHaveAttribute('href', '#sem-luz');
    expect(inBar).toHaveAttribute('href', '#sem-luz');
    expect(another.querySelector('svg')?.innerHTML).toBe(inBar.querySelector('svg')?.innerHTML);
  });

  it('o aplicativo só aparece quando a distribuidora descreve o caminho', () => {
    open('#sem-luz=enel-ce');
    expect(screen.getByText(/No aplicativo da Enel CE/)).toBeInTheDocument();
  });

  it('sem aplicativo descrito, sem a linha dele', () => {
    open('#sem-luz=edp-sp');
    expect(screen.queryByText(/No aplicativo/)).not.toBeInTheDocument();
  });

  it('abre sem esperar a API, e sem publicidade', () => {
    const never = () => new Promise<never>(() => undefined);
    open('#sem-luz=enel-ce', fakeGateway({ getMeta: never, getState: never, listMunicipalities: never }));
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Avise a Enel CE' })).toBeInTheDocument();
    // O lugar da conta já está guardado, para o resto não pular quando ela chegar.
    expect(screen.getByRole('region', { name: 'A chance de a luz voltar' })).toHaveAttribute('aria-busy', 'true');
    expect(document.querySelector('[rel~="sponsored"]')).toBeNull();
  });
});
