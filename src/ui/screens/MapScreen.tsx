import { lazy, Suspense } from 'react';
import { formatNumber } from '../../domain/format/numbers.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import { STATE_CODE } from '../../domain/models/place.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { mapSummary } from '../../domain/rules/mapSummary.ts';
import { Screen } from '../components/Screen.tsx';
import { Note, Paragraph } from '../components/text.tsx';

/** A geometria (cerca de 20 KB comprimidos) vem num pedaço separado: só a página do estado baixa. */
const StateMap = lazy(() => import('../charts/StateMap.tsx'));

const names = (list: readonly string[]) => new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(list);

function Loading() {
  return (
    <p className="grid aspect-[4/5] max-h-[65svh] w-full place-items-center rounded-card bg-track text-note text-ink-2">
      Carregando o mapa…
    </p>
  );
}

/** Tela "Mapa" do estado (D-044): as cidades pintadas pelas horas sem energia nos últimos 12 meses. */
export function MapScreen({ municipalities }: { municipalities: readonly MunicipalitySummary[] }) {
  const summary = mapSummary(municipalities);
  return (
    <Screen
      id="mapa"
      label="Mapa"
      icon="pino"
      title="Onde a energia mais falta no Ceará"
      visual={
        <Suspense fallback={<Loading />}>
          <StateMap municipalities={municipalities} />
        </Suspense>
      }
      footnote={
        <div className="grid gap-2">
          <Note wide>
            As cores comparam as cidades do Ceará entre si, em cinco faixas com o mesmo número de cidades; não são
            selo de qualidade nem aviso oficial. É uma média por consumidor: dentro da mesma cidade há circuitos
            melhores e piores.
          </Note>
          <Note wide>
            Hachuradas: cidades pequenas atendidas por circuitos de cidades vizinhas, sem ficha própria. Os contornos
            são simplificados e servem só para localizar as cidades; não são a divisa oficial. Fontes: ANEEL
            (interrupções) e IBGE (Malha Municipal 2022).
          </Note>
        </div>
      }
    >
      <Paragraph>
        Horas sem energia por consumidor nos últimos 12 meses, cidade por cidade. Quanto mais escuro, mais horas.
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
        <a href={placeHash(STATE_CODE, 'circuitos')}>tabela</a>.
      </Paragraph>
    </Screen>
  );
}
