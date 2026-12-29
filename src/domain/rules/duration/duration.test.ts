import { describe, expect, it } from 'vitest';
import type { OutageDuration } from '../../models/duration.ts';
import { bandPercents, durationBands } from './bands.ts';
import { durationHash, durationPath } from './links.ts';
import { coverLabel, coverSentence, mainPhrase, outOfTen, periodNote, stateSentence, worstDayNote } from './phrases.ts';

const duration: OutageDuration = {
  records: 4000, bandShares: [0.68, 0.229, 0.061, 0.03], coversNinetyPercentMinutes: 222, worstDayShare: 0.07,
};
const withShares = (...bandShares: number[]): OutageDuration => ({ ...duration, bandShares });
const text = (segments: readonly { text: string }[]) => segments.map((s) => s.text).join('');

describe('faixas de duração', () => {
  it.each([
    [[0.68, 0.229, 0.061, 0.03], [68, 23, 6, 3]],
    [[0.333, 0.333, 0.333, 0.001], [34, 33, 33, 0]],
    [[0.505, 0.485, 0.005, 0.005], [51, 48, 1, 0]],
    [[1, 0, 0, 0], [100, 0, 0, 0]],
    // Caucaia: 89,98% em até 4 horas. A frase diz 8 de cada 10; as barras não podem somar 90%.
    [[0.6141, 0.2857, 0.0641, 0.0361], [61, 28, 7, 4]],
    [[0.62, 0.28, 0.06, 0.04], [62, 28, 6, 4]],
  ])('%j vira porcentagens inteiras que somam 100', (shares, percents) => {
    expect(bandPercents(withShares(...shares))).toEqual(percents);
    expect(percents.reduce((a, b) => a + b, 0)).toBe(100);
  });

  it('as barras nunca contradizem a frase, e nenhuma se afasta 1 ponto do valor exato', () => {
    for (let within = 0; within <= 10_000; within += 1) {
      const shares = [Math.floor(within * 0.63), within - Math.floor(within * 0.63), 0, 0];
      shares[2] = Math.floor((10_000 - within) * 0.41);
      shares[3] = 10_000 - within - shares[2];
      const exact = withShares(...shares.map((x) => x / 10_000));
      const percents = bandPercents(exact);
      const early = (percents[0] ?? 0) + (percents[1] ?? 0);
      expect(percents.reduce((a, b) => a + b, 0)).toBe(100);
      expect(Math.min(9, Math.floor(early / 10))).toBe(outOfTen(exact));
      percents.forEach((x, i) => { expect(Math.abs(x - (shares[i] ?? 0) / 100)).toBeLessThan(1); });
    }
  });

  it('cada faixa tem o nome e o valor escrito; a que existe nunca aparece como 0%', () => {
    expect(durationBands(withShares(0.6, 0.396, 0.004, 0)).map((b) => [b.label, b.text])).toEqual([
      ['Até 1 hora', '60%'], ['De 1 a 4 horas', '40%'], ['De 4 a 8 horas', 'menos de 1%'], ['Mais de 8 horas', '0%'],
    ]);
    expect(durationBands(withShares(0.998, 0.002, 0, 0)).map((b) => b.text)).toEqual([
      'mais de 99%', 'menos de 1%', '0%', '0%',
    ]);
  });
});

describe('frases da duração', () => {
  it.each([
    [[0.68, 0.229, 0.061, 0.03], 9],
    [[0.55, 0.303, 0.1, 0.047], 8],
    [[0.6, 0.3, 0.05, 0.05], 9],
    [[1, 0, 0, 0], 9],
    [[0.02, 0.03, 0.5, 0.45], 0],
  ])('%j: de cada 10, conta para baixo e nunca chega a 10', (shares, count) => {
    expect(outOfTen(withShares(...shares))).toBe(count);
  });

  it('a frase principal fala de vezes, não de pessoas', () => {
    expect(text(mainPhrase(duration))).toBe(
      'De cada 10 vezes que um consumidor ficou sem luz, em pelo menos 9 ela voltou em até 4 horas.',
    );
    expect(text(mainPhrase(withShares(0.02, 0.03, 0.5, 0.45)))).toBe(
      'De cada 10 vezes que um consumidor ficou sem luz, em menos de 1 ela voltou em até 4 horas.',
    );
  });

  it('a frase do estado', () => {
    expect(stateSentence(withShares(0.527, 0.343, 0.087, 0.043), 'no Ceará')).toBe(
      'No Ceará, em pelo menos 8 de cada 10 vezes a luz voltou em até 4 horas.',
    );
  });

  it.each([
    [3, 'meia hora'], [30, 'meia hora'], [31, '1 hora'], [60, '1 hora'], [61, '1 hora e meia'], [222, '4 horas'],
    [240, '4 horas'], [241, '4 horas e meia'], [720, '12 horas'], [721, 'mais de 12 horas'],
  ])('%i minutos: %s, sempre para cima', (minutes, label) => {
    expect(coverLabel(minutes)).toBe(label);
  });

  it('o tempo que cobre 9 de cada 10', () => {
    expect(text(coverSentence(duration))).toBe('Tempo que cobre 9 de cada 10 quedas: 4 horas.');
  });

  it('só avisa do dia ruim acima de 30%', () => {
    expect(worstDayNote({ ...duration, worstDayShare: 0.3 })).toBeNull();
    expect(worstDayNote({ ...duration, worstDayShare: 0.3001 })).toBe('Um único dia ruim pesou muito neste resultado.');
  });

  it('o período traz os meses que ficaram de fora e o que foi contado', () => {
    expect(periodNote({ label: 'janeiro a outubro de 2026', excludedLabel: 'setembro de 2026' })).toBe(
      'De janeiro a outubro de 2026, sem setembro de 2026. Só interrupções não programadas, de 3 minutos ou mais.',
    );
  });
});

describe('endereços da duração', () => {
  it('a escolha e a cidade', () => {
    expect(durationHash()).toBe('#quanto-tempo-sem-luz');
    expect(durationHash('2304400')).toBe('#cidade=2304400');
    expect(durationPath()).toBe('/quanto-tempo-sem-luz');
  });
});
