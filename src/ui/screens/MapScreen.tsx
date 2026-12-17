import { lazy, Suspense } from 'react';
import { formatNumber } from '../../domain/format/numbers.ts';
import type { Meta } from '../../domain/models/meta.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { mapSummary } from '../../domain/rules/mapSummary.ts';
import { periodLabel } from '../../domain/rules/period.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { mapAspect } from '../charts/maps/geometry.ts';
import { Screen } from '../components/Screen.tsx';
import { Note, Paragraph } from '../components/text.tsx';

/** O mapa vem num pedaço do build e a malha de cada estado em outro: a página do Ceará não baixa a de São Paulo. */
const StateMap = lazy(() => import('../charts/StateMap.tsx'));

const names = (list: readonly string[]) => new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(list);

function Loading({ state }: { state: string }) {
  return (
    <p className={`grid ${mapAspect(state)} max-h-[65svh] w-full place-items-center rounded-card bg-track text-note text-ink-2`}>
      Carregando o mapa…
    </p>
  );
}

interface Props {
  readonly meta: Meta;
  readonly municipalities: readonly MunicipalitySummary[];
  readonly withoutSheet: readonly CityWithoutSheet[];
}

/** Tela "Mapa" do estado (D-044): as cidades pintadas pelas horas sem energia no período da ficha. */
export function MapScreen({ meta, municipalities, withoutSheet }: Props) {
  const summary = mapSummary(municipalities);
  const phrases = statePhrases(meta.state);
  return (
    <Screen
      id="mapa"
      label="Mapa"
      icon="pino"
      title={`Onde a energia mais falta ${phrases.in}`}
      visual={
        <Suspense fallback={<Loading state={meta.state.code} />}>
          <StateMap state={meta.state} months={meta.sheet.months} municipalities={municipalities} withoutSheet={withoutSheet} />
        </Suspense>
      }
      footnote={
        <div className="grid gap-2">
          <Note wide>
            {`As cores comparam as cidades ${phrases.of} entre si, em cinco faixas com o mesmo número de cidades; não são ` +
              'selo de qualidade nem aviso oficial. É uma média por consumidor: dentro da mesma cidade há circuitos ' +
              'melhores e piores.'}
          </Note>
          <Note wide>
            Hachuradas: cidades sem ficha própria; toque numa delas para ver o motivo. Os contornos são simplificados e
            servem só para localizar as cidades; não são a divisa oficial. Fontes: ANEEL (interrupções) e IBGE (Malha
            Municipal 2022).
          </Note>
        </div>
      }
    >
      <Paragraph>
        {`Horas sem energia por consumidor de ${periodLabel(meta.sheet)}, cidade por cidade. Quanto mais escuro, mais horas.`}
      </Paragraph>
      {summary.median !== null && (
        <Paragraph>
          Metade das cidades ficou abaixo de {formatNumber(summary.median)} h. Mais horas: {names(summary.most)}.
          Menos horas: {names(summary.least)}.
        </Paragraph>
      )}
      <Paragraph>
        Vai abrir um negócio? Compare as cidades aqui e, na página de cada uma, veja os meses mais críticos, as causas
        e os circuitos que a atendem.
      </Paragraph>
      <Paragraph>
        Toque numa cidade para abrir a página dela, ou veja todas na{' '}
        <a href={placeHash(meta.state.code, 'circuitos')}>tabela</a>.
      </Paragraph>
    </Screen>
  );
}
