import { type ReactNode, useEffect, useRef } from 'react';
import { businessAnswer } from '../../domain/rules/business/answer.ts';
import { BUSINESS_RESULT, cityOff, LOADING_CITY, noCityData, noStateData } from '../../domain/rules/business/texts.ts';
import { soleCity } from '../../domain/rules/soleCity.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { ERROR } from '../components/formStyles.ts';
import { useAnnounce } from '../components/LiveAnnouncer.tsx';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { type PlaceBaseData, usePlaceBase } from '../pages/usePlaceBase.ts';
import { BusinessAnswer } from './BusinessAnswer.tsx';
import type { BusinessQuestion } from './BusinessForm.tsx';

/** Por que não há conta. Recebe o foco, como o resultado receberia. */
function NoAnswer({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return <p ref={ref} tabIndex={-1} className="text-rot font-bold">{children}</p>;
}

function Loading() {
  const announce = useAnnounce();
  useEffect(() => {
    announce(LOADING_CITY);
    return () => { announce(''); };
  }, [announce]);
  return <Note>{LOADING_CITY}</Note>;
}

function Calculated({ question, data }: { question: BusinessQuestion; data: PlaceBaseData }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { headingRef.current?.focus(); }, []);
  const { city, ...asked } = question;
  const { place, state, meta, cities } = data;
  if (state.hourProfile === null) return <NoAnswer>{noStateData(statePhrases(meta.state).in)}</NoAnswer>;
  const answer = businessAnswer({
    ...asked, city: place, stateDuration: state.duration, profile: state.hourProfile, meta, alone: soleCity(cities) !== null,
  });
  if (answer === null) return <NoAnswer>{noCityData(city.name)}</NoAnswer>;
  return <BusinessAnswer answer={answer} headingRef={headingRef} />;
}

function contentOf(load: ReturnType<typeof usePlaceBase>, question: BusinessQuestion): ReactNode {
  switch (load.status) {
    case 'loading':
      return <Loading />;
    case 'error':
      return (
        <div className="grid justify-items-start gap-3">
          <p role="alert" className={ERROR}>{cityOff(question.city.name)}</p>
          <RetryButton onRetry={load.retry} />
        </div>
      );
    case 'withoutSheet':
    case 'unknown':
      return <NoAnswer>{noCityData(question.city.name)}</NoAnswer>;
    case 'ready':
      return <Calculated question={question} data={load.data} />;
  }
}

/** A conta de uma cidade, com os dados dela e o padrão de horário do estado. */
export function BusinessResult({ question }: { question: BusinessQuestion }) {
  const load = usePlaceBase(question.city.code);
  return (
    <section
      aria-label={BUSINESS_RESULT}
      aria-busy={load.status === 'loading' || undefined}
      className="min-w-0 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere"
    >
      {contentOf(load, question)}
    </section>
  );
}
