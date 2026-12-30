import type { RestorationCurve } from '../domain/models/restoration.ts';

/** Curva SINTÉTICA: metade das quedas acaba a cada 2 horas. Em 2 horas, 50%; em 4 horas, 75%. */
export const halvingCurve: RestorationCurve = {
  stepMinutes: 15, stillOut: Array.from({ length: 50 }, (_, i) => 0.5 ** (i / 8)),
};
