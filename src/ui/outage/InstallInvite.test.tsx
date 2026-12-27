import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import type { AppInstaller } from '../../application/ports/appInstaller.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';

const INVITE = 'Guarde o Luzômetro neste aparelho para abrir esta página sem internet.';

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
  it.each(['#sem-luz', '#sem-luz=enel-ce'])('em %s, o botão abre a confirmação do navegador e o convite some', async (hash) => {
    const { installer, install } = fakeInstaller(true);
    open(hash, installer);
    expect(screen.getByText(INVITE)).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Instalar' }));
    expect(install).toHaveBeenCalledOnce();
    expect(screen.queryByText(INVITE)).not.toBeInTheDocument();
  });

  it('aparece quando o navegador oferece, mesmo com a página já aberta', () => {
    const { installer, offer } = fakeInstaller(false);
    open('#sem-luz', installer);
    expect(screen.queryByText(INVITE)).not.toBeInTheDocument();
    act(() => { offer(true); });
    expect(screen.getByText(INVITE)).toBeInTheDocument();
  });

  it('nas outras páginas não há convite', async () => {
    const { installer } = fakeInstaller(true);
    open('', installer);
    expect(await screen.findByRole('heading', { level: 1, name: 'Como é a energia na sua cidade?' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Instalar' })).not.toBeInTheDocument();
  });

  it('navegador que não oferece instalação (iPhone, Firefox): nada aparece', () => {
    open('#sem-luz');
    expect(screen.queryByRole('button', { name: 'Instalar' })).not.toBeInTheDocument();
  });
});
