/** Vitrine da aba Produtos (D-037): publicidade, a mesma para todas as cidades. */

/** Categoria do filtro da aba. A lista é da API; não depende da cidade nem dos números. */
export interface ProductCategory {
  readonly slug: string;
  readonly label: string;
}

export interface Product {
  readonly title: string;
  readonly store: string;
  readonly url: string;
  /** Endereço absoluto da foto, servida pela API. */
  readonly photoUrl: string;
  /** `slug` da categoria; vazio quando a API não informa (o produto aparece só em "Todos"). */
  readonly category: string;
}

export interface Showcase {
  readonly products: readonly Product[];
  /** Só as categorias que têm produto, na ordem das etiquetas. */
  readonly categories: readonly ProductCategory[];
  readonly advertiserFormUrl: string | null;
}

export const EMPTY_SHOWCASE: Showcase = { products: [], categories: [], advertiserFormUrl: null };
