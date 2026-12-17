/** Estado do produto: a sigla em minúsculas (`ce`, `sp`), como nos endereços (`#m=sp`), e o nome. */
export interface StateRef {
  readonly code: string;
  readonly name: string;
}

/** Estado com a sigla como se escreve (`SP`), como a API manda na meta. */
export interface StateIdentity extends StateRef {
  readonly abbreviation: string;
}

/** Linha de `/v1/states`: um estado com dados. */
export interface StateSummary extends StateIdentity {
  readonly municipalityCount: number;
  /** Último dia com dados, em ISO (`AAAA-MM-DD`). */
  readonly dataUntil: string;
}
