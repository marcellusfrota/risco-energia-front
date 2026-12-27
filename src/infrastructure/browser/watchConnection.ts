import { onlineManager } from '@tanstack/react-query';

/**
 * Diz às consultas se o aparelho tem internet, já na abertura. Por conta própria, a biblioteca começa
 * sempre achando que sim: quem abrisse o site sem internet não veria os dados voltarem com ela.
 */
export function watchConnection(browser: Window): void {
  onlineManager.setEventListener((setOnline) => {
    const update = () => { setOnline(browser.navigator.onLine); };
    update();
    browser.addEventListener('online', update);
    browser.addEventListener('offline', update);
    return () => {
      browser.removeEventListener('online', update);
      browser.removeEventListener('offline', update);
    };
  });
}
