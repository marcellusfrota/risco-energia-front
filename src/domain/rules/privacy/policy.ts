/**
 * Política de privacidade (`#privacidade`), conferida em 2026-12-30 no código e na configuração dos
 * serviços: a API registra data, hora, endereço pedido e resultado, sem IP, por 14 dias; as
 * distribuições do site e o conector não gravam registro de acesso; a cópia no dispositivo é a de
 * `scripts/offline/worker.js`; a lista da calculadora solar, a de `localSolarDraft.ts`; e a última
 * distribuidora e a última cidade, as de `localOutageMemory.ts`; "Prepare seu negócio" (`ui/business/`)
 * não guarda nem envia o que a pessoa digita. Mudou algum deles? Mude aqui.
 */
export const POLICY_TITLE = 'Política de privacidade';
export const POLICY_SINCE = '2026-12-30';
/** Contato do projeto: recebe pedidos que não cabem numa página pública. */
export const CONTACT_EMAIL = 'contato@luzometro.com.br';

export const POLICY_LEAD =
  'O Luzômetro funciona sem cadastro: não pedimos nome, endereço, CPF nem número da conta de luz. Aqui está o que fica registrado e o que não fica.';

export interface PolicySection {
  readonly title: string;
  readonly text: readonly string[];
}

export const POLICY_SECTIONS: readonly PolicySection[] = [
  {
    title: 'No site',
    text: [
      'O site não usa cookies nem ferramenta que acompanha visitantes.',
      'Para abrir os contatos das distribuidoras e os seus direitos sem internet, ele guarda no seu dispositivo uma cópia das próprias páginas. A cópia não tem dados seus. Para apagar, remova o aplicativo, se instalou, e limpe os dados do site no navegador.',
      'A calculadora de energia solar guarda no seu dispositivo o que você preencheu: a cidade, a distribuidora, os aparelhos, os equipamentos, o preço da energia e o orçamento. Assim você continua depois. A lista, os preços e o orçamento não são enviados. Para apagar, limpe os dados do site no navegador.',
      'Quando você abre os contatos de uma distribuidora em "Estou sem luz", o site guarda no seu dispositivo qual foi, para abrir a mesma na próxima vez. Se você pedir a chance de a luz voltar, ele guarda também a cidade. A hora em que a sua luz caiu não é guardada nem enviada. Para apagar, limpe os dados do site no navegador.',
      'Em "Prepare seu negócio", a conta é feita no seu dispositivo. As vendas, os custos e o horário não são guardados nem enviados.',
      'Quando uma página busca números ou fotos, registramos a data, a hora e o que foi buscado, como a cidade. Não registramos quem buscou. Esse registro serve para achar falhas e é apagado depois de 14 dias.',
    ],
  },
  {
    title: 'No Claude e em outros assistentes',
    text: [
      'O assistente nos envia só o que a consulta precisa: a cidade, o estado ou o assunto da dúvida. Não recebemos a sua conversa.',
      'Não guardamos as perguntas nem quem perguntou. Vemos o total de pedidos, e a cidade consultada pode entrar no mesmo registro de 14 dias, sem dizer quem pediu.',
      'A conversa fica com o assistente que você usa e segue as regras dele.',
    ],
  },
  {
    title: 'Outras empresas',
    text: [
      'Empresas contratadas mantêm o site e o conector no ar. Para entregar as páginas e barrar abusos, elas recebem o endereço de internet (IP) de quem acessa e podem usar servidores fora do Brasil. Para investigar um abuso, podemos ver uma amostra recente desses acessos; não copiamos nem guardamos os endereços.',
      'Se você clicar num produto, vai para a loja, que fica sabendo que a visita veio do Luzômetro e segue as próprias regras.',
      'O formulário de anunciantes é do Google. O que você escrever nele chega a nós e serve só para tratar do anúncio.',
    ],
  },
  {
    title: 'O que não fazemos',
    text: ['Não vendemos dados, não montamos perfil de quem usa e não mostramos publicidade no conector.'],
  },
  {
    title: 'Dúvidas e pedidos',
    text: [
      'Não guardamos nada que identifique quem acessa o site ou usa o conector, então não há dados seus para consultar ou apagar. A exceção é o formulário de anunciantes: quem o preencheu pode pedir para ver, corrigir ou apagar o que enviou.',
      'Para isso, ou para tirar uma dúvida, escreva para o endereço abaixo. Usamos a sua mensagem só para responder.',
    ],
  },
];

export const POLICY_CHANGES = 'Se mudar o que registramos, mudamos esta página junto.';
