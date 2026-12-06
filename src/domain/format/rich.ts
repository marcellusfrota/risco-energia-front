/** Frase com trechos em destaque, montada pelo domínio e desenhada pela interface. */
export interface Segment {
  readonly text: string;
  readonly strong?: true;
}

export const plain = (text: string): Segment => ({ text });
export const strong = (text: string): Segment => ({ text, strong: true });
