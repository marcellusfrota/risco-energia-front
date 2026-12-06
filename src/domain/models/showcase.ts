/** Vitrine da aba Produtos (D-037): publicidade, a mesma para todas as cidades. */
export interface Product {
  readonly title: string;
  readonly store: string;
  readonly url: string;
  /** Endereço absoluto da foto, servida pela API. */
  readonly photoUrl: string;
}

export interface Showcase {
  readonly products: readonly Product[];
  readonly advertiserFormUrl: string | null;
}

export const EMPTY_SHOWCASE: Showcase = { products: [], advertiserFormUrl: null };
