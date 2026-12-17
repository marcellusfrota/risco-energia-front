import type { Meta } from '../models/meta.ts';
import type { Question } from './about.ts';
import { statePhrases } from './states.ts';

/**
 * Até 2025, mais de um terço dos registros da Neoenergia Elektro não chega a um circuito; em 2026,
 * quase todos chegam. Por isso a ficha de São Paulo não começa antes deste dia.
 */
const ELEKTRO_FIRST_DAY = '2026-01-01';

/** Por que a ficha começa em janeiro de 2026. Sai sozinha quando a janela de 12 meses passar desse dia. */
export function sheetStartQuestion(meta: Meta): Question | null {
  const elektro = meta.distributors.find((d) => d.code === 'elektro');
  if (!elektro || meta.sheet.start !== ELEKTRO_FIRST_DAY) return null;
  return {
    question: `Por que a ficha ${statePhrases(meta.state).of} começa em janeiro de 2026?`,
    answer:
      `Até 2025, mais de um terço dos registros de interrupção da ${elektro.name} não pôde ser ligado a um circuito ` +
      'da base que ela entrega à ANEEL; em 2026, quase todos puderam. Com os meses anteriores, as fichas das cidades ' +
      'dela mostrariam menos horas sem energia do que elas tiveram. ' +
      `O gráfico dos meses do ano, feito com os anos de ${meta.monthProfile.label}, usa nas cidades da ${elektro.name} ` +
      'só os registros ligados a um circuito, cerca de 60% do total. Supomos que os que ficaram de fora se distribuem ' +
      'pelos meses do mesmo jeito; por isso, leia esse gráfico com mais cautela nessas cidades.',
  };
}
