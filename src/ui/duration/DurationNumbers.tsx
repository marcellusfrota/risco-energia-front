import type { OutageDuration } from '../../domain/models/duration.ts';
import { durationBands } from '../../domain/rules/duration/bands.ts';
import { coverSentence, mainPhrase, worstDayNote } from '../../domain/rules/duration/phrases.ts';
import { DURATION_BANDS } from '../../domain/rules/duration/texts.ts';
import { ShareBars } from '../charts/ShareBars.tsx';
import { RichText } from '../components/RichText.tsx';
import { Note, Paragraph } from '../components/text.tsx';

/** O resultado de uma cidade: a frase, as quatro faixas e o tempo que cobre 9 de cada 10 quedas. */
export function DurationNumbers({ duration }: { duration: OutageDuration }) {
  const warning = worstDayNote(duration);
  return (
    <>
      <p className="max-w-[38rem] font-title text-[1.5rem] leading-[1.3] text-pretty">
        <RichText segments={mainPhrase(duration)} />
      </p>
      <ShareBars caption={DURATION_BANDS} items={durationBands(duration)} />
      <Paragraph>
        <RichText segments={coverSentence(duration)} />
      </Paragraph>
      {warning !== null && <Note>{warning}</Note>}
    </>
  );
}
