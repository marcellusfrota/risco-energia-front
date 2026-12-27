import { createContext, type ReactNode, use } from 'react';
import type { AppInstaller } from './ports/appInstaller.ts';

/** Sem navegador que ofereça instalação: o convite nunca aparece. */
const NO_INSTALLER: AppInstaller = {
  subscribe: () => () => undefined,
  canInstall: () => false,
  install: () => Promise.resolve(),
};

const InstallerContext = createContext<AppInstaller>(NO_INSTALLER);

/** Injeção da porta de instalação; sem ela, vale `NO_INSTALLER`. */
export function InstallerProvider({ installer = NO_INSTALLER, children }: { installer?: AppInstaller | undefined; children: ReactNode }) {
  return <InstallerContext value={installer}>{children}</InstallerContext>;
}

export function useInstaller(): AppInstaller {
  return use(InstallerContext);
}
