import { keepUnits } from '../../domain/format/text.ts';
import type { ReportCircuits } from '../../domain/rules/report/circuits.ts';
import type { CityReport } from '../../domain/rules/report/report.ts';
import { REPORT_ADDRESS, REPORT_PARTS, singleCircuit } from '../../domain/rules/report/texts.ts';
import { SheetMasthead } from '../components/SheetMasthead.tsx';
import { CircuitTable } from './CircuitTable.tsx';
import { SheetPart } from './SheetPart.tsx';
import { YearBars } from './YearBars.tsx';

function Figures({ figures }: Pick<CityReport, 'figures'>) {
  return (
    <ul className="flex flex-wrap gap-3">
      {figures.map(({ value, text }) => (
        <li key={text} className="min-w-0 flex-[1_1_9.5rem] rounded-card border-2 border-data p-[min(0.75rem,4vw)] leading-snug">
          <strong className="block font-title text-[1.5rem] leading-[1.2] font-bold text-balance [font-variant-numeric:lining-nums]">{value}</strong>{' '}
          {keepUnits(text)}
        </li>
      ))}
    </ul>
  );
}

function Causes({ causes }: Pick<CityReport, 'causes'>) {
  return (
    <SheetPart title={REPORT_PARTS.causes}>
      {(id) => (
        <ul aria-labelledby={id} className="grid gap-1">
          {causes.map(({ name, share }) => (
            <li key={name} className="flex justify-between gap-x-3">
              <span>{name}</span> <strong>{share}</strong>
            </li>
          ))}
        </ul>
      )}
    </SheetPart>
  );
}

function Circuits({ circuits }: { circuits: ReportCircuits }) {
  switch (circuits.kind) {
    case 'none':
      return null;
    case 'single':
      return <p>{singleCircuit(circuits.code)}</p>;
    case 'list':
      return (
        <SheetPart title={REPORT_PARTS.circuits}>
          {(id) => <CircuitTable rows={circuits.rows} labelledBy={id} />}
        </SheetPart>
      );
  }
}

/** A folha de uma cidade, igual na tela e no papel. */
export function ReportSheet({ report }: { report: CityReport }) {
  const { title, subtitle, figures, note, years, causes, back, circuits, questions, footnote } = report;
  return (
    <div className="@container grid gap-5 text-rot wrap-anywhere">
      <SheetMasthead address={REPORT_ADDRESS} />
      <div className="grid gap-1">
        <h2 className="font-title text-[1.75rem] leading-[1.2] font-semibold text-balance">{title}</h2>
        <p>{subtitle}</p>
        {note !== null && <p className="text-note text-ink-2">{note}</p>}
      </div>
      <Figures figures={figures} />
      {years !== null && (
        <SheetPart title={years.title}>
          {(id) => (
            <>
              <YearBars bars={years.bars} labelledBy={id} />
              {years.note !== null && <p className="text-note text-ink-2">{years.note}</p>}
            </>
          )}
        </SheetPart>
      )}
      {causes.length + back.length > 0 && (
        <div className="grid gap-x-8 gap-y-5 @min-[32rem]:grid-cols-2">
          {causes.length > 0 && <Causes causes={causes} />}
          {back.length > 0 && (
            <SheetPart title={REPORT_PARTS.back}>
              {() => back.map((line) => <p key={line}>{line}</p>)}
            </SheetPart>
          )}
        </div>
      )}
      <Circuits circuits={circuits} />
      <SheetPart title={REPORT_PARTS.questions}>
        {(id) => (
          <ol aria-labelledby={id} className="grid list-decimal gap-1.5 pl-6">
            {questions.map((question) => <li key={question} className="break-inside-avoid">{question}</li>)}
          </ol>
        )}
      </SheetPart>
      <p className="border-t border-line pt-3 text-note text-ink-2">{footnote}</p>
    </div>
  );
}
