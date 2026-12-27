import { useShowcase } from '../../application/queries/queries.ts';
import { PRIVACY_HASH } from '../../domain/rules/addresses.ts';
import { POLICY_TITLE } from '../../domain/rules/privacy/policy.ts';

const STUDIO_URL = 'https://alphapixelstudio.com.br';

/** Rodapé: o pedido de anúncio, quando há formulário (D-037), a política de privacidade e o crédito de quem desenvolveu. */
export function Footer() {
  const formUrl = useShowcase().data?.advertiserFormUrl;
  return (
    <footer className="grid gap-2 border-t border-line bg-paper px-page pt-8 pb-10 text-center text-note text-ink-2">
      {formUrl && (
        <p>
          Quer anunciar no Luzômetro?{' '}
          <a href={formUrl} target="_blank" rel="noopener">
            Preencha o formulário
            <span className="sr-only"> (abre o Google Forms em nova aba)</span>
          </a>
        </p>
      )}
      <p>
        <a href={PRIVACY_HASH}>{POLICY_TITLE}</a>
      </p>
      <p>
        Desenvolvido por{' '}
        <a href={STUDIO_URL} target="_blank" rel="noopener">
          Alpha Pixel Studio
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      </p>
    </footer>
  );
}
