import type { Meta } from '../../domain/models/meta.ts';
import { aboutQuestions } from '../../domain/rules/about.ts';
import { Screen } from '../components/Screen.tsx';

interface Props {
  readonly meta: Meta;
  readonly hasProducts: boolean;
  readonly privacy: string;
}

/** Perguntas e respostas, e as fontes dos dados. */
export function AboutScreen({ meta, hasProducts, privacy }: Props) {
  const climate = meta.season
    ? '; FUNCEME, chuva dos postos e temperatura das estações; CPC/NOAA, índice RONI do El Niño'
    : '';
  return (
    <Screen id="sobre" label="Sobre estes números" icon="sobre" title="Perguntas e respostas">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap-x-12 gap-y-7">
        {aboutQuestions(meta, hasProducts, privacy).map((q) => (
          <div key={q.question}>
            <h3 className="mb-[0.4rem] font-title text-[1.5rem] leading-[1.2] font-semibold">{q.question}</h3>
            <p className="max-w-[38rem]">{q.answer}</p>
          </div>
        ))}
      </div>
      <p className="max-w-[60rem] text-note text-ink-2">
        Fontes: ANEEL, <cite>Interrupções de Energia Elétrica nas Redes de Distribuição</cite> (licença ODbL); ANEEL,{' '}
        <cite>Base de Dados Geográfica da Distribuidora</cite>
        {` (BDGD de 31/12/2025); IBGE, nomes dos municípios${climate}. Gerado em ${meta.generatedLabel}. Protótipo de pesquisa.`}
      </p>
    </Screen>
  );
}
