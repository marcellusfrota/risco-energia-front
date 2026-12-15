import { compareNames } from '../format/text.ts';
import type { MunicipalitySummary } from '../models/municipality.ts';

export interface MapSummary {
  /** Mediana das horas por consumidor; nula sem cidades com número. */
  readonly median: number | null;
  /** Nomes das cidades com mais horas, da maior para a menor. */
  readonly most: readonly string[];
  /** Nomes das cidades com menos horas, da menor para a maior. */
  readonly least: readonly string[];
  /** Quantas cidades têm número. */
  readonly listed: number;
}

/** Resumo calculado para o texto do mapa; empates nas horas seguem a ordem alfabética. */
export function mapSummary(municipalities: readonly MunicipalitySummary[], size = 5): MapSummary {
  const cities = municipalities.flatMap((m) => (m.hours === null ? [] : [{ name: m.name, hours: m.hours }]));
  const ascending = [...cities].sort((a, b) => a.hours - b.hours || compareNames(a.name, b.name));
  const descending = [...cities].sort((a, b) => b.hours - a.hours || compareNames(a.name, b.name));
  const n = ascending.length;
  const hoursAt = (i: number) => ascending[i]?.hours ?? 0;
  const median = n === 0 ? null : n % 2 === 1 ? hoursAt((n - 1) / 2) : (hoursAt(n / 2 - 1) + hoursAt(n / 2)) / 2;
  return {
    median,
    most: descending.slice(0, size).map((c) => c.name),
    least: ascending.slice(0, size).map((c) => c.name),
    listed: n,
  };
}
