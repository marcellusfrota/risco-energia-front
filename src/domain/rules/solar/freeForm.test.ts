import { describe, expect, it } from 'vitest';
import { EMPTY_FREE_FORM, type FreeForm, readFreeForm } from './freeForm.ts';

const filled: FreeForm = { name: ' Bomba d’água ', watts: '370', measure: 'hours', amount: '1,5', motor: true };
const errorsOf = (change: Partial<FreeForm>) => {
  const read = readFreeForm({ ...filled, ...change });
  return 'errors' in read ? read.errors : {};
};

describe('aparelho que não está na lista', () => {
  it('horas por dia, com vírgula', () => {
    expect(readFreeForm(filled)).toEqual({
      appliance: { name: 'Bomba d’água', watts: 370, hours: 1.5, monthlyKwh: null, motor: true },
    });
  });

  it('ou o consumo do mês', () => {
    expect(readFreeForm({ ...filled, watts: '1.200 W', measure: 'month', amount: '32,5 kWh' })).toEqual({
      appliance: { name: 'Bomba d’água', watts: 1200, hours: null, monthlyKwh: 32.5, motor: true },
    });
  });

  it('diz o que falta em cada campo', () => {
    expect(readFreeForm(EMPTY_FREE_FORM)).toEqual({
      errors: {
        name: 'Escreva o nome do aparelho.',
        watts: 'Digite a potência em W, de 1 a 20.000.',
        amount: 'Digite as horas por dia, de 0 a 24.',
      },
    });
    expect(errorsOf({ measure: 'month', amount: 'muito' })).toEqual({ amount: 'Digite o consumo em kWh por mês, de 0,1 a 5.000.' });
    expect(errorsOf({ watts: '0' })).toEqual({ watts: 'Digite a potência em W, de 1 a 20.000.' });
    expect(errorsOf({ amount: '25' })).toEqual({ amount: 'Digite as horas por dia, de 0 a 24.' });
    expect(errorsOf({ watts: '1,5 kW' })).toEqual({ watts: 'Digite a potência em W, de 1 a 20.000.' });
  });

  it('corta o nome comprido demais', () => {
    const read = readFreeForm({ ...filled, name: 'x'.repeat(90) });
    expect('appliance' in read && read.appliance.name).toHaveLength(60);
  });
});
