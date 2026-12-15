import type { StateChoice } from '../../domain/models/stateChoice.ts';
import { placeHash } from '../../domain/rules/addresses.ts';

/**
 * Botão para a página do estado escolhido. O texto visível é o mesmo para qualquer estado;
 * o nome do estado vai só para o leitor de tela, para o link não ficar ambíguo.
 */
export function StateHistoryLink({ choice }: { readonly choice: StateChoice }) {
  return (
    <a
      href={placeHash(choice.code)}
      className="inline-flex min-h-[3.25rem] items-center gap-[0.6rem] justify-self-start rounded-[0.9rem] border-2 border-data bg-white px-6 font-bold text-data no-underline hover:bg-data hover:text-white"
    >
      Ver histórico do estado<span className="sr-only">: {choice.name}</span>
      <span aria-hidden="true">→</span>
    </a>
  );
}
