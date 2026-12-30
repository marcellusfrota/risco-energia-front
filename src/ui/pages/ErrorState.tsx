import { useState } from 'react';
import { NO_INTERNET } from '../../domain/rules/offline.ts';
import { LinkRow } from '../components/LinkRow.tsx';
import { RetryButton } from '../components/RetryButton.tsx';
import { Paragraph } from '../components/text.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import { OutageButton } from '../outage/OutageButton.tsx';
import { RightsLink } from '../outage/RightsLink.tsx';

const TITLE = 'font-title text-tit font-semibold text-balance';

/** API fora do ar: mensagem sóbria, um botão para tentar de novo (desenho v2 §6.5) e o caminho que não depende dela. */
function Unavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <>
      <p className={TITLE} role="alert">
        Não conseguimos carregar os dados agora. Tente de novo em alguns minutos.
      </p>
      <LinkRow>
        <RetryButton onRetry={onRetry} />
        <OutageButton />
      </LinkRow>
    </>
  );
}

/** Sem internet não adianta tentar de novo: os dados voltam sozinhos com ela. */
function Offline() {
  return (
    <>
      <p className={TITLE} role="alert">
        {NO_INTERNET.title}
      </p>
      <Paragraph>{NO_INTERNET.text}</Paragraph>
      <div className="grid justify-items-start gap-2">
        <OutageButton />
        <RightsLink />
      </div>
    </>
  );
}

/** A tela que aparece no lugar dos dados que não chegaram. */
export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const online = useOnline();
  // Quando a internet volta, a busca recomeça e troca esta tela pela de carregamento. Até lá o aviso fica:
  // sem isto, "Não conseguimos carregar" piscaria, e o leitor de tela o leria.
  const [offline, setOffline] = useState(!online);
  if (!online && !offline) setOffline(true);
  return (
    <section className="grid min-h-svh items-center bg-paper px-page pt-[calc(var(--bar-height)+2rem)] pb-12">
      <div className="mx-auto grid w-full max-w-[46rem] justify-items-start gap-6">
        {offline ? <Offline /> : <Unavailable onRetry={onRetry} />}
      </div>
    </section>
  );
}
