import { INDEPENDENCE } from '../independence.ts';
import { CONTACT_EMAIL } from '../privacy/policy.ts';
import type { TextSection } from '../textSection.ts';
import { INSTAGRAM_URL, PROJECT_CODE_URL, STUDIO_URL } from './links.ts';

export const PROJECT_TITLE = 'Sobre o projeto';

/** "Sobre o projeto" (`#sobre`), com o texto do dono do site: o único lugar que diz quem faz (pedido de 2026-12-29). */
export const PROJECT_SECTIONS: readonly TextSection[] = [
  {
    title: 'Conhecer o risco é o primeiro passo para transformar a realidade.',
    text: [
      'Uma interrupção de energia pode significar muito mais do que algumas horas no escuro. Pode representar alimentos perdidos, empresas paralisadas, prejuízos financeiros e serviços essenciais comprometidos.',
      'Mas e se pudéssemos compreender melhor esses riscos e nos preparar para eles?',
    ],
  },
  {
    title: 'É dessa necessidade que nasce o Luzômetro.',
    text: [
      'Um projeto independente de pesquisa e tecnologia que combina ciência de dados, inteligência artificial e informações públicas para transformar dados complexos do setor elétrico em conhecimento acessível à sociedade.',
      'Mais do que entender o que aconteceu, queremos ajudar pessoas, empresas e gestores públicos a tomar decisões mais conscientes sobre o futuro.',
    ],
  },
  {
    title: 'Informação que gera autonomia',
    text: [
      'Com o Luzômetro, você pode conhecer o histórico de interrupções da sua cidade, compreender suas principais causas, consultar estimativas de risco, conhecer seus direitos como consumidor e avaliar alternativas energéticas, como a energia solar.',
    ],
  },
  {
    title: 'Ciência, transparência e confiança',
    text: [
      'Utilizamos dados públicos de instituições como ANEEL, FUNCEME, NOAA, Inmetro e NASA. Nossa metodologia é aberta, nosso código-fonte é público e nossas estimativas não representam garantias de interrupção ou informações em tempo real.',
      'Atualmente, o projeto contempla Ceará, Distrito Federal, Espírito Santo e São Paulo.',
    ],
  },
  {
    title: 'Um futuro mais preparado',
    text: [
      'Desenvolvido pela Alpha Pixel Studio, o Luzômetro é uma iniciativa independente, gratuita e acessível, que busca democratizar o conhecimento sobre energia elétrica.',
      'Acreditamos que uma sociedade mais informada é uma sociedade mais preparada.',
    ],
    closing: 'Porque entender a energia também é uma forma de transformar o futuro.',
  },
  {
    title: 'Quem faz',
    text: [
      INDEPENDENCE,
      'Quem desenvolve é a Alpha Pixel Studio. O código está publicado: qualquer pessoa pode ler como as contas são feitas.',
    ],
    inlineLinks: [{ href: STUDIO_URL, text: 'Alpha Pixel Studio' }],
    links: [{ href: PROJECT_CODE_URL, text: 'Código do projeto' }],
  },
  {
    title: 'Como ele se mantém',
    text: [
      'O uso é gratuito e não pede cadastro. Para ajudar nos custos, a aba Produtos tem links de afiliado e de anunciantes, sempre marcados como publicidade.',
      'A publicidade não muda nenhum número nem texto do site.',
    ],
  },
  {
    title: 'Fale com a gente',
    text: ['Tem uma dúvida, uma sugestão ou achou um número estranho? Escreva para nós.'],
    links: [
      { href: `mailto:${CONTACT_EMAIL}`, text: CONTACT_EMAIL },
      { href: INSTAGRAM_URL, text: 'Instagram do Luzômetro' },
    ],
  },
];
