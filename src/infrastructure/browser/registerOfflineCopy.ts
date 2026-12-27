/** Gravado no build por `scripts/offline.mjs`. */
const WORKER = '/sw.js';

/**
 * Liga a cópia que abre "Estou sem luz" e os direitos sem internet. Espera a página carregar, para
 * não disputar a rede com ela. Navegador sem o recurso, ou em modo privado, segue como um site comum.
 */
export function registerOfflineCopy(browser: Window): void {
  const { navigator, document } = browser;
  if (!('serviceWorker' in navigator)) return;
  const register = () => {
    navigator.serviceWorker.register(WORKER).catch(() => undefined);
  };
  if (document.readyState === 'complete') register();
  else browser.addEventListener('load', register, { once: true });
}
