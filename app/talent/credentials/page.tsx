import type { Metadata } from 'next';
import Link from 'next/link';
import { Button, Icon } from '@ds';
import { NavButton } from '@/components/NavButton';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate } from '@/lib/format';
import { requireSession } from '@/lib/session';
import { getCredentials } from '@/lib/services/credentials';
import { getProofOfWorkExamples, getValidatedSkillExamples } from '@/lib/services/profiles';

export const metadata: Metadata = { title: 'Credenciales · BeWay', robots: { index: false } };

/* Habilidades, certificaciones y evidencias (ficha 25). Tres bloques en este orden:
   - Validated Skills: ejemplos rotulados. Son otro dato que las habilidades declaradas del perfil (DEC-021).
   - Certificaciones: las reales. La pantalla nunca emite una (DEC-010); "Ver" abre la acreditación de su curso.
   - Proof of Work: ejemplos rotulados. Las evidencias finales y sus enlaces los aporta la persona. */
export default async function CredentialsPage() {
  const session = await requireSession();
  const [credentials, skills, evidence] = await Promise.all([
    getCredentials(session.userId),
    getValidatedSkillExamples(),
    getProofOfWorkExamples(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-6 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <span className="text-xs font-semibold tracking-wide text-fg-muted uppercase">Mi perfil</span>
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Habilidades, certificaciones y evidencias.</h1>
      </header>

      <section aria-labelledby="skills-title" className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="skills-title" className="font-heading text-h3 text-fg-heading">Validated Skills</h2>
            <StatusBadge tone="neutral">Ejemplo</StatusBadge>
          </div>
          <p className="text-sm text-fg-muted">
            Habilidades que una fuente externa ha validado. Son ejemplos: no salen de tus habilidades declaradas ni cuentan como verificadas.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-3">
          {skills.map((s) => (
            <li key={s.id} className="flex min-w-0 flex-col gap-3 rounded-card border border-line-subtle p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="min-w-0 font-semibold break-words text-fg-heading">{s.skill}</span>
                <span className="flex-none text-sm text-fg-muted">{s.level}</span>
              </div>
              <span className="text-sm text-fg-muted">{`Fuente: ${s.source}`}</span>
              <span aria-hidden="true" className="block h-1 w-12 rounded-tiny bg-accent-teal" />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="certs-title" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
        <div className="flex flex-col gap-1">
          <h2 id="certs-title" className="font-heading text-h3 text-fg-heading">Certificaciones</h2>
          <p className="text-sm text-fg-muted">Cada credencial dice quién la emitió y cuándo. BeWay no las emite desde esta pantalla.</p>
        </div>
        {credentials.length > 0 ? (
          <ul className="flex flex-col">
            {credentials.map((c) => (
              <li key={c.id} className="flex items-center gap-4 border-t border-line-subtle py-4 first:border-t-0 first:pt-0">
                <span className="flex size-10 flex-none items-center justify-center rounded-control border border-line-subtle bg-surface-raised">
                  <Icon name="award" size={20} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-semibold text-fg-heading">{c.title}</span>
                  <span className="text-sm text-fg-muted">{`Emitida por ${c.issuer}, el ${formatDate(c.issuedAt)}`}</span>
                  {c.courseSlug && c.courseTitle ? (
                    <Link href={`/talent/courses/${c.courseSlug}`} className="w-fit text-sm text-fg-body hover:text-fg-accent">
                      {`Curso: ${c.courseTitle}`}
                    </Link>
                  ) : null}
                </div>
                {c.courseSlug ? (
                  <NavButton
                    href={`/talent/courses/${c.courseSlug}/aula?vista=evaluacion`}
                    variant="ghost"
                    iconAfter="arrow-right"
                    className="flex-none"
                    aria-label={`Ver la certificación de ${c.title}`}
                  >
                    Ver
                  </NavButton>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <p className="text-fg-body">
              Aún no tienes certificaciones. Una certificación la emite una empresa o un centro cuando terminas lo que te pidió.
            </p>
            <NavButton href="/talent/courses" variant="secondary" iconAfter="arrow-right">
              Explorar cursos
            </NavButton>
          </div>
        )}
      </section>

      <section aria-labelledby="pow-title" className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="pow-title" className="font-heading text-h3 text-fg-heading">Proof of Work</h2>
            <StatusBadge tone="neutral">Ejemplo</StatusBadge>
          </div>
          <p className="text-sm text-fg-muted">Trabajos que muestran lo que has hecho. Los enlaces a tus evidencias los añades tú.</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {evidence.map((e) => (
            <li key={e.id} className="flex flex-col gap-3 rounded-card border border-line-subtle p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold tracking-wide text-fg-muted uppercase">{e.category}</span>
                <StatusBadge tone="neutral">{e.status}</StatusBadge>
              </div>
              <h3 className="font-heading text-fg-heading">{e.title}</h3>
              <p className="text-sm text-fg-body">{e.description}</p>
              {/* Sin página de evidencia todavía: el botón está deshabilitado en lugar de apuntar a ningún sitio. */}
              <Button type="button" variant="outline" size="sm" disabled className="mt-auto self-start">
                Ver evidencia
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
