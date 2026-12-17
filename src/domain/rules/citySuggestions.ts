import { normalizeName } from '../format/text.ts';
import { type SearchCity, searchLabel } from './citySearch.ts';

/** Nome para comparar: sem acento, minúsculo, com hífen e apóstrofo virando espaço ("embu guacu"). */
const comparable = (text: string) => normalizeName(text).replace(/[-'’]+/g, ' ').replace(/\s+/g, ' ');

/**
 * Sugestões para o texto digitado, sem acento nem maiúscula ("sao" acha "São Paulo"): primeiro as
 * cidades cujo nome começa com o texto, depois as que têm uma palavra começando com ele ("paulo"
 * acha "São Paulo"), cada grupo na ordem da lista recebida. Sem texto, nenhuma. Vêm todas as
 * que combinam: São Paulo tem 27 cidades começando com "São", e a lista rola. Compara com o nome e a
 * sigla, como a lista mostra ("São Paulo (SP)"); entre parênteses, a sigla sozinha não acha todas.
 */
export function suggestCities(cities: readonly SearchCity[], typed: string): SearchCity[] {
  const key = comparable(typed);
  if (key === '') return [];
  const starting: SearchCity[] = [];
  const containing: SearchCity[] = [];
  for (const city of cities) {
    const name = comparable(searchLabel(city));
    if (name.startsWith(key)) starting.push(city);
    else if (name.includes(` ${key}`)) containing.push(city);
  }
  return [...starting, ...containing];
}
