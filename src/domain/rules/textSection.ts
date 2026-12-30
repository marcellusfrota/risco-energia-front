export interface SectionLink {
  readonly href: string;
  readonly text: string;
}

/** Uma parte de página de texto: título, parágrafos e os links do fim. */
export interface TextSection {
  readonly title: string;
  readonly text: readonly string[];
  /** Endereços de fora que viram link no meio de um parágrafo, onde o texto deles aparece. */
  readonly inlineLinks?: readonly SectionLink[];
  /** A última frase, em destaque. */
  readonly closing?: string;
  readonly links?: readonly SectionLink[];
}
