import type { Meta } from '../../domain/models/meta.ts';
import { aboutQuestions } from '../../domain/rules/about.ts';
import { AccordionItem } from '../components/AccordionItem.tsx';
import { Screen } from '../components/Screen.tsx';
import { SourceLinks } from '../components/SourceLinks.tsx';

interface Props {
  readonly meta: Meta;
  readonly hasProducts: boolean;
  readonly privacy: string;
  /** Distribuidoras do lugar: as da cidade, ou todas as do estado. */
  readonly distributorNames: readonly string[];
}

/** Perguntas e respostas, em acordeão (uma abaixo da outra), e as fontes dos dados. */
export function AboutScreen({ meta, hasProducts, privacy, distributorNames }: Props) {
  const climate = meta.season
    ? '; FUNCEME, chuva dos postos e temperatura das estações; CPC/NOAA, índice RONI do El Niño'
    : '';
  return (
    <Screen id="sobre" label="Sobre estes números" icon="sobre" title="Perguntas e respostas">
      <div className="border-t border-line">
        {aboutQuestions(meta, hasProducts, privacy, distributorNames).map((q) => (
          <AccordionItem key={q.question} question={q.question}>
            <p>{q.answer}</p>
            {q.sources && <SourceLinks sources={q.sources} />}
          </AccordionItem>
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
