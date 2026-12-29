import type { StateSummary } from '../../domain/models/states.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';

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
    <a
      href={placeHash(soleCity ?? state.code)}
      aria-describedby={soleCity === null ? undefined : noteId}
      className={OUTLINE_BUTTON}
    >
      {`Ver histórico ${statePhrases(state).nameOf}`}
      <span aria-hidden="true">→</span>
    </a>
  );
}
