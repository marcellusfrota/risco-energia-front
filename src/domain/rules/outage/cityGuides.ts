import type { OutageGuide } from '../../models/outageGuide.ts';
import { guideByCode, OUTAGE_GUIDES } from './guides/index.ts';

export interface OutageCity {
  readonly name: string;
  readonly state: string;
  /** Códigos das distribuidoras que atendem a cidade. */
  readonly distributors: readonly string[];
}

export interface CityGuides {
  readonly guides: readonly OutageGuide[];
  /** O que falta a pessoa decidir; nulo quando há um guia só, que abre direto. */
  readonly message: string | null;
}

/** Os guias de uma cidade: o da distribuidora dela, os das duas que a dividem ou, sem nenhuma na base, os do estado. */
export function cityGuides(city: OutageCity): CityGuides {
  const guides = city.distributors.flatMap((code) => guideByCode(code) ?? []);
  if (guides.length === 1) return { guides, message: null };
  if (guides.length === 0) {
    return {
      guides: OUTAGE_GUIDES.filter((g) => g.state === city.state),
      message: `Não temos a distribuidora de ${city.name} na nossa base. Veja o nome na conta de luz e escolha na lista.`,
    };
  }
  const count = guides.length === 2 ? 'Duas' : String(guides.length);
  return { guides, message: `${count} distribuidoras atendem ${city.name}. Veja na conta de luz qual é a sua.` };
}
