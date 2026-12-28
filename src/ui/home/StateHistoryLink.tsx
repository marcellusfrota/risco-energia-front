import type { StateSummary } from '../../domain/models/states.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';

interface Props {
  readonly state: StateSummary;
  /** Código da única cidade do estado; nulo nos estados com mais cidades. */
  readonly soleCity: string | null;
  /** `id` da frase que explica a cidade única, lida junto com o link. */
  readonly noteId: string;
}

/**
 * Botão para a página do estado escolhido. O texto visível é o mesmo para qualquer estado; o nome do
 * estado vai só para o leitor de tela, para o link não ficar ambíguo. No Distrito Federal, que os dados
 * tratam como uma cidade só, o botão leva a ela e diz a sigla.
 */
export function StateHistoryLink({ state, soleCity, noteId }: Props) {
  return (
    <a
      href={placeHash(soleCity ?? state.code)}
      aria-describedby={soleCity === null ? undefined : noteId}
      className={OUTLINE_BUTTON}
    >
      {soleCity === null ? (
        <>
          Ver histórico do estado<span className="sr-only">: {state.name}</span>
        </>
      ) : (
        `Ver histórico do ${state.abbreviation}`
      )}
      <span aria-hidden="true">→</span>
    </a>
  );
}
