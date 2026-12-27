import { outageHash } from '../../domain/rules/outage/links.ts';

/** Aviso de que são estimativas, e o texto de privacidade. */
export function HomeNotice({ privacy }: { privacy: string }) {
  return (
    <aside aria-label="Sobre estes números" className="grid gap-3 rounded-card bg-bg-position px-5 py-4 text-note">
      <p>
        <strong>Estimativas, não comunicação oficial.</strong> Projeto independente de pesquisa com dados
        públicos da ANEEL, sem relação com as distribuidoras nem com a ANEEL. Se a luz faltou agora,{' '}
        <a href={outageHash()}>veja como avisar a sua distribuidora</a>.
      </p>
      <p>
        <strong>Privacidade:</strong> {privacy}
      </p>
    </aside>
  );
}
