import type { AppInstaller } from '../../application/ports/appInstaller.ts';

/** O evento do Chrome, do Edge e do Samsung Internet; fora da biblioteca de tipos do TypeScript. */
interface InstallOffer extends Event {
  prompt(): Promise<unknown>;
}

/**
 * Guarda a oferta de instalação do navegador até a pessoa tocar no nosso botão. Sem ela (iPhone,
 * Firefox, site já instalado), `canInstall` fica falso.
 */
export function createBrowserInstaller(browser: Window): AppInstaller {
  let offer: InstallOffer | null = null;
  const listeners = new Set<() => void>();
  const change = (next: InstallOffer | null) => {
    offer = next;
    for (const listener of listeners) listener();
  };

  browser.addEventListener('beforeinstallprompt', (event) => {
    // Sem o convite que o navegador mostra por conta própria: o nosso fica só em "Estou sem luz".
    event.preventDefault();
    change(event as InstallOffer);
  });
  browser.addEventListener('appinstalled', () => { change(null); });

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    canInstall: () => offer !== null,
    install: async () => {
      const current = offer;
      if (current === null) return;
      // O navegador aceita uma oferta uma vez só; se a pessoa recusar, ele decide quando oferecer de novo.
      change(null);
      await current.prompt();
    },
  };
}
