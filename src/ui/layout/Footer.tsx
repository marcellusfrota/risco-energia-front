import { useShowcase } from '../../application/queries/queries.ts';

/** Rodapé com o pedido de anúncio (D-037); sem formulário, sem rodapé. */
export function Footer() {
  const formUrl = useShowcase().data?.advertiserFormUrl;
  if (!formUrl) return null;
  return (
    <footer className="border-t border-line bg-paper px-page pt-8 pb-10 text-center text-note text-ink-2">
      <p>
        Quer anunciar no Luzômetro?{' '}
        <a href={formUrl} target="_blank" rel="noopener">
          Preencha o formulário
          <span className="sr-only"> (abre o Google Forms em nova aba)</span>
        </a>
      </p>
    </footer>
  );
}
