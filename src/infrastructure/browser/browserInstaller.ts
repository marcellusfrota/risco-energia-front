import type { AppInstaller } from '../../application/ports/appInstaller.ts';
import { installsByShareMenu } from './appleShareMenu.ts';

/** O evento do Chrome, do Edge e do Samsung Internet; fora da biblioteca de tipos do TypeScript. */
interface InstallOffer extends Event {
  prompt(): Promise<unknown>;
}

/**
 * Guarda a oferta de instalação do navegador até a pessoa tocar no nosso botão. Sem ela, resta o menu
 * Compartilhar do iPhone e do iPad, ou nada (Firefox, site já instalado).
 */
export function createBrowserInstaller(browser: Window): AppInstaller {
  const withoutOffer = installsByShareMenu(browser.navigator) ? 'share-menu' : null;
  let offer: InstallOffer | null = null;
  const listeners = new Set<() => void>();
  const change = (next: InstallOffer | null) => {
    offer = next;
    for (const listener of listeners) listener();
  };

  browser.addEventListener('beforeinstallprompt', (event) => {
    // Sem o convite que o navegador mostra por conta própria: o nosso fica só na tela inicial.
    event.preventDefault();
    change(event as InstallOffer);
  });
  browser.addEventListener('appinstalled', () => { change(null); });

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    way: () => (offer === null ? withoutOffer : 'offer'),
    install: async () => {
      const current = offer;
      if (current === null) return;
      // O navegador aceita uma oferta uma vez só; se a pessoa recusar, ele decide quando oferecer de novo.
      change(null);
      await current.prompt();
    },
  };
}
