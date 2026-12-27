import { guidesByState } from '../../domain/rules/outage/byState.ts';
import { BILL_HINT } from '../../domain/rules/outage/texts.ts';
import { Note } from '../components/text.tsx';
import { GuideLinks } from './GuideLinks.tsx';

/** As 8 distribuidoras, por estado: funciona sem a API e sem saber a cidade. */
export function GuidesByState() {
  return (
    <div className="grid gap-5">
      <h2 className="font-title text-[1.5rem] leading-[1.2] font-semibold">Ou escolha a distribuidora</h2>
      <Note>{BILL_HINT}</Note>
      {guidesByState().map((state) => (
        <div key={state.code}>
          <h3 id={`sem-luz-${state.code}`} className="text-note font-bold text-ink-2">
            {state.name}
          </h3>
          <GuideLinks guides={state.guides} labelledBy={`sem-luz-${state.code}`} />
        </div>
      ))}
    </div>
  );
}
