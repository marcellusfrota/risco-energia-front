import { chanceParts, formatChance } from '../../domain/format/numbers.ts';
import { capitalize } from '../../domain/format/text.ts';
import { type ChanceKind, chanceSentence, chanceTexts, cityWideChance } from '../../domain/rules/chance.ts';
import { chanceNotes } from '../../domain/rules/chanceNotes.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { ChanceMeter } from '../charts/ChanceMeter.tsx';
import { RichText } from '../components/RichText.tsx';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Note, Paragraph } from '../components/text.tsx';
import { isSoleCity, type SequenceData } from './sequenceData.ts';

/**
 * Chance na próxima semana ou no mês; no município, com as notas da distribuidora e, se o estado tiver
 * outras cidades, a marca dele.
 */
export function ChanceScreen({ kind, data }: { kind: ChanceKind; data: SequenceData }) {
  const { place, state, meta } = data;
  const isState = place.kind === 'state';
  const week = kind === 'semana';
  const phrases = statePhrases(meta.state);
  const texts = chanceTexts(kind, meta.forecast, place.name, isState, phrases.of);
  const value = week ? place.chances.week : place.chances.month;
  const stateValue = isState || isSoleCity(data) ? null : week ? state.chances.week : state.chances.month;
  // Notas do teste final (D-053): só no município, pelas distribuidoras que atendem a cidade.
  const notes =
    place.kind === 'state' ? [] : chanceNotes(kind, meta.distributors, place.distributors.map((d) => d.code));
  const cityWide = isState ? null : cityWideChance(place.circuitCount);
  const shown = chanceParts(value);
  return (
    <Screen id={kind} label={texts.label} icon={week ? 'semana' : 'mes'} title={texts.title}>
      <BigNumber qualifier={shown.qualifier} value={shown.value} />
      <Paragraph>
        <RichText segments={chanceSentence(isState ? phrases.of : `de ${place.name}`)} />
      </Paragraph>
      <ChanceMeter value={value} stateValue={stateValue} />
      {stateValue !== null && (
        <p className="flex items-center justify-center gap-[0.6rem] text-rot">
          <span aria-hidden="true" className="h-[1.3rem] w-[3px] rounded-[2px] bg-ink" />
          {`${capitalize(phrases.in)}:`} <strong>{formatChance(stateValue)}</strong>
        </p>
      )}
      {cityWide !== null && <Note>{cityWide}</Note>}
      <Note>{texts.note}</Note>
      {notes.length > 0 && <Note>{notes.join(' ')}</Note>}
    </Screen>
  );
}
