import { useState } from 'react';
import { Icon } from './Icon.tsx';
import { useAnnounce } from './LiveAnnouncer.tsx';

interface Props {
  readonly value: string;
  readonly texts: {
    readonly button: string;
    readonly done: string;
    readonly failed: string;
  };
}

type Result = 'done' | 'failed';

/** Um valor para copiar: o botão põe na área de transferência; `select-all` deixa selecionar tudo com um toque. */
export function CopyField({ value, texts }: Props) {
  const [result, setResult] = useState<Result | null>(null);
  const announce = useAnnounce();

  const copy = async () => {
    let next: Result = 'done';
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Sem permissão, ou navegador sem área de transferência: a mensagem ensina a copiar à mão.
      next = 'failed';
    }
    setResult(next);
    announce(texts[next]);
  };

  return (
    <div className="grid gap-2">
      <p className="relative rounded-card bg-white-soft py-4 pr-16 pl-5">
        <code className="text-note font-bold wrap-anywhere select-all">{value}</code>
        <button
          type="button"
          aria-label={texts.button}
          title={texts.button}
          onClick={() => { void copy(); }}
          className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-[0.7rem] text-data hover:bg-data hover:text-white"
        >
          <Icon name={result === 'done' ? 'marcado' : 'copiar'} />
        </button>
      </p>
      {result && <p className="text-note font-bold">{texts[result]}</p>}
    </div>
  );
}
