import type { Source } from '../about.ts';

/** Endereço do servidor MCP (D-070), para colar no assistente. */
export const MCP_URL = 'https://mcp.luzometro.com.br/mcp';

export const MCP_COPY = {
  button: 'Copiar o endereço',
  done: 'Endereço copiado. Agora é só colar no Claude.',
  failed: 'Não deu para copiar. Selecione o endereço e copie à mão.',
} as const;

export const ASSISTANT_TITLE = 'Use o Luzômetro no Claude';
/** Faixa de novidade da tela inicial, abaixo dos botões. O logotipo do Claude só com autorização da Anthropic: aqui vai só o nome. */
export const ASSISTANT_NEWS = {
  tag: 'Novidade',
  title: 'Pergunte ao Claude sobre a energia da sua cidade',
  detail: 'Tire dúvidas sobre falta de luz, contatos da distribuidora e direitos.',
} as const;
export const ASSISTANT_LEAD =
  'Conecte uma vez e pergunte em português. O Claude responde com os números, os contatos e as regras do Luzômetro, com fonte.';

/** Uma forma de ligar o Luzômetro ao Claude. Passos conferidos na ajuda oficial em 2026-12-27 (claude.com/docs/connectors). */
export interface ConnectWay {
  readonly title: string;
  readonly steps: readonly string[];
}

/** Tela de conectores do Claude, com a busca do diretório. */
export const CONNECTORS_LINK: Source = {
  label: 'Abrir os conectores do Claude',
  url: 'https://claude.ai/customize/connectors',
};

export const CONNECT_BY_SEARCH: ConnectWay = {
  title: 'Pela busca do Claude',
  steps: [
    'Abra os conectores do Claude.',
    'Procure por Luzômetro e abra o resultado.',
    'Escolha conectar. Não precisa de login nem de senha do Luzômetro.',
  ],
};

export const CONNECT_BY_ADDRESS: ConnectWay = {
  title: 'Pelo endereço',
  steps: [
    'Nos conectores do Claude, escolha adicionar um conector personalizado.',
    'Cole o endereço acima e continue.',
    'Se ele perguntar sobre login, escolha a opção sem login e confirme.',
  ],
};

export const ASSISTANT_OTHERS =
  'O mesmo endereço serve para outros assistentes que aceitam conectores MCP sem login.';

export const ASSISTANT_EXAMPLES: readonly string[] = [
  'Falta muita luz em Sobral?',
  'Compare Fortaleza e Caucaia.',
  'Estou sem luz em Campinas, o que eu faço?',
  'Queimou minha geladeira. Quais são os meus direitos?',
];

export const ASSISTANT_PRIVACY =
  'O Luzômetro não pede login e não guarda as perguntas nem quem perguntou. ' +
  'A sua conversa segue as regras do assistente que você usa. ' +
  'Não envie endereço, CPF nem número da conta de luz: não são necessários.';

export const POLICY_LINK = 'Leia a política de privacidade';

/** Onde avisar um problema: a página pública do código do conector. */
export const ASSISTANT_CONTACT: Source = {
  label: 'Avise um problema no GitHub',
  url: 'https://github.com/marcellusfrota/risco-energia-mcp/issues',
};
