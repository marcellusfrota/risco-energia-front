import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import type { SolarReport } from '../../domain/rules/solar/report.ts';
import type { Mode } from '../../domain/rules/solar/settings.ts';
import { MODES } from '../../domain/rules/solar/texts.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { CHOICE_INPUT, SUBHEADING } from './styles.ts';

interface Props {
  readonly report: SolarReport;
  readonly mode: Mode;
  readonly dispatch: (action: DraftAction) => void;
}

/** O sistema que a casa pede, com a rede da rua ou sem ela. */
export function SystemBlock({ report: { facts, billNote, outage }, mode, dispatch }: Props) {
  return (
    <div className="grid gap-4 border-t border-line pt-5">
      <h3 className={SUBHEADING}>Com energia solar</h3>
      <fieldset className="grid gap-2">
        <legend className="sr-only">Tipo de sistema</legend>
        {MODES.map(({ id, name, detail }) => (
          <label
            key={id}
            className="flex cursor-pointer items-start gap-3 rounded-[0.9rem] border-2 border-line px-4 py-3 text-rot has-checked:border-data has-checked:bg-paper"
          >
            <input
              type="radio"
              name="sistema"
              value={id}
              checked={mode === id}
              onChange={() => { dispatch({ type: 'settings', change: { mode: id } }); }}
              className={`${CHOICE_INPUT} mt-0.5`}
            />
            <span className="grid">
              <span className="font-bold">{name}</span>{' '}
              <span className="text-note text-ink-2">{detail}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <ul className="grid gap-4">
        {facts.map(({ id, value, detail }) => (
          <li key={id} className="grid border-l-4 border-data pl-4">
            <span className="font-title text-[1.5rem] leading-tight font-bold">{value}</span>
            <span className="text-note text-ink-2">{detail}</span>
          </li>
        ))}
      </ul>
      {billNote !== null && <Note>{billNote}</Note>}
      {outage !== null && <Paragraph>{outage}</Paragraph>}
    </div>
  );
}
