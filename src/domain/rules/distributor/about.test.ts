import { describe, expect, it } from 'vitest';
import { distributorQuestions } from './about.ts';
import { EXCLUSION_CAVEAT, EXCLUSION_EXPLAINED } from './extremes.ts';

describe('perguntas da página da distribuidora', () => {
  const questions = distributorQuestions('Enel CE', false);

  it('sete perguntas, a primeira sobre os indicadores oficiais', () => {
    expect(questions).toHaveLength(7);
    expect(questions[0]?.question).toBe('Estes números são os indicadores oficiais?');
    expect(questions[0]?.answer).toContain('DEC e o FEC');
  });

  it('o nome da distribuidora aparece nas respostas de origem e de autoria', () => {
    const answer = (question: string) => questions.find((q) => q.question === question)?.answer ?? '';
    expect(answer('De onde vêm os números?')).toMatch(/^Das interrupções que a Enel CE informa à ANEEL,/);
    expect(answer('Quem faz o Luzômetro?')).toContain('sem relação com a Enel CE nem com a ANEEL');
  });

  it('o expurgo é explicado como declarado pela distribuidora', () => {
    const answer = questions.find((q) => q.question === 'O que é o motivo de expurgo?')?.answer;
    expect(answer).toBe(`${EXCLUSION_EXPLAINED} ${EXCLUSION_CAVEAT}`);
  });

  it('com a duração mínima, diz que as interrupções curtas ficam de fora', () => {
    const inAccount = (list: typeof questions) => list.find((q) => q.question === 'O que entra na conta?')?.answer;
    expect(inAccount(distributorQuestions('EDP ES', true))).toMatch(/Interrupções com menos de 3 minutos ficam de fora, como nos indicadores oficiais\.$/);
    expect(inAccount(questions)).not.toContain('3 minutos');
  });

  it('não é ranking', () => {
    expect(questions.map((q) => q.question)).toContain('Isto é um ranking de distribuidoras?');
  });
});
