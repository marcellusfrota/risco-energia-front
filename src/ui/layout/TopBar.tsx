import { Icon } from '../components/Icon.tsx';

interface Props {
  readonly placeName: string;
  /** Parte da sequência já vista, de 0 a 1 (linha fina do celular); sem ela, a linha não aparece. */
  readonly progress?: number;
}

/** Barra fixa das páginas: marca, nome do lugar, trocar de cidade e, nas sequências, o progresso. */
export function TopBar({ placeName, progress }: Props) {
  return (
    <header className="fixed inset-x-0 top-0 z-10 flex h-(--bar-height) items-center gap-4 border-b border-line bg-paper-glass px-page backdrop-blur-[6px]">
      {/* "#inicio" e não "#" (v1): mesmo destino, a tela inicial, com um endereço válido. */}
      <a
        href="#inicio"
        className="inline-flex items-center gap-[0.35rem] font-title text-[1.3rem] font-bold tracking-[-0.01em] text-ink no-underline hover:text-ink max-sm:hidden"
      >
        <Icon name="lampada" className="size-[1.15em]" />
        <span>Luzômetro</span>
      </a>
      <p className="min-w-0 flex-1 truncate text-center text-rot font-bold max-sm:text-start">{placeName}</p>
      <a
        href="#busca"
        className="inline-flex min-h-11 items-center gap-[0.4rem] rounded-full bg-data px-4 text-base font-bold whitespace-nowrap text-white no-underline hover:bg-data-dark hover:text-white"
      >
        <Icon name="trocar" className="size-5" />
        <span>Trocar cidade</span>
      </a>
      {progress !== undefined && (
        <div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-[3px] wide:hidden">
          <span
            className="block h-full bg-data transition-[inline-size] duration-300 ease-out motion-reduce:transition-none"
            style={{ inlineSize: `${progress * 100}%` }}
          />
        </div>
      )}
    </header>
  );
}
