import type { StateSummary } from '../../domain/models/states.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { PageLink } from '../components/PageLink.tsx';

interface Props {
  readonly state: StateSummary;
  /** Código da única cidade do estado; nulo nos estados com mais cidades. */
  readonly soleCity: string | null;
  /** `id` da frase que explica a cidade única, lida junto com o link. */
  readonly noteId: string;
}

/**
 * Botão para a página do estado escolhido, com o nome dele: "Ver histórico do Ceará", "Ver histórico de São Paulo". No
 * Distrito Federal, que os dados tratam como uma cidade só, o botão leva a ela.
 */
export function StateHistoryLink({ state, soleCity, noteId }: Props) {
  return (
    <PageLink href={placeHash(soleCity ?? state.code)} {...(soleCity !== null && { describedBy: noteId })}>
      {`Ver histórico ${statePhrases(state).nameOf}`}
    </PageLink>
  );
}
