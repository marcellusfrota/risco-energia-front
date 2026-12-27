import { describe, expect, it, vi } from 'vitest';
import { createBrowserInstaller } from './browserInstaller.ts';

const offer = (prompt = vi.fn(() => Promise.resolve())) => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt });
  window.dispatchEvent(event);
  return { event, prompt };
};

describe('instalação pelo navegador', () => {
  it('só dá para instalar depois que o navegador oferece, e o convite dele não aparece sozinho', () => {
    const installer = createBrowserInstaller(window);
    const listener = vi.fn();
    installer.subscribe(listener);
    expect(installer.canInstall()).toBe(false);
    const { event } = offer();
    expect(installer.canInstall()).toBe(true);
    expect(event.defaultPrevented).toBe(true);
    expect(listener).toHaveBeenCalledOnce();
  });

  it('instalar usa a oferta uma vez só', async () => {
    const installer = createBrowserInstaller(window);
    const { prompt } = offer();
    await installer.install();
    await installer.install();
    expect(prompt).toHaveBeenCalledOnce();
    expect(installer.canInstall()).toBe(false);
  });

  it('instalado pelo menu do navegador: a oferta some', () => {
    const installer = createBrowserInstaller(window);
    offer();
    window.dispatchEvent(new Event('appinstalled'));
    expect(installer.canInstall()).toBe(false);
  });

  it('quem deixa de ouvir não é mais avisado', () => {
    const installer = createBrowserInstaller(window);
    const listener = vi.fn();
    installer.subscribe(listener)();
    offer();
    expect(listener).not.toHaveBeenCalled();
  });
});
