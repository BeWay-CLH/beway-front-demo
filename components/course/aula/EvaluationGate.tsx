import Link from 'next/link';
import { Button, Icon } from '@ds';
import { ProgressBar } from '@/components/course/ProgressBar';
import type { CredentialVM } from '@/lib/models/course';

/* Ventana de bloqueo (ficha 15): mientras falten bloques, la evaluación no se abre. La regla es la de bloques completados,
   no el aspecto del progreso (DEC-047). */
export function EvaluationGate({ done, total, onContinue }: { done: number; total: number; onContinue: () => void }) {
  const remaining = total - done;
  return (
    <section aria-labelledby="gate-title" className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6 md:p-8">
      <span className="flex h-11 w-11 items-center justify-center rounded-control border border-line-subtle text-fg-muted">
        <Icon name="lock" size={20} />
      </span>
      <div className="flex max-w-prose flex-col gap-2">
        <h2 id="gate-title" className="text-h3 font-heading text-fg-heading">
          Un paso antes de la evaluación.
        </h2>
        <p className="text-fg-body">
          {`La evaluación se abre cuando completes los ${total} bloques del curso. Te ${remaining === 1 ? 'falta' : 'faltan'} ${remaining} ${remaining === 1 ? 'bloque' : 'bloques'}.`}
        </p>
      </div>
      <ProgressBar percent={total > 0 ? Math.round((done / total) * 100) : 0} label={`${done} de ${total} bloques`} />
      <div>
        <Button variant="primary" iconAfter="arrow-right" onClick={onContinue}>
          Continuar en el aula
        </Button>
      </div>
    </section>
  );
}

/* Evaluación desbloqueada (ficha 15): estado del programa y acreditación si existe. Ninguna credencial se emite desde
   aquí (DEC-048): si no hay registro, lo dice. */
export function EvaluationStatus({
  provider,
  grantsCredential,
  credential,
  onOpen,
}: {
  provider: string;
  grantsCredential: boolean;
  credential: CredentialVM | null;
  onOpen: () => void;
}) {
  const text = credential
    ? `La acreditación la emitió ${credential.issuer}. Puedes revisar sus datos.`
    : grantsCredential
      ? `${provider} emite la credencial de este programa. Todavía no está emitida, así que no aparece en tus credenciales.`
      : 'Este programa no otorga credencial.';
  return (
    <section aria-labelledby="status-title" className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6 md:p-8">
      <div className="flex max-w-prose flex-col gap-2">
        <h2 id="status-title" className="text-h3 font-heading text-fg-heading">
          {credential ? 'Tu acreditación está disponible.' : 'Programa completado.'}
        </h2>
        <p className="text-fg-body">{text}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {credential ? (
          <Button variant="outline" onClick={onOpen}>
            Ver acreditación
          </Button>
        ) : grantsCredential ? (
          <Button as={Link} href="/talent/credentials" variant="outline" iconAfter="arrow-right">
            Ver mis credenciales
          </Button>
        ) : null}
      </div>
    </section>
  );
}
