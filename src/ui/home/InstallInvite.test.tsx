import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import type { AppInstaller, InstallWay } from '../../application/ports/appInstaller.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';

const INVITE = /^Tenha o Luzômetro no seu aparelho Os contatos da distribuidora abrem mesmo sem internet\. Instalar$/;
const invite = () => screen.queryByRole('button', { name: INVITE });
const homeReady = () => screen.findByRole('heading', { level: 1, name: 'Como é a energia na sua cidade?' });

/** Navegador que oferece a instalação quando o teste manda. */
function fakeInstaller(initial: InstallWay) {
  let way = initial;
  const listeners = new Set<() => void>();
  const offer = (next: InstallWay) => {
    way = next;
    for (const listener of listeners) listener();
  };
  const install = vi.fn(() => { offer(null); return Promise.resolve(); });
  const installer: AppInstaller = {
    subscribe: (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    way: () => way,
    install,
  };
  return { installer, offer, install };
}

function open(hash: string, installer?: AppInstaller) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, fakeGateway(), installer);
}

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});
afterEach(() => { window.history.replaceState(null, '', '/'); });

describe('convite para instalar', () => {
  it('fica na tela inicial, depois da faixa do Claude e antes do aviso de estimativas, que fecha a página', async () => {
    open('', fakeInstaller('offer').installer);
    await homeReady();
    const band = screen.getByRole('button', { name: INVITE });
    expect(band.previousElementSibling).toBe(screen.getByRole('link', { name: /^Novidade Pergunte ao Claude/ }));
    expect(band.nextElementSibling).toBe(screen.getByRole('complementary', { name: 'Sobre estes números' }));
  });

  it('o toque abre a confirmação do navegador e o convite some', async () => {
    const { installer, install } = fakeInstaller('offer');
    open('', installer);
    await homeReady();
    await userEvent.setup().click(screen.getByRole('button', { name: INVITE }));
    expect(install).toHaveBeenCalledOnce();
    expect(invite()).not.toBeInTheDocument();
  });

  it('aparece quando o navegador oferece, mesmo com a página já aberta', async () => {
    const { installer, offer } = fakeInstaller(null);
    open('', installer);
    await homeReady();
    expect(invite()).not.toBeInTheDocument();
    act(() => { offer('offer'); });
    expect(invite()).toBeInTheDocument();
  });

  it.each(['#sem-luz', '#sem-luz=enel-ce', '#direitos'])('em %s não há convite: ali a pessoa quer os contatos', (hash) => {
    open(hash, fakeInstaller('offer').installer);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Instalar/ })).not.toBeInTheDocument();
  });

  it('no iPhone, a mesma faixa ensina o caminho pelo menu Compartilhar, sem botão', async () => {
    open('', fakeInstaller('share-menu').installer);
    await homeReady();
    const band = screen.getByRole('complementary', { name: 'Tenha o Luzômetro no seu aparelho' });
    expect(band.previousElementSibling).toBe(screen.getByRole('link', { name: /^Novidade Pergunte ao Claude/ }));
    expect(band.nextElementSibling).toBe(screen.getByRole('complementary', { name: 'Sobre estes números' }));
    expect(band).toHaveTextContent('Os contatos da distribuidora abrem mesmo sem internet.');
    expect(band).toHaveTextContent('No menu do navegador, toque em Compartilhar e depois em “Adicionar à Tela de Início”.');
    expect(within(band).queryByRole('button')).not.toBeInTheDocument();
  });

  it.each(['#sem-luz', '#direitos'])('no iPhone, em %s também não há convite', (hash) => {
    open(hash, fakeInstaller('share-menu').installer);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByText(/Adicionar à Tela de Início/)).not.toBeInTheDocument();
  });

  it('navegador que não oferece instalação (Firefox, dentro do Instagram): nada aparece', async () => {
    open('');
    await homeReady();
    expect(screen.queryByRole('button', { name: /Instalar/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/Tenha o Luzômetro/)).not.toBeInTheDocument();
  });
});
