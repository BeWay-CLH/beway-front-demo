import Link from 'next/link';
import { Badge, Button } from '@ds';
import { StatusBadge } from '@/components/StatusBadge';
import type { ChallengeVM } from '@/lib/models/challenge';
import { statusBadge } from './challenge-labels';

/* Tarjeta de miniproyecto (ficha 19). A propósito distinta de la de challenge: blanca, sin portada de color, logo pequeño en su
   ficha blanca a la izquierda, sello "Práctica guiada" a la derecha y un CTA de ancho completo. Si no está abierto, lo dice junto
   a la evidencia. El CTA pasa a "Continuar proyecto" con participación; el catálogo le pasa `started`. */
export function MiniprojectCard({ project, started }: { project: ChallengeVM; started: boolean }) {
  const href = `/talent/miniprojects/${project.slug}`;
  const badge = statusBadge[project.status];

  return (
    <article className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-9 items-center rounded-control border border-line-subtle bg-white px-2">
          <img src={project.company.logo} alt={`Logotipo de ${project.company.name}`} className="h-6 w-auto max-w-28 object-contain" />
        </span>
        <Badge tone="neutral">Práctica guiada</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="font-heading text-h3 text-fg-heading">{project.title}</h3>
        <p className="text-fg-body">{project.summary}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-muted">
        <span>Evidencia para el portfolio</span>
        {project.status !== 'open' ? <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge> : null}
      </div>
      <Button
        as={Link}
        href={href}
        variant="secondary"
        fullWidth
        iconAfter="arrow-right"
        aria-label={`${started ? 'Continuar proyecto' : 'Explorar proyecto'}: ${project.title}`}
      >
        {started ? 'Continuar proyecto' : 'Explorar proyecto'}
      </Button>
    </article>
  );
}
