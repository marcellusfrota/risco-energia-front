import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.tsx';
import { AppProviders } from './app/providers.tsx';
import { ApiLuzometroGateway } from './infrastructure/api/apiLuzometroGateway.ts';
import { createBrowserInstaller } from './infrastructure/browser/browserInstaller.ts';
import { createLocalLastDistributor } from './infrastructure/browser/localLastDistributor.ts';
import { createLocalSolarDraft } from './infrastructure/browser/localSolarDraft.ts';
import { registerOfflineCopy } from './infrastructure/browser/registerOfflineCopy.ts';
import { watchConnection } from './infrastructure/browser/watchConnection.ts';
import { ConfigError, readConfig } from './infrastructure/config.ts';
import { createHttpClient } from './infrastructure/http/httpClient.ts';
import { ConfigProblem } from './ui/pages/ConfigProblem.tsx';
import './ui/theme/index.css';

// Cedo: o navegador pode oferecer a instalação antes de a tela inicial aparecer.
const installer = createBrowserInstaller(window);
const solarDraft = createLocalSolarDraft(() => window.localStorage);
const lastDistributor = createLocalLastDistributor(() => window.localStorage);
watchConnection(window);

/** Raiz de composição: a configuração escolhe o endereço da API e a porta real entra aqui. */
function compose(): ReactNode {
  try {
    const { apiUrl } = readConfig(import.meta.env);
    const gateway = new ApiLuzometroGateway(createHttpClient({ baseUrl: apiUrl }), apiUrl);
    return (
      <AppProviders gateway={gateway} installer={installer} solarDraft={solarDraft} lastDistributor={lastDistributor}>
        <App />
      </AppProviders>
    );
  } catch (error) {
    if (error instanceof ConfigError) return <ConfigProblem message={error.message} />;
    throw error;
  }
}

const root = document.getElementById('root');
if (!root) throw new Error('Elemento #root ausente no index.html.');

createRoot(root).render(<StrictMode>{compose()}</StrictMode>);

// O sw.js só existe no build publicado.
if (import.meta.env.PROD) registerOfflineCopy(window);
