import { describe, expect, it } from 'vitest';
import type { Distributor } from '../models/distributors.ts';
import { chanceNotes } from './chanceNotes.ts';
import { distributorLine } from './distributors.ts';
import { periodLabel } from './period.ts';
import { REASON_LABELS, reasonText } from './withoutSheet.ts';

const DISTRIBUTORS: Distributor[] = [
  { code: 'enel_sp', name: 'Enel SP', notes: { week: [], month: [] } },
  { code: 'cpfl_paulista', name: 'CPFL Paulista', notes: { week: [{ criterion: 'roc_auc', value: 0.697, limit: 0.7 }], month: [] } },
  {
    code: 'edp_sp',
    name: 'EDP SP',
    notes: { week: [{ criterion: 'ece', value: 0.042, limit: 0.03 }], month: [{ criterion: 'ece', value: 0.052, limit: 0.05 }] },
  },
  { code: 'nova', name: 'Distribuidora Nova', notes: { week: [{ criterion: 'brier', value: 0.2, limit: 0.1 }], month: [] } },
];

describe('período da ficha', () => {
  it('sem mês de fora, o rótulo da API; com mês de fora, "sem" e o mês', () => {
    expect(periodLabel({ label: 'outubro de 2025 a setembro de 2026', excludedLabel: null })).toBe('outubro de 2025 a setembro de 2026');
    expect(periodLabel({ label: 'janeiro a outubro de 2026', excludedLabel: 'setembro de 2026' })).toBe(
      'janeiro a outubro de 2026, sem setembro de 2026',
    );
  });
});

describe('linha da distribuidora', () => {
  it('singular, plural com "e", e nada sem distribuidora', () => {
    expect(distributorLine([{ code: 'enel_ce', name: 'Enel CE' }])).toBe('Distribuidora: Enel CE');
    expect(
      distributorLine([
        { code: 'elektro', name: 'Neoenergia Elektro' },
        { code: 'edp_sp', name: 'EDP SP' },
      ]),
    ).toBe('Distribuidoras: Neoenergia Elektro e EDP SP');
    expect(distributorLine([])).toBeNull();
  });
});

describe('notas da chance', () => {
  it('ECE do mês na EDP SP, com valor, limite e a cautela uma vez', () => {
    expect(chanceNotes('mes', DISTRIBUTORS, ['edp_sp'])).toEqual([
      'No teste final, nos circuitos da EDP SP, a chance do mês se afastou do que aconteceu mais do que o limite que usamos (0,052, para um limite de 0,05).',
      'Leia este número com mais cautela.',
    ]);
  });

  it('ROC-AUC da semana na CPFL Paulista', () => {
    expect(chanceNotes('semana', DISTRIBUTORS, ['cpfl_paulista'])[0]).toBe(
      'No teste final, nos circuitos da CPFL Paulista, a chance da semana separou os circuitos com e sem interrupção relevante menos do que o limite que usamos (0,697, para um limite de 0,7).',
    );
  });

  it('duas distribuidoras com nota: uma frase de cada, a cautela no fim', () => {
    const notes = chanceNotes('semana', DISTRIBUTORS, ['cpfl_paulista', 'edp_sp']);
    expect(notes).toHaveLength(3);
    expect(notes.at(-1)).toBe('Leia este número com mais cautela.');
  });

  it('sem nota no horizonte, ou distribuidora sem nota: nada', () => {
    expect(chanceNotes('mes', DISTRIBUTORS, ['cpfl_paulista'])).toEqual([]);
    expect(chanceNotes('semana', DISTRIBUTORS, ['enel_sp'])).toEqual([]);
    expect(chanceNotes('semana', DISTRIBUTORS, [])).toEqual([]);
  });

  it('critério desconhecido ganha a frase genérica', () => {
    expect(chanceNotes('semana', DISTRIBUTORS, ['nova'])[0]).toBe(
      'No teste final, nos circuitos da Distribuidora Nova, a chance da semana ficou fora de um dos limites de qualidade que usamos (0,2, para um limite de 0,1).',
    );
  });
});

describe('motivo da cidade sem ficha', () => {
  it('três motivos em linguagem simples', () => {
    expect(reasonText('served_by_neighbors', 'Aratuba', 'do Ceará', '2026-09-30')).toBe(
      'A energia de Aratuba chega por circuitos que atendem principalmente cidades vizinhas. ' +
        'Os números desses circuitos entram nas fichas dessas cidades e na ficha do Ceará.',
    );
    expect(reasonText('incomplete_data', 'Campinas', 'do estado de São Paulo', '2026-10-31')).toBe(
      'Parte das interrupções registradas em Campinas não pôde ser ligada a um circuito da base que a distribuidora entrega à ANEEL. ' +
        'Com essa falta, a ficha mostraria menos horas sem energia do que a cidade teve; por isso ela não aparece.',
    );
    expect(reasonText('no_records', 'Holambra', 'do estado de São Paulo', '2026-10-31')).toBe(
      'O arquivo de interrupções que a ANEEL publica para 2026 não tem nenhum registro de Holambra.',
    );
  });

  it('rótulos curtos para a tabela e o mapa', () => {
    expect(REASON_LABELS).toEqual({
      served_by_neighbors: 'atendida por circuitos de cidades vizinhas',
      incomplete_data: 'dados incompletos',
      no_records: 'sem registros no ano',
    });
  });
});
