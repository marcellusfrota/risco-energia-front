import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.tsx';
import { AppProviders } from './app/providers.tsx';
import { ApiLuzometroGateway } from './infrastructure/api/apiLuzometroGateway.ts';
import { ConfigError, readConfig } from './infrastructure/config.ts';
import { createHttpClient } from './infrastructure/http/httpClient.ts';
import { ConfigProblem } from './ui/pages/ConfigProblem.tsx';
import './ui/theme/index.css';

/** Raiz de composição: a configuração escolhe o endereço da API e a porta real entra aqui. */
function compose(): ReactNode {
  try {
    const { apiUrl } = readConfig(import.meta.env);
    const gateway = new ApiLuzometroGateway(createHttpClient({ baseUrl: apiUrl }), apiUrl);
    return (
      <AppProviders gateway={gateway}>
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
