import { useState } from 'react';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { knownCity } from '../../domain/rules/restoration/cities.ts';
import type { Since, SinceInput } from '../../domain/rules/restoration/since.ts';
import { CHANGE, cityOff } from '../../domain/rules/restoration/texts.ts';
import { useOutageCities } from '../outage/OutageEntry.tsx';
import { ChanceAnswer } from './ChanceAnswer.tsx';
import { ChanceBox } from './ChanceBox.tsx';
import { ChanceForm } from './ChanceForm.tsx';
import type { ChanceBase } from './useChanceBase.ts';
import { useCityChance } from './useCityChance.ts';
import { useNow } from './useNow.ts';

interface Props {
  readonly base: ChanceBase;
  readonly distributor: string;
  /** O formulário chegou porque a pessoa pediu de novo: o foco vai para ele. */
  readonly moveFocus: boolean;
}

/** Onde e desde quando a luz faltou e, com isso, a chance de ela voltar. O horário não sai da página nem fica guardado. */
export function ChancePanel({ base, distributor, moveFocus }: Props) {
  const now = useNow();
  const { cities: remembered, rememberCity } = useOutageCities();
  const [city, setCity] = useState(() => base.onlyCity ?? knownCity(base.cities, remembered));
  const [input, setInput] = useState<SinceInput>({ time: '', day: null });
  /** O que a pessoa pediu; nulo enquanto ela preenche. */
  const [since, setSince] = useState<Since | null>(null);
  const [changing, setChanging] = useState(moveFocus);
  const chance = useCityChance(base, city);

  const ask = (asked: SearchCity, from: Since) => {
    if (base.onlyCity === null) rememberCity(asked.code);
    if (chance?.status === 'error') chance.retry();
    setCity(asked);
    setSince(from);
  };
  const change = () => {
    setChanging(true);
    setSince(null);
  };

  return (
    <ChanceBox>
      {since !== null && chance?.status === 'ready' ? (
        <ChanceAnswer
          chance={chance.data}
          since={since}
          now={now}
          distributor={distributor}
          changeText={base.onlyCity === null ? CHANGE.cityAndTime : CHANGE.time}
          onChange={change}
        />
      ) : (
        <ChanceForm
          base={base}
          distributor={distributor}
          city={city}
          onCity={setCity}
          input={input}
          onInput={setInput}
          now={now}
          moveFocus={changing}
          loading={since !== null && chance?.status === 'loading'}
          failure={since !== null && city !== null && chance?.status === 'error' ? cityOff(city.name) : null}
          onEdit={() => { setSince(null); }}
          onAnswer={ask}
        />
      )}
    </ChanceBox>
  );
}
