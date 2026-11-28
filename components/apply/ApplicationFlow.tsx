'use client';

import { useEffect, useState, useTransition } from 'react';
import { Alert, Breadcrumbs, Button, Checkbox, Field, Icon, Input, Textarea } from '@ds';
import { NavButton } from '@/components/NavButton';
import { markApplied, readDraft, useAppliedSlugs, writeDraft } from '@/components/opportunity/opportunity-store';
import { submitApplicationForm } from '@/lib/actions/applications';
import { APPLICATION_LIMITS, isHttpUrl, type ApplicantProfileVM, type OpportunityDetailVM } from '@/lib/models/opportunity';

/* Candidatura en tres pasos (fichas 29 y 30): perfil, motivación y revisión. El perfil se lee del servicio y no se
   cambia aquí. El borrador vive en sessionStorage y sobrevive a volver atrás o a la oportunidad. Enviar es una simulación:
   no llega a la empresa y solo marca la oportunidad como "Candidatura simulada" en esta sesión (DEC-053, DEC-006). */

const STEPS = ['Perfil', 'Motivación', 'Revisión'];
const STEP_IDS = ['step-profile', 'step-motivation', 'step-review'];

type Errors = { motivation?: string; portfolio?: string; confirm?: string; submit?: string };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-sm text-fg-muted">{label}</dt>
      <dd className="break-words font-semibold text-fg-heading">{value}</dd>
    </div>
  );
}

export function ApplicationFlow({
  userId,
  opportunity: o,
  profile,
  isPrivate,
}: {
  userId: string;
  opportunity: OpportunityDetailVM;
  profile: ApplicantProfileVM | null;
  isPrivate: boolean;
}) {
  const { slug } = o;
  const sent = useAppliedSlugs(userId).includes(slug);
  const [step, setStep] = useState(0);
  const [motivation, setMotivation] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [restored, setRestored] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();

  /* Se recupera el borrador al entrar y se guarda con cada cambio. Ya enviada, no se vuelve a escribir. */
  useEffect(() => {
    const draft = readDraft(userId, slug);
    if (draft) {
      setMotivation(draft.motivation);
      setPortfolio(draft.portfolio);
    }
    setRestored(true);
  }, [userId, slug]);

  useEffect(() => {
    if (!restored || sent) return;
    const empty = !motivation.trim() && !portfolio.trim();
    writeDraft(userId, slug, empty ? null : { motivation, portfolio });
  }, [motivation, portfolio, restored, sent, userId, slug]);

  const focus = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus());

  /* Cambia de paso y lleva el foco al título del nuevo paso: quien usa teclado o lector lo oye. */
  const goTo = (n: number) => {
    setErrors({});
    setStep(n);
    focus(STEP_IDS[n]);
  };

  const next = () => {
    if (step === 1) {
      if (!motivation.trim()) {
        setErrors({ motivation: 'Escribe tu motivación para continuar.' });
        focus('apply-motivation');
        return;
      }
      if (portfolio.trim() && !isHttpUrl(portfolio.trim())) {
        setErrors({ portfolio: 'Escribe un enlace completo que empiece por https://.' });
        focus('apply-portfolio');
        return;
      }
    }
    goTo(step + 1);
  };

  const send = () => {
    if (!motivation.trim()) {
      goTo(1);
      setErrors({ motivation: 'Escribe tu motivación para continuar.' });
      focus('apply-motivation');
      return;
    }
    if (!confirmed) {
      setErrors({ confirm: 'Marca la casilla para poder enviar.' });
      focus('apply-confirm');
      return;
    }
    startTransition(async () => {
      try {
        await submitApplicationForm(slug, { motivation: motivation.trim(), portfolio: portfolio.trim() || undefined, confirmed: true });
        markApplied(userId, slug);
      } catch {
        setErrors({ submit: 'No hemos podido simular el envío. Inténtalo de nuevo.' });
      }
    });
  };

  if (sent) {
    return (
      <div className="mx-auto flex w-full max-w-190 flex-col gap-6">
        <Breadcrumbs aria-label="Ruta de navegación" items={[{ label: 'Oportunidades', href: '/talent/opportunities' }, { label: 'Candidatura' }]} />
        <div className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6">
          <Alert tone="info" title="Simulación">
            No hemos enviado tu candidatura. En esta sesión, {o.title} aparece como candidatura simulada.
          </Alert>
          <div className="flex flex-wrap gap-3">
            <NavButton href={`/talent/opportunities/${slug}`} variant="outline" iconAfter="arrow-right">
              Ver oportunidad
            </NavButton>
            <NavButton href="/talent/opportunities" variant="ghost">
              Ver más oportunidades
            </NavButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-190 flex-col gap-6">
      <Breadcrumbs aria-label="Ruta de navegación" items={[{ label: 'Oportunidades', href: '/talent/opportunities' }, { label: 'Candidatura' }]} />

      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold text-fg-muted">{o.company.name}</p>
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Tu candidatura.</h1>
        <p className="text-fg-body">{o.title}</p>
      </header>

      <ol aria-label="Pasos de la candidatura" className="flex items-center gap-3">
        {STEPS.map((label, i) => {
          const done = i < step;
          const current = i === step;
          return (
            <li key={label} aria-current={current ? 'step' : undefined} className="flex min-w-0 flex-1 items-center gap-3">
              <span
                className={`flex size-8 flex-none items-center justify-center rounded-full border text-sm font-semibold ${
                  done
                    ? 'border-line-accent bg-accent-teal-subtle text-fg-accent'
                    : current
                      ? 'border-action-primary bg-action-primary text-fg-on-accent'
                      : 'border-line-control text-fg-muted'
                }`}
              >
                {done ? <Icon name="check" size={16} /> : i + 1}
              </span>
              {/* En móvil solo se ve el paso actual; los demás se leen igual (sr-only). */}
              <span className={`min-w-0 text-sm ${current ? 'font-semibold text-fg-heading' : 'text-fg-muted sr-only sm:not-sr-only'}`}>
                {label}
                {done ? <span className="sr-only"> (completado)</span> : null}
              </span>
              {i < STEPS.length - 1 ? <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-line-subtle" /> : null}
            </li>
          );
        })}
      </ol>

      {step === 0 ? (
        <section aria-labelledby="step-profile" className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6">
          <h2 id="step-profile" tabIndex={-1} className="text-h3 font-heading text-fg-heading focus:outline-none">
            Empieza con lo que ya cuenta tu perfil.
          </h2>
          {isPrivate ? (
            <div className="flex flex-col items-start gap-3">
              <Alert tone="warning" title="Tu perfil es privado">
                Mientras siga privado, la empresa no podrá verlo con tu candidatura. Puedes cambiarlo en Ajustes.
              </Alert>
              <NavButton href="/talent/settings" variant="ghost" size="sm" iconAfter="arrow-right">
                Ir a Ajustes
              </NavButton>
            </div>
          ) : null}
          {profile ? (
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Fact label="Nombre" value={profile.displayName} />
              <Fact label="Titular" value={profile.headline || 'Sin titular'} />
              <Fact
                label="Experiencia"
                value={profile.experienceCount ? plural(profile.experienceCount, 'puesto', 'puestos') : 'Sin experiencia añadida'}
              />
              <Fact
                label="Habilidades"
                value={profile.skillsCount ? plural(profile.skillsCount, 'habilidad declarada', 'habilidades declaradas') : 'Sin habilidades añadidas'}
              />
            </dl>
          ) : (
            <Alert tone="warning" title="Falta tu perfil">
              Completa tu perfil antes de candidatarte.
            </Alert>
          )}
          <div className="flex flex-col items-start gap-3 border-t border-line-subtle pt-5">
            <p className="text-sm text-fg-body">
              Todavía no hay CV en esta demo, así que usamos los datos de tu perfil. Cuando haya CV, lo elegirás aquí.
            </p>
            <NavButton href="/talent/profile/edit" variant="outline" iconAfter="arrow-right">
              Revisar mi perfil
            </NavButton>
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-line-subtle pt-6 sm:flex-row sm:justify-between">
            <NavButton href={`/talent/opportunities/${slug}`} variant="ghost" icon="arrow-left">
              Volver a oportunidad
            </NavButton>
            {profile ? (
              <Button type="button" size="lg" iconAfter="arrow-right" onClick={next}>
                Continuar
              </Button>
            ) : null}
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <section aria-labelledby="step-motivation" className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6">
          <h2 id="step-motivation" tabIndex={-1} className="text-h3 font-heading text-fg-heading focus:outline-none">
            Lo que te gustaría aportar.
          </h2>
          <Field
            label="Tu motivación"
            htmlFor="apply-motivation"
            required
            hint="Cuéntanos qué te atrae de este puesto y qué puedes aportar."
            error={errors.motivation}
          >
            <Textarea
              id="apply-motivation"
              rows={7}
              maxLength={APPLICATION_LIMITS.motivation}
              value={motivation}
              invalid={Boolean(errors.motivation)}
              onChange={(e) => setMotivation(e.target.value)}
            />
          </Field>
          <Field
            label="Portfolio"
            htmlFor="apply-portfolio"
            hint="Opcional. Un enlace a tu trabajo, si quieres compartirlo."
            error={errors.portfolio}
          >
            <Input
              id="apply-portfolio"
              type="url"
              maxLength={APPLICATION_LIMITS.portfolio}
              value={portfolio}
              invalid={Boolean(errors.portfolio)}
              placeholder="https://"
              onChange={(e) => setPortfolio(e.target.value)}
            />
          </Field>
          <div className="flex flex-col-reverse gap-3 border-t border-line-subtle pt-6 sm:flex-row sm:justify-between">
            <Button type="button" variant="ghost" icon="arrow-left" onClick={() => goTo(0)}>
              Anterior
            </Button>
            <Button type="button" size="lg" iconAfter="arrow-right" onClick={next}>
              Continuar
            </Button>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section aria-labelledby="step-review" className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6">
          <h2 id="step-review" tabIndex={-1} className="text-h3 font-heading text-fg-heading focus:outline-none">
            Revisa antes de dar el siguiente paso.
          </h2>
          <dl className="flex flex-col gap-4">
            <Fact label="Puesto" value={o.title} />
            <Fact label="Empresa" value={o.company.name} />
            <Fact label="Perfil y CV" value={`${profile?.displayName ?? 'Tu perfil'}, sin CV adjunto`} />
            {portfolio.trim() ? <Fact label="Portfolio" value={portfolio.trim()} /> : null}
          </dl>
          <div className="flex flex-col gap-2 border-t border-line-subtle pt-5">
            <p className="text-sm text-fg-muted">Tu motivación</p>
            <p className="whitespace-pre-line break-words text-fg-body">{motivation}</p>
          </div>

          <div className="flex flex-col gap-2">
            {/* TODO(seed): texto de la casilla de autoría pendiente de los fundadores (D9). */}
            <Checkbox
              id="apply-confirm"
              label="Confirmo que los datos son míos y que quiero enviar esta candidatura."
              checked={confirmed}
              aria-invalid={Boolean(errors.confirm)}
              aria-describedby={errors.confirm ? 'apply-confirm-error' : undefined}
              onChange={(next) => {
                setConfirmed(next);
                if (next) setErrors((e) => ({ ...e, confirm: undefined }));
              }}
            />
            {errors.confirm ? (
              <p id="apply-confirm-error" className="text-sm text-status-danger-text">
                {errors.confirm}
              </p>
            ) : null}
          </div>

          <Alert tone="info" title="Simulación">
            No enviamos nada a la empresa. En la demo, esta oportunidad aparece como candidatura simulada mientras no cierres esta pestaña.
          </Alert>
          {errors.submit ? <Alert tone="danger">{errors.submit}</Alert> : null}

          <div className="flex flex-col-reverse gap-3 border-t border-line-subtle pt-6 sm:flex-row sm:justify-between">
            <Button type="button" variant="ghost" icon="arrow-left" onClick={() => goTo(1)}>
              Anterior
            </Button>
            <Button type="button" size="lg" disabled={pending} onClick={send}>
              {pending ? 'Simulando…' : 'Simular envío'}
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
