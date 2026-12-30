export const DURATION_TITLE = 'Quanto tempo a luz demora para voltar?';
export const DURATION_LEAD =
  'Escolha a cidade e veja em quanto tempo a luz voltou nas quedas mais recentes. Por enquanto, só no Ceará, no ' +
  'Distrito Federal, no Espírito Santo e em São Paulo.';
/** Nos botões. */
export const DURATION_BUTTON = 'Quanto tempo sem luz?';
export const DURATION_BANDS = 'Em quanto tempo a luz voltou';

export const DURATION_SEARCH = {
  label: 'Escolha a cidade',
  off: 'A busca por cidade não está disponível agora.',
  offline: 'Sem internet, a busca por cidade não funciona. Ela volta sozinha com a internet.',
};

/** O caminho para quem quer ter luz na próxima falta. */
export const TO_SOLAR = 'Calcular painéis e baterias';

export function resultTitle(city: string): string {
  return `Quando falta luz em ${city}, quanto tempo demora?`;
}

/** Título da aba; `state` é a sigla. */
export function resultPageTitle(city: string, state: string): string {
  return `Quanto tempo a luz demora para voltar em ${city} (${state})`;
}

/** Por que uma cidade com ficha está sem número. `published`: os dados do estado já trazem o tempo de volta. */
export function missingReason(city: string, published: boolean): string {
  if (!published) return 'Este número ainda não está disponível.';
  return `${city} teve poucas quedas registradas no período. Com tão poucas, o número não seria confiável.`;
}
