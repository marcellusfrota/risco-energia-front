/** `id` do título do resultado, para onde o botão leva. */
export const RESULT_HEADING = 'titulo-resultado';

function goToResult() {
  const heading = document.getElementById(RESULT_HEADING);
  heading?.scrollIntoView({ block: 'start' });
  heading?.focus({ preventScroll: true });
}

/**
 * O resultado em uma linha, preso ao pé da tela enquanto a lista está à vista: quem mexe num aparelho vê a conta mudar
 * sem descer a página. Fora do leitor de tela, que já ouve o anúncio e chega ao resultado pelo título.
 */
export function SummaryBar({ parts }: { parts: readonly string[] }) {
  if (parts.length === 0) return null;
  return (
    <div className="sticky bottom-0 z-[5] -mx-[min(1.25rem,5vw)] -mb-[min(1.25rem,5vw)] flex flex-wrap items-center gap-x-1.5 rounded-b-card border-t-2 border-data bg-paper-glass px-[min(1.25rem,5vw)] py-1 backdrop-blur-[6px] sm:-mx-8 sm:-mb-8 sm:px-8">
      {/* Cada valor inteiro numa linha: a quebra só acontece entre um e outro. */}
      <p className="contents text-note font-bold">
        {parts.map((part, index) => (
          <span key={part} className="whitespace-nowrap">{index < parts.length - 1 ? `${part} · ` : part}</span>
        ))}
      </p>
      <button type="button" onClick={goToResult} className="ml-auto min-h-11 cursor-pointer text-note font-bold text-data underline underline-offset-4 hover:text-data-dark">
        Ver o resultado
      </button>
    </div>
  );
}
