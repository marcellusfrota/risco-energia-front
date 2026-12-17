import { formatNumber } from '../format/numbers.ts';
import { plain, type Segment, strong } from '../format/rich.ts';

/**
 * Frase depois do número de horas: no estado, a mediana das cidades; no município, a diferença
 * para a cidade típica (mediana). Menos de meia hora de diferença conta como igual.
 */
export function hoursComparison(
  hours: number | null,
  median: number | null,
  isState: boolean,
  stateOf: string,
): readonly Segment[] {
  const typical = `${formatNumber(median)} h`;
  if (isState) {
    return [
      plain('sem energia. Metade das cidades ficou abaixo de '),
      strong(`${formatNumber(median)} horas`),
      plain(', e metade acima.'),
    ];
  }
  if (hours === null || median === null) return [plain('sem energia.')];
  const difference = hours - median;
  if (Math.abs(difference) < 0.5) {
    return [
      plain('sem energia, '),
      strong('praticamente igual'),
      plain(` à cidade típica ${stateOf} (${typical}).`),
    ];
  }
  return [
    plain('sem energia. São '),
    strong(`${formatNumber(Math.abs(difference))} horas a ${difference > 0 ? 'mais' : 'menos'}`),
    plain(` que a cidade típica ${stateOf} (${typical}).`),
  ];
}
