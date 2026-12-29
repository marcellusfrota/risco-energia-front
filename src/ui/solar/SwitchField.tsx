interface Props {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  /** Lugar na grade de quem usa. */
  readonly className?: string;
}

// Caixa de marcar com cara de chave: o teclado, o rótulo e o leitor de tela são os do navegador. No modo de alto contraste
// do sistema, volta a ser a caixa comum.
const SWITCH =
  'relative h-[26px] w-[46px] flex-none cursor-pointer appearance-none rounded-full bg-ink-2 checked:bg-data ' +
  'before:absolute before:top-[3px] before:left-[3px] before:size-[20px] before:rounded-full before:bg-white ' +
  'checked:before:translate-x-[20px] motion-safe:before:transition-transform forced-colors:size-6 forced-colors:appearance-auto';

// As medidas são do cartão em volta (`@container`).
const LABEL =
  'flex min-h-12 cursor-pointer items-center gap-3 text-start text-note leading-tight ' +
  '@min-[14rem]:flex-col @min-[14rem]:gap-1 @min-[14rem]:text-center ' +
  '@min-[39.5rem]:flex-row @min-[39.5rem]:gap-3 @min-[39.5rem]:text-start @min-[39.5rem]:text-rot';

/** Liga e desliga, com efeito na hora. No cartão do celular, a chave fica em cima do nome. */
export function SwitchField({ label, checked, onChange, className = '' }: Props) {
  return (
    <label className={`${LABEL} ${className}`}>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => { onChange(event.target.checked); }} className={SWITCH} />
      {label}
    </label>
  );
}
