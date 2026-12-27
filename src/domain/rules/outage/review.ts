/** Prazo da revisão dos contatos (D-069) e das regras da ANEEL (D-070). */
export const REVIEW_DAYS = 90;

const DAY_MS = 86_400_000;

/** Nomes dos itens conferidos há mais de 90 dias; `npm run publicar` avisa. */
export function overdueNames(items: readonly { readonly name: string; readonly checkedOn: string }[], today: Date): string[] {
  const now = Date.parse(today.toISOString().slice(0, 10));
  return items.filter((g) => (now - Date.parse(g.checkedOn)) / DAY_MS > REVIEW_DAYS).map((g) => g.name);
}
