import { useSyncExternalStore } from 'react';
import { useInstaller } from '../../application/InstallerContext.tsx';
import { INSTALL_INVITE } from '../../domain/rules/outage/texts.ts';
import { OUTLINE_BUTTON } from '../components/buttonStyles.ts';

/** Convite discreto para instalar o site, só quando o navegador oferece (D-071). */
export function InstallInvite() {
  const installer = useInstaller();
  const available = useSyncExternalStore(installer.subscribe, installer.canInstall);
  if (!available) return null;
  return (
    <div className="grid justify-items-start gap-3">
      <p className="max-w-[38rem] text-note">{INSTALL_INVITE.text}</p>
      <button type="button" onClick={() => { void installer.install(); }} className={`${OUTLINE_BUTTON} cursor-pointer`}>
        {INSTALL_INVITE.button}
      </button>
    </div>
  );
}
