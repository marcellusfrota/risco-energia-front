import { COMPANIES } from '../../domain/rules/audience/audiences.ts';
import { searchLabel } from '../../domain/rules/citySearch.ts';
import { choiceOf } from '../../domain/rules/compare/choice.ts';
import { COMPARE_LEAD, COMPARE_NAME, compareOf } from '../../domain/rules/compare/texts.ts';
import { CompareTool } from '../compare/CompareTool.tsx';
import { Paragraph } from '../components/text.tsx';
import { OutageSection } from '../outage/OutageSection.tsx';
import { useSearchCities } from './useSearchCities.ts';

interface Props {
  /** As cidades do endereço (`#comparar=`); nulas na escolha. */
  readonly first: string | null;
  readonly second: string | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Comparar cidades (`#comparar-cidades`). Sem publicidade. Com as duas cidades, quem recebe o foco é o resultado. */
export function ComparePage({ first, second, moveFocus, navigationId }: Props) {
  const search = useSearchCities();
  const pair = search.status === 'ready' ? choiceOf(search.data.cities, first, second).pair : null;
  return (
    <OutageSection
      title={COMPARE_NAME}
      documentTitle={pair ? compareOf(searchLabel(pair.first), searchLabel(pair.second)) : COMPARE_NAME}
      eyebrow={COMPANIES.name}
      icon="loja"
      current={COMPANIES.kind}
      moveFocus={moveFocus && (first === null || second === null)}
      navigationId={navigationId}
    >
      <Paragraph>{COMPARE_LEAD}</Paragraph>
      <CompareTool search={search} first={first} second={second} moveFocus={moveFocus} navigationId={navigationId} />
    </OutageSection>
  );
}
