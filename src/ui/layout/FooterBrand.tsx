import { Icon } from '../components/Icon.tsx';
import { FOOTER_PROFILES } from './footerLinks.ts';
import { ON_INK } from './onInk.ts';

/**
 * A marca, a frase e os perfis do projeto. No celular os botões dividem a largura da tela; no computador ficam um
 * embaixo do outro.
 */
export function FooterBrand() {
  return (
    <div className="grid content-start gap-4 sm:justify-items-start">
      <a
        href="#inicio"
        className={`inline-flex items-center gap-[0.35rem] justify-self-start font-title text-[min(1.75rem,10vw)] leading-[1.2] font-bold tracking-[-0.01em] no-underline ${ON_INK}`}
      >
        <Icon name="lampada" className="size-[1.15em] [&_.fill-sun]:opacity-100" />
        <span>Luzômetro</span>
      </a>
      <p className="text-paper-dim">A energia da sua cidade, mês a mês</p>
      <ul className="flex flex-wrap gap-3 wide:grid">
        {FOOTER_PROFILES.map(({ href, icon, text, detail }) => (
          <li key={href} className="flex-1 sm:flex-none">
            <a
              href={href}
              target="_blank"
              rel="noopener"
              className={`flex min-h-11 items-center justify-center gap-2 wide:justify-start rounded-full border border-line-ink px-[min(1rem,5vw)] font-bold no-underline hover:border-paper ${ON_INK}`}
            >
              <Icon name={icon} />
              <span>
                {text}
                <span className="sr-only">{` ${detail} (abre em nova aba)`}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
