/**
 * Como instalar neste aparelho: `offer` é a confirmação do navegador, aberta por `install`; `share-menu`
 * é o menu Compartilhar do iPhone e do iPad, que o site não abre sozinho. Nulo quando não dá, ou já foi.
 */
export type InstallWay = 'offer' | 'share-menu' | null;

/** Instalar o site no aparelho. Quem decide se dá é o navegador. */
export interface AppInstaller {
  /** Avisa quando a resposta de `way` muda; devolve como deixar de ouvir. */
  readonly subscribe: (listener: () => void) => () => void;
  readonly way: () => InstallWay;
  /** Abre a confirmação do navegador; sem oferta, não faz nada. */
  readonly install: () => Promise<void>;
}
