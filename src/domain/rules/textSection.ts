export interface SectionLink {
  readonly href: string;
  readonly text: string;
}

/** Uma parte de página de texto: título, parágrafos e os links do fim. */
export interface TextSection {
  readonly title: string;
  readonly text: readonly string[];
  readonly links?: readonly SectionLink[];
}
