import { distributorQuestions } from '../../../domain/rules/distributor/about.ts';
import { AccordionItem } from '../../components/AccordionItem.tsx';
import { Screen } from '../../components/Screen.tsx';

/** Perguntas e respostas da distribuidora, em acordeão, e as fontes dos dados. */
export function DistributorAboutScreen({ name }: { name: string }) {
  return (
    <Screen id="sobre" label="Sobre estes números" icon="sobre" title="Perguntas e respostas">
      <div className="border-t border-line">
        {distributorQuestions(name).map((q) => (
          <AccordionItem key={q.question} question={q.question}>
            <p>{q.answer}</p>
          </AccordionItem>
        ))}
      </div>
      <p className="max-w-[60rem] text-note text-ink-2">
        Fontes: ANEEL, <cite>Interrupções de Energia Elétrica nas Redes de Distribuição</cite> (licença ODbL); ANEEL,{' '}
        <cite>Base de Dados Geográfica da Distribuidora</cite> (BDGD de 31/12/2025); IBGE, nomes dos municípios.
        Protótipo de pesquisa.
      </p>
    </Screen>
  );
}
