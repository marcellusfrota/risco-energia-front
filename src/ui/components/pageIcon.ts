import { parseHash, type Route } from '../../domain/rules/addresses.ts';
import type { IconName } from './iconShapes.tsx';

/** As páginas em que a pessoa escolhe, preenche ou explora. As outras são só para ler. */
const ICONS: Readonly<Partial<Record<Route['kind'], IconName>>> = {
  home: 'buscar', place: 'barras', distributor: 'poste', outage: 'raio', duration: 'relogio', solar: 'solar', business: 'bateria', report: 'relatorio', compare: 'comparar',
};

/** O ícone da página aonde o link leva; nulo na página só de texto e fora do site. */
export function pageIcon(href: string): IconName | null {
  return (href.startsWith('#') ? ICONS[parseHash(href).kind] : undefined) ?? null;
}
