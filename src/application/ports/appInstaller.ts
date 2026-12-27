/** Instalar o site no aparelho. Quem decide se dá é o navegador. */
export interface AppInstaller {
  /** Avisa quando a resposta de `canInstall` muda; devolve como deixar de ouvir. */
  readonly subscribe: (listener: () => void) => () => void;
  readonly canInstall: () => boolean;
  /** Abre a confirmação do navegador. */
  readonly install: () => Promise<void>;
}
