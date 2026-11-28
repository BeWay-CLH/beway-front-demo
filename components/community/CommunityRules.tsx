/* Reglas de la comunidad, visibles en la lista y en cada conversación. Texto fijo; no depende de datos. */
const rules = [
  'Comparte lo que aprendes y las dudas concretas. Nada de ofertas de empleo ni publicidad.',
  'No publiques datos personales tuyos ni de otras personas.',
  'Critica las ideas, no a las personas ni a las empresas.',
  'Si algo no cumple estas reglas, denúncialo. En la demo la denuncia es una simulación y no llega a ningún equipo.',
];

export function CommunityRules() {
  return (
    <section aria-labelledby="community-rules" className="flex flex-col gap-3 rounded-card border border-line-subtle bg-surface-sunken p-5">
      <h2 id="community-rules" className="text-h3 font-heading text-fg-heading">
        Reglas de la comunidad
      </h2>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-fg-body marker:text-fg-muted">
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </section>
  );
}
