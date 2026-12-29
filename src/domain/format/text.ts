export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}

const listFormat = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' });

/** Lista em português: "a, b e c". */
export function formatList(items: readonly string[]): string {
  return listFormat.format(items);
}

/** Prende o "R$" e a unidade ao número, com espaço que não quebra: a virada da linha não separa os dois. */
export function keepUnits(text: string): string {
  return text.replace(/R\$ (?=\d)/g, 'R$$\u00a0').replace(/(\d) (?=(?:kWh|kW|W|V|Ah)(?![\p{L}\d]))/gu, '$1\u00a0');
}

/** Nome para comparar na busca: sem acentos, minúsculo e sem espaços nas pontas. */
export function normalizeName(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

/** Nome para endereço: sem acento, minúsculo, com hífens no lugar de espaços e sinais. */
export function slugify(text: string): string {
  return normalizeName(text).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

/** Ordem alfabética do português (acentos não mudam a ordem). */
export function compareNames(a: string, b: string): number {
  return collator.compare(a, b);
}
