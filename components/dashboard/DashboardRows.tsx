'use client';

import Link from 'next/link';
import { Icon } from '@ds';
import { NavButton } from '@/components/NavButton';
import { useCompletedSurveys } from '@/components/survey/survey-store';
import { formatDate } from '@/lib/format';
import type { CredentialVM } from '@/lib/models/course';
import type { EventVM, WeekItemVM } from '@/lib/models/dashboard';
import type { OpportunityCardVM } from '@/lib/models/opportunity';

/* Filas compactas del panel (ficha 22): cada una es un enlace a su destino real, o no existe. Sin fila sin destino. */

/* Una fila enlazada con título, línea de apoyo y flecha. */
function Row({ href, title, detail, icon }: { href: string; title: string; detail: string; icon?: string }) {
  return (
    <Link href={href} className="transition-control flex items-center gap-4 py-3 text-fg-heading hover:text-fg-accent">
      {icon ? <span className="flex-none text-fg-muted"><Icon name={icon} size={20} /></span> : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold">{title}</span>
        <span className="text-sm text-fg-muted">{detail}</span>
      </span>
      <span className="text-fg-muted"><Icon name="arrow-right" size={16} /></span>
    </Link>
  );
}

/* Quita las encuestas que esta persona ya envió en esta sesión (simulado), igual que "Tu voz también cuenta". */
export function WeekList({ userId, items }: { userId: string; items: WeekItemVM[] }) {
  const completedIds = useCompletedSurveys(userId);
  const shown = items.filter((i) => !(i.surveyId && completedIds.includes(i.surveyId)));
  if (shown.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-fg-body">Esta semana no tienes plazos. Cuando una encuesta o un curso tengan fecha, la verás aquí.</p>
      </div>
    );
  }
  return (
    <ul className="flex flex-col">
      {shown.map((i) => (
        <li key={i.id} className="border-t border-line-subtle first:border-t-0">
          <Row href={i.href} title={i.title} detail={i.when} icon="calendar-days" />
        </li>
      ))}
    </ul>
  );
}

export function OpportunityRows({ opportunities }: { opportunities: OpportunityCardVM[] }) {
  if (opportunities.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-fg-body">Ahora no hay oportunidades de tus empresas o intereses. Mira el catálogo completo.</p>
        <NavButton href="/talent/opportunities" variant="ghost" iconAfter="arrow-right" className="-ml-4">
          Ver oportunidades
        </NavButton>
      </div>
    );
  }
  return (
    <ul className="flex flex-col">
      {opportunities.map((o) => (
        <li key={o.id} className="border-t border-line-subtle first:border-t-0">
          <Row
            href={`/talent/opportunities/${o.slug}`}
            title={o.title}
            detail={`${o.company.name}, cierra el ${formatDate(o.closesAt)}`}
            icon="briefcase"
          />
        </li>
      ))}
    </ul>
  );
}

/* Credenciales reales (ficha 22). "Ver" abre la acreditación de su curso; sin curso no hay destino y no hay enlace. */
export function CredentialRows({ credentials }: { credentials: CredentialVM[] }) {
  if (credentials.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-fg-body">Aún no tienes certificaciones. Cuando termines un curso que otorgue una, aparecerá aquí.</p>
        <NavButton href="/talent/courses" variant="ghost" iconAfter="arrow-right" className="-ml-4">
          Explorar cursos
        </NavButton>
      </div>
    );
  }
  return (
    <ul className="flex flex-col">
      {credentials.map((c) => (
        <li key={c.id} className="flex items-center gap-4 border-t border-line-subtle py-3 first:border-t-0">
          <span className="flex-none text-fg-muted"><Icon name="award" size={20} /></span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-semibold text-fg-heading">{c.title}</span>
            <span className="text-sm text-fg-muted">{`Emitida por ${c.issuer}, el ${formatDate(c.issuedAt)}`}</span>
          </span>
          {c.courseSlug ? (
            <Link
              href={`/talent/courses/${c.courseSlug}/aula?vista=evaluacion`}
              className="flex-none text-sm font-semibold text-fg-heading hover:text-fg-accent"
            >
              Ver<span className="sr-only"> la certificación de {c.title}</span>
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function EventList({ events }: { events: EventVM[] }) {
  return (
    <ul className="flex flex-col">
      {events.map((e) => (
        <li key={e.id} className="flex flex-col gap-1 border-t border-line-subtle py-3 first:border-t-0 first:pt-0">
          <span className="font-semibold text-fg-heading">{e.title}</span>
          <span className="text-sm text-fg-muted">{`${formatDate(e.date)}, ${e.place}`}</span>
        </li>
      ))}
    </ul>
  );
}
