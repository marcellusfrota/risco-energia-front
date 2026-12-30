import { CITIES_OFF } from '../citySearch.ts';

export const COMPARE_NAME = 'Comparar cidades';
export const COMPARE_LEAD =
  'Veja em qual das duas falta menos luz, nos mesmos meses. Por enquanto, só no Ceará, no Distrito Federal, no Espírito Santo e em São Paulo.';
export const SECOND_CITY = 'Outra cidade';
export const COMPARE = 'Comparar';
export const SAME_CITY = 'Escolha duas cidades diferentes.';

export const CLOSE_TITLE = 'As duas ficaram quase o mesmo tempo sem luz';
export const winnerTitle = (less: string, more: string) => `${less} ficou menos tempo sem luz que ${more}`;
/** Medido de um ano para o outro, com pares de cidades do mesmo estado e de estados diferentes. */
export const KEPT = {
  close: 'Com uma diferença pequena assim, a ordem pode trocar no ano seguinte.',
  some: 'Uma diferença desse tamanho se manteve no ano seguinte em cerca de 7 de cada 10 comparações.',
  large: 'Uma diferença desse tamanho se manteve no ano seguinte em cerca de 9 de cada 10 comparações.',
} as const;

export const BARS_TITLE = 'Horas sem luz por consumidor';
export const SHARED_MONTHS = 'Aqui entram só os meses que as duas cidades têm.';
export const ROWS = {
  outages: 'Quantas vezes faltou luz',
  back: '9 de cada 10 quedas voltaram em',
  band: '8 de cada 10 consumidores ficaram sem luz',
} as const;
export const FEW_OUTAGES = 'Poucas quedas para dizer';
export const FEW_CIRCUITS = 'Poucos circuitos para dizer';
/** O nome da primeira tabela, para o leitor de tela. */
export const SIDE_BY_SIDE = 'As duas cidades, lado a lado';
/** O cabeçalho da coluna dos assuntos, que só o leitor de tela lê. */
export const COMPARED = 'O que se compara';
export const CAUSES_TITLE = 'De onde veio a falta de luz';
export const PLACE_NOTE =
  'O lugar dentro da cidade também conta: antes de fechar negócio, pergunte aos vizinhos com que frequência falta luz ali.';
/** O botão fica na coluna da cidade: o nome dela já está no alto e só o leitor de tela o ouve de novo. */
export const SEE_CITY = 'Ver cidade';
/** O assunto da linha dos botões, que só o leitor de tela lê. */
export const CITY_PAGE = 'Página da cidade';

export const compareOf = (first: string, second: string) => `${first} e ${second}, lado a lado`;
export const LOADING_COMPARISON = 'Comparando as cidades…';
export const COMPARE_SEARCH = {
  off: CITIES_OFF,
  offline: 'Sem internet, a comparação não abre. Ela volta sozinha com a internet.',
} as const;
export const noComparison = (city: string) => `Ainda não dá para comparar ${city}.`;
export const NO_COMPARISON = 'Ainda não dá para comparar essas duas cidades.';
export const noCityData = (city: string) => `${city} não tem dados suficientes.`;
export const OTHER_CITY = 'Escolha outra cidade.';
export const NO_SHARED_MONTHS = 'Os dados das duas cidades ainda não cobrem os mesmos meses.';
