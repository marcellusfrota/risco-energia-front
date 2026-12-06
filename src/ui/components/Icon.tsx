import { ICON_SHAPES, type IconName } from './iconShapes.tsx';

interface Props {
  readonly name: IconName;
  /** Tamanho e cor; o padrão é 1,5em, como na v1. */
  readonly className?: string;
}

/** Ícone decorativo: o texto ao lado sempre diz o mesmo, então fica fora do leitor de tela. */
export function Icon({ name, className = 'size-[1.5em]' }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`flex-none ${className}`}
    >
      {ICON_SHAPES[name]}
    </svg>
  );
}
