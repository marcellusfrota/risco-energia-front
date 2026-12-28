import { Icon } from '../components/Icon.tsx';
import type { IconName } from '../components/iconShapes.tsx';

/** O botão da direita. */
export interface TopBarAction {
  readonly href: string;
  readonly text: string;
  readonly icon: IconName;
  /** Texto ou nome ao lado comprido: no celular o botão fica sem o ícone, para o nome caber. */
  readonly long?: true;
}

interface Props {
  readonly placeName: string;
  /** Parte da sequência já vista, de 0 a 1 (linha fina do celular); sem ela, a linha não aparece. */
  readonly progress?: number;
  /** Sem padrão, para nenhuma página herdar o botão de outra (os prontos estão em `topBarActions.ts`). */
  readonly action: TopBarAction;
}

/** Barra fixa das páginas: marca, nome do lugar, o botão da página e, nas sequências, o progresso. */
export function TopBar({ placeName, progress, action }: Props) {
  return (
    <header className="fixed inset-x-0 top-0 z-10 flex h-(--bar-height) items-center gap-4 max-sm:gap-1.5 border-b border-line bg-paper-glass px-page backdrop-blur-[6px]">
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
        href={action.href}
        className={`inline-flex min-h-11 items-center gap-[0.4rem] rounded-full bg-data px-4 text-base font-bold whitespace-nowrap text-white no-underline hover:bg-data-dark hover:text-white ${action.long ? 'max-sm:px-3' : ''}`}
      >
        <Icon name={action.icon} className={action.long ? 'size-5 max-sm:hidden' : 'size-5'} />
        <span>{action.text}</span>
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
