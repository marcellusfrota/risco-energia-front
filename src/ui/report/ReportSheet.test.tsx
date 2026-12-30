import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { type CityReport, cityReport } from '../../domain/rules/report/report.ts';
import { ceReportMeta, ceReportState, sobral } from '../../test/fixtures-report.ts';
import { ReportSheet } from './ReportSheet.tsx';

const made = cityReport({ city: sobral, state: ceReportState, meta: ceReportMeta, alone: false, recent: null, today: '2026-12-30' });
if (made === null) throw new Error('sem folha');
const report: CityReport = made;
const show = (change: Partial<CityReport> = {}) => render(<ReportSheet report={{ ...report, ...change }} />);
const items = (heading: string) => within(screen.getByRole('list', { name: heading })).getAllByRole('listitem').map((item) => item.textContent);

describe('a folha', () => {
  it('leva a marca, o endereço e a frase de independência', () => {
    show();
    expect(screen.getByText('Luzômetro')).toBeInTheDocument();
    expect(screen.getByText('luzometro.com.br/relatorio-do-municipio')).toBeInTheDocument();
    expect(screen.getByText(/^O Luzômetro é um projeto independente de pesquisa/)).toBeInTheDocument();
  });

  it('põe as partes na ordem do desenho', () => {
    show();
    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Falta de luz em Sobral (CE)', 'Horas sem luz de janeiro a outubro', 'De onde veio a falta de luz', 'Quando a luz volta',
      'Circuitos com mais horas sem luz', 'Perguntas para levar à distribuidora',
    ]);
  });

  it('as barras são desenho, não fundo: saem no papel sem "imprimir fundo"', () => {
    show();
    const years = screen.getByRole('list', { name: 'Horas sem luz de janeiro a outubro' });
    expect(Array.from(years.querySelectorAll('svg[aria-hidden="true"] rect'), (bar) => bar.getAttribute('width'))).toEqual(['81.4%', '100%']);
    expect(items('Horas sem luz de janeiro a outubro')).toEqual(['20257,0 horas', '20268,6 horas']);
  });

  it('os circuitos são uma tabela, com o código como nome da linha', () => {
    show();
    const table = screen.getByRole('table', { name: 'Circuitos com mais horas sem luz' });
    expect(within(table).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Circuito', 'Horas por consumidor', 'Consumidores']);
    expect(within(table).getByRole('row', { name: /^SBC01L5/ })).toHaveTextContent('SBC01L545,31.218');
  });

  it('o código comprido pode quebrar só depois do traço, e continua inteiro para quem copia', () => {
    show({ circuits: { kind: 'list', rows: [{ code: '142044_COLA2_7', hours: '9,0', customers: '1.500' }] } });
    const code = screen.getByRole('rowheader', { name: '142044_COLA2_7' });
    expect(code.querySelectorAll('wbr')).toHaveLength(2);
    expect(code.textContent).toBe('142044_COLA2_7');
  });

  it('as perguntas são numeradas', () => {
    show();
    expect(items('Perguntas para levar à distribuidora')).toHaveLength(report.questions.length);
    expect(screen.getByRole('list', { name: 'Perguntas para levar à distribuidora' }).tagName).toBe('OL');
  });

  it('o que falta não deixa título vazio', () => {
    show({ years: null, causes: [], back: [], circuits: { kind: 'none' } });
    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Falta de luz em Sobral (CE)', 'Perguntas para levar à distribuidora',
    ]);
  });

  it('com um circuito só, diz o código, sem tabela', () => {
    show({ circuits: { kind: 'single', code: 'SBU01S7' } });
    expect(screen.getByText('Um circuito atende a cidade: SBU01S7.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
