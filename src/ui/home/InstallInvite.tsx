import { useSyncExternalStore } from 'react';
import { useInstaller } from '../../application/InstallerContext.tsx';
import { INSTALL_INVITE } from '../../domain/rules/offline.ts';
import { Icon } from '../components/Icon.tsx';

/**
 * Faixa para instalar o site, só quando o navegador oferece (D-071). No formato da faixa do assistente,
 * abaixo dela e mais discreta: borda fina, sem cor de fundo.
 */
export function InstallInvite() {
  const installer = useInstaller();
  const available = useSyncExternalStore(installer.subscribe, installer.canInstall);
  if (!available) return null;
  return (
    <button
      type="button"
      onClick={() => { void installer.install(); }}
      className="group flex cursor-pointer items-center gap-4 rounded-[0.9rem] border border-line bg-white px-4 py-3 text-left hover:border-data sm:gap-5 sm:px-6"
    >
      <Icon name="telefone" className="mx-1 size-7 text-data sm:mx-[0.375rem] sm:size-9" />
      <span className="grid flex-1 gap-[0.15rem]">
        <span className="text-note font-bold">{INSTALL_INVITE.title}</span>{' '}
        <span className="text-note text-ink-2">{INSTALL_INVITE.detail}</span>
      </span>{' '}
      <span className="text-note font-bold text-data underline underline-offset-4 group-hover:text-data-dark">
        {INSTALL_INVITE.action}
      </span>
    </button>
  );
}
