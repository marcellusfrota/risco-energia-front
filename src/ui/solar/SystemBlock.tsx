import { keepUnits } from '../../domain/format/text.ts';
import type { SolarReport } from '../../domain/rules/solar/report.ts';
import type { Mode } from '../../domain/rules/solar/settings.ts';
import { MODES } from '../../domain/rules/solar/texts.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { FactList } from './FactList.tsx';
import { SUBHEADING } from './styles.ts';

/** O sistema que a casa pede, no tipo que a pessoa escolheu. */
export function SystemBlock({ report: { facts, billNote, outage }, mode }: { report: SolarReport; mode: Mode }) {
  const chosen = MODES.find(({ id }) => id === mode);
  return (
    <div className="grid gap-4 border-t border-line pt-5">
      <div className="grid gap-1">
        <h3 className={SUBHEADING}>Com energia solar</h3>
        {chosen !== undefined && <Note>{`${chosen.kind}, ${chosen.name.toLowerCase()}`}</Note>}
      </div>
      <FactList facts={facts} />
      {billNote !== null && <Note>{billNote}</Note>}
      {outage !== null && <Paragraph>{keepUnits(outage)}</Paragraph>}
    </div>
  );
}
