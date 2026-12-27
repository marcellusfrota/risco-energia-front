import { RetryButton } from '../components/RetryButton.tsx';
import { OutageLinks } from '../outage/OutageLinks.tsx';

/** API fora do ar: mensagem sóbria, um botão para tentar de novo (desenho v2 §6.5) e o caminho que não depende dela. */
export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="grid min-h-svh items-center bg-paper px-page py-12">
      <div className="mx-auto grid w-full max-w-[46rem] justify-items-start gap-6">
        <p className="font-title text-tit font-semibold text-balance" role="alert">
          Não conseguimos carregar os dados agora. Tente de novo em alguns minutos.
        </p>
        <RetryButton onRetry={onRetry} />
        <OutageLinks codes={[]} />
      </div>
    </section>
  );
}
