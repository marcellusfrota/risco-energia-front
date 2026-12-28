import type { Question } from '../about.ts';
import { EXCLUSION_CAVEAT, EXCLUSION_EXPLAINED } from './extremes.ts';

const q = (question: string, answer: string): Question => ({ question, answer });

/**
 * Perguntas e respostas da página da distribuidora: método, ressalvas e quem faz. `shortCut`: as
 * interrupções curtas ficam de fora dos números dela.
 */
export function distributorQuestions(name: string, shortCut: boolean): Question[] {
  return [
    q(
      'Estes números são os indicadores oficiais?',
      'Não. São estimativas do Luzômetro, feitas com os dados abertos da ANEEL. Os indicadores oficiais de ' +
        'continuidade, o DEC e o FEC, seguem regras próprias de apuração e não aparecem nesta página.',
    ),
    q(
      'De onde vêm os números?',
      `Das interrupções que a ${name} informa à ANEEL, publicadas como dados abertos desde 2018, e da base da rede ` +
        'elétrica que ela entrega à ANEEL (BDGD de 31/12/2025), que dá o número de consumidores. Registros repetidos ' +
        'ou quase repetidos saem da conta.',
    ),
    q(
      'O que entra na conta?',
      'As horas e as interrupções contam só as interrupções não programadas. As programadas, avisadas com ' +
        'antecedência, aparecem só na tela da duração, como parte das horas.' +
        (shortCut ? ' Interrupções com menos de 3 minutos ficam de fora, como nos indicadores oficiais.' : ''),
    ),
    q(
      'Por que os anos antigos são aproximados?',
      'Todos os anos dividem pelos consumidores da rede de 2025, a base mais recente. A rede muda com o tempo; por ' +
        'isso, nos anos mais antigos, o número por consumidor é aproximado.',
    ),
    q('O que é o motivo de expurgo?', `${EXCLUSION_EXPLAINED} ${EXCLUSION_CAVEAT}`),
    q(
      'Isto é um ranking de distribuidoras?',
      'Não. Cada página fala de uma distribuidora, com as mesmas regras para todas. As listas vêm em ordem ' +
        'alfabética, e a página não compara distribuidoras entre si.',
    ),
    q(
      'Quem faz o Luzômetro?',
      `Um projeto independente de pesquisa, sem relação com a ${name} nem com a ANEEL. Se a luz faltou agora, use ` +
        'os canais de atendimento da distribuidora.',
    ),
  ];
}
