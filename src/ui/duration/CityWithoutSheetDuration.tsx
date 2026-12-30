import { useStateOverview } from '../../application/queries/queries.ts';
import type { Meta } from '../../domain/models/meta.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { basisText } from '../../domain/rules/restoration/texts.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { reasonText } from '../../domain/rules/withoutSheet.ts';
import { Paragraph } from '../components/text.tsx';
import { type AnswerFocus, DurationAnswer } from './DurationAnswer.tsx';

interface Props extends AnswerFocus {
  readonly meta: Meta;
  readonly city: CityWithoutSheet;
}

/** Resposta de uma cidade sem ficha: o motivo e, quando ele chega, o número do estado. */
export function CityWithoutSheetDuration({ meta, city, ...focus }: Props) {
  const phrases = statePhrases(meta.state);
  const state = useStateOverview(meta.state).data;
  const stateDuration = state?.duration ?? null;
  const curve = state?.restoration ?? null;
  const basis = basisText({ city: city.name, records: null, alone: false, state: meta.state, sheet: meta.sheet });
  return (
    <DurationAnswer
      meta={meta}
      city={city.name}
      distributors={city.distributors}
      restoration={curve && { curve, basis }}
      stateDuration={stateDuration}
      hasNumbers={stateDuration !== null}
      sheet={{ href: placeHash(meta.state.code), text: `Ver a ficha ${phrases.of}` }}
      {...focus}
    >
      <Paragraph>{`${city.name} não tem um número próprio.`}</Paragraph>
      <Paragraph>{reasonText(city.reason, city.name, phrases.of, meta.forecast.dataUntil)}</Paragraph>
    </DurationAnswer>
  );
}
