import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import type { AppInstaller } from '../../application/ports/appInstaller.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';

const INVITE = /^Tenha o Luzômetro no seu aparelho Os contatos da distribuidora abrem mesmo sem internet\. Instalar$/;
const invite = () => screen.queryByRole('button', { name: INVITE });
const homeReady = () => screen.findByRole('heading', { level: 1, name: 'Como é a energia na sua cidade?' });

/** Navegador que oferece a instalação quando o teste manda. */
function fakeInstaller(initial: boolean) {
  let available = initial;
  const listeners = new Set<() => void>();
  const offer = (next: boolean) => {
    available = next;
    for (const listener of listeners) listener();
  };
  const install = vi.fn(() => { offer(false); return Promise.resolve(); });
  const installer: AppInstaller = {
    subscribe: (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    canInstall: () => available,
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
    open('', fakeInstaller(true).installer);
    await homeReady();
    const band = screen.getByRole('button', { name: INVITE });
    expect(band.previousElementSibling).toBe(screen.getByRole('link', { name: /^Novidade Pergunte ao Claude/ }));
    expect(band.nextElementSibling).toBe(screen.getByRole('complementary', { name: 'Sobre estes números' }));
  });

  it('o toque abre a confirmação do navegador e o convite some', async () => {
    const { installer, install } = fakeInstaller(true);
    open('', installer);
    await homeReady();
    await userEvent.setup().click(screen.getByRole('button', { name: INVITE }));
    expect(install).toHaveBeenCalledOnce();
    expect(invite()).not.toBeInTheDocument();
  });

  it('aparece quando o navegador oferece, mesmo com a página já aberta', async () => {
    const { installer, offer } = fakeInstaller(false);
    open('', installer);
    await homeReady();
    expect(invite()).not.toBeInTheDocument();
    act(() => { offer(true); });
    expect(invite()).toBeInTheDocument();
  });

  it.each(['#sem-luz', '#sem-luz=enel-ce', '#direitos'])('em %s não há convite: ali a pessoa quer os contatos', (hash) => {
    open(hash, fakeInstaller(true).installer);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Instalar/ })).not.toBeInTheDocument();
  });

  it('navegador que não oferece instalação (iPhone, Firefox): nada aparece', async () => {
    open('');
    await homeReady();
    expect(screen.queryByRole('button', { name: /Instalar/ })).not.toBeInTheDocument();
  });
});
