import { INSTALL_INVITE, INSTALL_SHARE_STEPS } from '../../domain/rules/offline.ts';
import { Icon } from '../components/Icon.tsx';

/** A faixa de instalar no iPhone e no iPad: o site não abre o menu Compartilhar sozinho, então ela ensina o caminho. */
export function ShareMenuInvite() {
  return (
    <aside
      aria-labelledby="titulo-instalar"
      className="flex flex-wrap items-center gap-4 rounded-[0.9rem] border border-line bg-white px-4 py-3 text-note sm:gap-5 sm:px-6"
    >
      <Icon name="telefone" className="mx-1 size-7 text-data sm:mx-[0.375rem] sm:size-9" />
      <div className="grid flex-1 gap-[0.15rem]">
        <p id="titulo-instalar" className="font-bold">{INSTALL_INVITE.title}</p>
        <p className="text-ink-2">{INSTALL_INVITE.detail}</p>
        <p className="mt-1">
          {INSTALL_SHARE_STEPS.before} <strong className="whitespace-nowrap">{INSTALL_SHARE_STEPS.share}
            <Icon name="compartilhar" className="ml-1 inline size-[1.3em] align-[-0.2em] text-data" /></strong>{' '}
          {INSTALL_SHARE_STEPS.then} <strong>{INSTALL_SHARE_STEPS.add}</strong>.
        </p>
      </div>
    </aside>
  );
}
