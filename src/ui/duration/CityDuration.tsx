import type { Meta } from '../../domain/models/meta.ts';
import type { Municipality } from '../../domain/models/municipality.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { missingReason } from '../../domain/rules/duration/texts.ts';
import { basisText } from '../../domain/rules/restoration/texts.ts';
import { soleCityNote } from '../../domain/rules/soleCity.ts';
import { Note, Paragraph } from '../components/text.tsx';
import { type AnswerFocus, DurationAnswer } from './DurationAnswer.tsx';
import { DurationNumbers } from './DurationNumbers.tsx';

interface Props extends AnswerFocus {
  readonly meta: Meta;
  readonly city: Municipality;
  readonly state: StateOverview;
  /** A única cidade do estado: o número dela é o do estado. */
  readonly sole: boolean;
}

/** Resposta de uma cidade com ficha. Sem número, ela diz por quê. */
export function CityDuration({ meta, city, state, sole, ...focus }: Props) {
  const { duration, restoration } = city;
  const basis = basisText({ city: city.name, records: duration?.records ?? 0, alone: sole, state: meta.state, sheet: meta.sheet });
  const note = sole ? soleCityNote(meta.state.code) : null;
  return (
    <DurationAnswer
      meta={meta}
      city={city.name}
      distributors={city.distributors.map((d) => d.code)}
      restoration={restoration && { curve: restoration, basis }}
      stateDuration={sole ? null : state.duration}
      hasNumbers={duration !== null || state.duration !== null}
      sheet={{ href: placeHash(city.code), text: `Ver a ficha de ${city.name}` }}
      {...focus}
    >
      {duration === null ? (
        <Paragraph>{missingReason(city.name, state.duration !== null)}</Paragraph>
      ) : (
        <DurationNumbers duration={duration} />
      )}
      {note !== null && <Note>{note}</Note>}
    </DurationAnswer>
  );
}
