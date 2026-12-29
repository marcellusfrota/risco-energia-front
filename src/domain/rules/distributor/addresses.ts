import { slugify } from '../../format/text.ts';
import type { DistributorScreenId } from './screens.ts';

/** Slug válido: letras minúsculas e números, em partes separadas por um hífen, até 40 caracteres. */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_LENGTH = 40;

/** Endereço da distribuidora: o código da API com hífen no lugar do sublinhado (`enel_sp` → `enel-sp`). */
export function distributorSlug(code: string): string {
  return code.replaceAll('_', '-');
}

/**
 * Código da API a partir do slug do endereço; nulo quando o texto não é um slug válido. Assim, um
 * endereço digitado ou colado errado nunca vira pedido à API.
 */
export function distributorCodeOf(slug: string): string | null {
  if (slug.length > MAX_LENGTH || !SLUG.test(slug)) return null;
  return slug.replaceAll('-', '_');
}

export function distributorHash(code: string, screen?: DistributorScreenId | null): string {
  return `#d=${distributorSlug(code)}${screen ? `&tela=${screen}` : ''}`;
}

/** Listagem das distribuidoras de um estado (sigla em minúsculas); sem ele, a de todas. */
export function distributorsHash(state?: string): string {
  return state === undefined ? '#distribuidoras' : `#distribuidoras=${encodeURIComponent(state)}`;
}

/** Página estática de uma distribuidora (`/distribuidora/enel-sp`). */
export function distributorPath(code: string): string {
  return `/distribuidora/${distributorSlug(code)}`;
}

/** Página estática da listagem de um estado (`/distribuidoras/sao-paulo`); sem ele, a de todas (`/distribuidoras`). */
export function distributorsPath(stateName?: string): string {
  return stateName === undefined ? '/distribuidoras' : `/distribuidoras/${slugify(stateName)}`;
}
