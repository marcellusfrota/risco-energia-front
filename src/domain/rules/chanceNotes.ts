import type { Distributor, DistributorNote } from '../models/distributors.ts';
import type { ChanceKind } from './chance.ts';

const CAUTION = 'Leia este número com mais cautela.';

const decimal = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 3 });

function noteText(distributor: string, horizon: string, note: DistributorNote): string {
  const start = `No teste final, nos circuitos da ${distributor}, a chance ${horizon}`;
  const values = `(${decimal(note.value)}, para um limite de ${decimal(note.limit)})`;
  switch (note.criterion) {
    case 'ece':
      return `${start} se afastou do que aconteceu mais do que o limite que usamos ${values}.`;
    case 'roc_auc':
      return `${start} separou os circuitos com e sem interrupção relevante menos do que o limite que usamos ${values}.`;
    default:
      return `${start} ficou fora de um dos limites de qualidade que usamos ${values}.`;
  }
}

/**
 * Notas da tela de chance de um município (D-053): uma frase por critério fora do limite, nas
 * distribuidoras que atendem a cidade, e a cautela uma vez no fim. Vazio sem nota no horizonte.
 */
export function chanceNotes(
  kind: ChanceKind,
  distributors: readonly Distributor[],
  cityDistributors: readonly string[],
): string[] {
  const horizon = kind === 'semana' ? 'da semana' : 'do mês';
  const texts = distributors
    .filter((d) => cityDistributors.includes(d.code))
    .flatMap((d) => (kind === 'semana' ? d.notes.week : d.notes.month).map((note) => noteText(d.name, horizon, note)));
  return texts.length === 0 ? [] : [...texts, CAUTION];
}
