import { guidesByState } from '../../domain/rules/outage/byState.ts';
import { outageHash } from '../../domain/rules/outage/links.ts';
import { BILL_HINT } from '../../domain/rules/outage/texts.ts';
import { DistributorLinks } from '../components/DistributorLinks.tsx';
import { Note } from '../components/text.tsx';

/** Todas as distribuidoras, por estado: funciona sem a API e sem saber a cidade. */
export function GuidesByState() {
  return (
    <div className="grid gap-5">
      <h2 className="font-title text-[1.5rem] leading-[1.2] font-semibold">Escolha a distribuidora</h2>
      <Note>{BILL_HINT}</Note>
      {guidesByState().map((state) => (
        <div key={state.code}>
          <h3 id={`sem-luz-${state.code}`} className="text-note font-bold text-ink-2">
            {state.name}
          </h3>
          <DistributorLinks items={state.guides} hrefOf={outageHash} labelledBy={`sem-luz-${state.code}`} />
        </div>
      ))}
    </div>
  );
}
