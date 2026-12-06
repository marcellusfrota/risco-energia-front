export class ConfigError extends Error {
  override readonly name = 'ConfigError';
}

export interface AppConfig {
  /** Endereço base da API, sem barra no fim (pode ter caminho, atrás de um proxy). */
  readonly apiUrl: string;
}

interface Env {
  readonly VITE_API_URL?: string;
}

const EXAMPLE = 'http://127.0.0.1:8000';

/** Lê e valida a configuração do build (Vite). Falha cedo, com mensagem clara. */
export function readConfig(env: Env): AppConfig {
  const raw = env.VITE_API_URL?.trim() ?? '';
  if (!raw) {
    throw new ConfigError(`Defina VITE_API_URL com o endereço da API (por exemplo, ${EXAMPLE}).`);
  }
  const invalid = new ConfigError(
    `VITE_API_URL inválido: "${raw}". Use http(s)://host[:porta][/caminho], sem consulta nem credenciais.`,
  );
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw invalid;
  }
  const httpLike = url.protocol === 'http:' || url.protocol === 'https:';
  const extras = url.search || url.hash || url.username || url.password || raw.includes('#');
  if (!httpLike || extras) throw invalid;
  return { apiUrl: `${url.origin}${url.pathname}`.replace(/\/+$/, '') };
}
