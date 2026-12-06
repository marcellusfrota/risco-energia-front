export interface Rank {
  readonly rank: number;
  readonly side: 'mais' | 'menos';
}

/**
 * Posição contada do lado mais perto: na metade de cima, "a 3ª com mais horas"; na de baixo,
 * "a 2ª com menos horas". `position` vai de 1 (mais horas) a `total`.
 */
export function rankFromEnd(position: number, total: number): Rank {
  return position <= total / 2
    ? { rank: position, side: 'mais' }
    : { rank: total - position + 1, side: 'menos' };
}
