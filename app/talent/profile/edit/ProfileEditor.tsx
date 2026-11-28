'use client';

import { useRef, useState, useTransition, type FormEvent, type MouseEvent } from 'react';
import { Avatar, Button, Dialog, Field, IconButton, Input, Tag, Textarea } from '@ds';
import { NavButton } from '@/components/NavButton';
import { PitchCard } from '@/components/profile/PitchCard';
import { ProfileSideRail } from '@/components/profile/ProfileSideRail';
import { ProfileSummary } from '@/components/profile/ProfileSummary';
import { interestOptions } from '@/data/fixtures/profiles';
import { saveOwnProfile } from '@/lib/actions/profile';
import { completionOf } from '@/lib/completion';
import type { ActivityRowVM } from '@/lib/models/dashboard';
import type { CredentialVM } from '@/lib/models/course';
import type { CompletionItem, EducationVM, ExperienceVM, ProfileFormVM, ProfileVisibility } from '@/lib/models/profile';

const ABOUT_MAX = 500;
const NAME_MIN = 2;
const NAME_MAX = 80;

/* Lo que más le falta al perfil, en el orden del porcentaje. */
const missingLabel: Record<CompletionItem, string> = {
  headline: 'un titular',
  about: 'unas frases sobre ti',
  experience: 'experiencia',
  education: 'formación',
  interests: 'intereses',
};

const newId = () => Math.random().toString(36).slice(2, 10);

/* Una tarjeta de bloque: el mismo lenguaje que el resto del perfil (ficha 23). */
const card = 'flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6';

/* Edición directa del perfil (fichas 23-24). Un único formulario: el botón de guardar es su `submit`. La universidad de
   la identidad es la primera formación (D11): ambos campos leen y escriben el mismo dato. */
export function ProfileEditor({
  initial,
  username,
  visibility,
  activity,
  credentials,
}: {
  initial: ProfileFormVM;
  username: string;
  visibility: ProfileVisibility;
  activity: ActivityRowVM[];
  credentials: CredentialVM[];
}) {
  const [form, setForm] = useState<ProfileFormVM>(initial);
  const [skill, setSkill] = useState('');
  const [nameError, setNameError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const [pending, startTransition] = useTransition();

  const completion = completionOf(form);
  const first = completion.missing[0];

  const update = (patch: Partial<ProfileFormVM>) => {
    setSaved(false);
    setForm((f) => ({ ...f, ...patch }));
  };

  const updateExperience = (id: string, patch: Partial<ExperienceVM>) =>
    update({ experience: form.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)) });

  const updateEducation = (id: string, patch: Partial<EducationVM>) =>
    update({ education: form.education.map((e) => (e.id === id ? { ...e, ...patch } : e)) });

  /* Universidad de la identidad = institución de la primera formación. Sin formación, la crea. Si al borrar queda
     una formación sin carrera, se quita: no queda una formación vacía que cuente como completa. */
  const setUniversity = (value: string) => {
    const [first, ...rest] = form.education;
    if (!first) {
      if (value) update({ education: [{ id: newId(), title: '', institution: value }] });
      return;
    }
    update({ education: !value && !first.title ? rest : [{ ...first, institution: value }, ...rest] });
  };

  const toggleInterest = (name: string) =>
    update({
      interests: form.interests.includes(name) ? form.interests.filter((i) => i !== name) : [...form.interests, name],
    });

  const addSkill = () => {
    const value = skill.trim();
    if (value && !form.skills.includes(value)) update({ skills: [...form.skills, value] });
    setSkill('');
  };

  const openPreview = (event: MouseEvent<HTMLElement>) => {
    opener.current = event.currentTarget;
    setPreviewOpen(true);
  };

  /* Al cerrar, el foco vuelve al botón que abrió la ventana (ficha 26). */
  const closePreview = () => {
    setPreviewOpen(false);
    opener.current?.focus();
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = form.displayName.trim();
    if (name.length < NAME_MIN || name.length > NAME_MAX) {
      setNameError(`Escribe tu nombre con entre ${NAME_MIN} y ${NAME_MAX} caracteres.`);
      return;
    }
    setNameError(undefined);
    startTransition(async () => {
      await saveOwnProfile({ ...form, displayName: name });
      setSaved(true);
    });
  };

  const recommendation = first
    ? `Lo que más le falta a tu perfil: ${missingLabel[first]}. Añadirlo ayuda a que una empresa entienda tu recorrido.`
    : 'Tu perfil está completo. Revísalo como lo ve una empresa.';

  return (
    <>
      {/* scroll-pb: al enfocar un campo bajo la barra de guardar, el navegador lo sube por encima de ella. */}
      <form onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-275 scroll-pb-32 flex-col gap-6 px-4 py-8 md:px-6 md:py-10">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-fg-muted uppercase">Mi perfil y CV</span>
            <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Que tu recorrido hable por ti.</h1>
            <p className="text-fg-muted">{first ? `Lo que más le falta: ${missingLabel[first]}.` : 'Tu perfil está completo.'}</p>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <NavButton href={`/u/${username}`} variant="ghost" iconAfter="arrow-right">
              Ver perfil
            </NavButton>
            <Button type="button" variant="outline" icon="eye" onClick={openPreview}>
              Vista para empresas
            </Button>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.75fr_1fr]">
          <div className="flex min-w-0 flex-col gap-6">
            <section aria-labelledby="identity-title" className={card}>
              <div className="flex items-center gap-5">
                <Avatar name={form.displayName} size={88} />
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 id="identity-title" className="font-heading text-h3 text-fg-heading">{form.displayName || 'Tu nombre'}</h2>
                  <p className="text-sm text-fg-muted">{`${visibility === 'public' ? 'Perfil público' : 'Perfil privado'}, al ${completion.percent} %`}</p>
                </div>
              </div>
              <div id="datos-basicos" className="grid scroll-mt-32 gap-4 md:grid-cols-2">
                <Field label="Nombre" htmlFor="pe-name" required error={nameError}>
                  <Input
                    id="pe-name"
                    value={form.displayName}
                    invalid={Boolean(nameError)}
                    autoComplete="name"
                    onChange={(e) => update({ displayName: e.target.value })}
                  />
                </Field>
                <Field label="Titular" htmlFor="pe-headline" hint="Por ejemplo: Analista de datos junior.">
                  <Input id="pe-headline" value={form.headline ?? ''} onChange={(e) => update({ headline: e.target.value })} />
                </Field>
                <Field label="Ubicación" htmlFor="pe-location">
                  <Input id="pe-location" value={form.location ?? ''} onChange={(e) => update({ location: e.target.value })} />
                </Field>
                <Field label="Universidad" htmlFor="pe-university" hint="Es tu primera formación.">
                  <Input
                    id="pe-university"
                    value={form.education[0]?.institution ?? ''}
                    onChange={(e) => setUniversity(e.target.value)}
                  />
                </Field>
              </div>
            </section>

            <PitchCard />

            <section aria-labelledby="cv-title" className={card}>
              <div className="flex flex-col gap-1">
                <h2 id="cv-title" className="font-heading text-h3 text-fg-heading">Mi CV</h2>
                <p className="text-sm text-fg-muted">Tu formación, tu experiencia y lo que te interesa. Cada apartado se guarda aparte.</p>
              </div>

              <div id="sobre-ti" className="scroll-mt-32">
                <Field label="Presentación" htmlFor="pe-about" hint={`${(form.about ?? '').length} / ${ABOUT_MAX}`}>
                  <Textarea
                    id="pe-about"
                    rows={4}
                    maxLength={ABOUT_MAX}
                    value={form.about ?? ''}
                    onChange={(e) => update({ about: e.target.value })}
                  />
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Especialidad" htmlFor="pe-specialty">
                  <Input id="pe-specialty" value={form.specialty ?? ''} onChange={(e) => update({ specialty: e.target.value })} />
                </Field>
                <Field label="Idiomas" htmlFor="pe-languages">
                  <Input id="pe-languages" value={form.languages ?? ''} onChange={(e) => update({ languages: e.target.value })} />
                </Field>
              </div>

              <div id="formacion" className="flex scroll-mt-32 flex-col gap-4">
                <h3 className="font-heading text-fg-heading">Formación</h3>
                {form.education.map((e) => (
                  <div key={e.id} className="grid gap-4 border-t border-line-subtle pt-5 first:border-t-0 first:pt-0 md:grid-cols-2">
                    <Field label="Carrera" htmlFor={`edu-title-${e.id}`}>
                      <Input id={`edu-title-${e.id}`} value={e.title} onChange={(ev) => updateEducation(e.id, { title: ev.target.value })} />
                    </Field>
                    <Field label="Universidad" htmlFor={`edu-inst-${e.id}`}>
                      <Input
                        id={`edu-inst-${e.id}`}
                        value={e.institution}
                        onChange={(ev) => updateEducation(e.id, { institution: ev.target.value })}
                      />
                    </Field>
                    <div className="flex justify-end md:col-span-2">
                      <IconButton
                        icon="trash-2"
                        label="Quitar formación"
                        onClick={() => update({ education: form.education.filter((x) => x.id !== e.id) })}
                      />
                    </div>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  icon="plus"
                  className="-ml-4 self-start"
                  onClick={() => update({ education: [...form.education, { id: newId(), title: '', institution: '' }] })}
                >
                  Añadir formación
                </Button>
              </div>

              <div id="experiencia" className="flex scroll-mt-32 flex-col gap-4">
                <h3 className="font-heading text-fg-heading">Experiencia</h3>
                {form.experience.map((e) => (
                  <div key={e.id} className="grid gap-4 border-t border-line-subtle pt-5 first:border-t-0 first:pt-0 md:grid-cols-2">
                    <Field label="Cargo" htmlFor={`exp-role-${e.id}`}>
                      <Input id={`exp-role-${e.id}`} value={e.role} onChange={(ev) => updateExperience(e.id, { role: ev.target.value })} />
                    </Field>
                    <Field label="Organización" htmlFor={`exp-org-${e.id}`}>
                      <Input
                        id={`exp-org-${e.id}`}
                        value={e.organization}
                        onChange={(ev) => updateExperience(e.id, { organization: ev.target.value })}
                      />
                    </Field>
                    <Field label="Desde" htmlFor={`exp-start-${e.id}`}>
                      <Input
                        id={`exp-start-${e.id}`}
                        type="month"
                        value={e.start ?? ''}
                        onChange={(ev) => updateExperience(e.id, { start: ev.target.value || undefined })}
                      />
                    </Field>
                    <Field label="Hasta" htmlFor={`exp-end-${e.id}`} hint="Déjalo vacío si es tu puesto actual.">
                      <Input
                        id={`exp-end-${e.id}`}
                        type="month"
                        value={e.end ?? ''}
                        onChange={(ev) => updateExperience(e.id, { end: ev.target.value || undefined })}
                      />
                    </Field>
                    <div className="flex justify-end md:col-span-2">
                      <IconButton
                        icon="trash-2"
                        label="Quitar experiencia"
                        onClick={() => update({ experience: form.experience.filter((x) => x.id !== e.id) })}
                      />
                    </div>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  icon="plus"
                  className="-ml-4 self-start"
                  onClick={() => update({ experience: [...form.experience, { id: newId(), role: '', organization: '' }] })}
                >
                  Añadir experiencia
                </Button>
              </div>

              <div id="intereses" className="flex scroll-mt-32 flex-col gap-3">
                <h3 className="font-heading text-fg-heading">Intereses</h3>
                <div role="group" aria-label="Intereses" className="flex flex-wrap gap-2">
                  {interestOptions.map((name) => (
                    <Tag key={name} selected={form.interests.includes(name)} onClick={() => toggleInterest(name)}>
                      {name}
                    </Tag>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-heading text-fg-heading">Habilidades</h3>
                <p className="text-sm text-fg-muted">Con tus palabras. Se muestran como declaradas, sin verificar.</p>
                {form.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {form.skills.map((s) => (
                      <Tag key={s} onRemove={() => update({ skills: form.skills.filter((x) => x !== s) })}>
                        {s}
                      </Tag>
                    ))}
                  </div>
                ) : null}
                <div className="flex items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <Field label="Añadir habilidad" htmlFor="pe-skill">
                      <Input
                        id="pe-skill"
                        value={skill}
                        onChange={(e) => setSkill(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkill();
                          }
                        }}
                      />
                    </Field>
                  </div>
                  <Button type="button" variant="ghost" onClick={addSkill}>
                    Añadir
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-card border border-dashed border-line-control p-5">
                <h3 className="font-heading text-fg-heading">Adjunta tu CV.</h3>
                <p className="text-sm text-fg-muted">Todavía no puedes adjuntar un archivo desde la demo.</p>
                <Button type="button" variant="outline" icon="paperclip" disabled className="self-start">
                  Adjuntar CV
                </Button>
                <span className="text-xs text-fg-muted">Próximamente</span>
              </div>
            </section>

            <section aria-labelledby="creds-link-title" className={card}>
              <div className="flex flex-col gap-1">
                <h2 id="creds-link-title" className="font-heading text-h3 text-fg-heading">Habilidades, certificaciones y evidencias</h2>
                <p className="text-sm text-fg-muted">Tienen su propia página: tus habilidades validadas, tus certificaciones y tus pruebas de trabajo.</p>
              </div>
              <NavButton href="/talent/credentials" variant="ghost" iconAfter="arrow-right" className="-ml-4 self-start">
                Ver credenciales
              </NavButton>
            </section>
          </div>

          <ProfileSideRail
            recommendation={recommendation}
            visibility={visibility}
            activity={activity}
            unsaved={form !== initial}
            onPreview={openPreview}
          />
        </div>

        <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-card border border-line-subtle bg-surface-card p-4 shadow-card md:flex-row md:items-center md:justify-between">
          <p role="status" className="text-sm text-fg-muted">
            {saved ? 'Simulación: no hemos guardado tus cambios. En la demo, tu perfil de ejemplo no cambia.' : 'Guardar muestra una simulación en la demo.'}
          </p>
          <Button type="submit" size="lg" disabled={pending} className="self-start md:self-auto">
            {pending ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </div>

      </form>
    {/* Fuera del formulario: sus botones no pueden enviarlo. */}
    <Dialog
      open={previewOpen}
      onClose={closePreview}
      title="Vista para empresas"
      description={
        visibility === 'private'
          ? 'Mientras el perfil sea privado, las empresas solo ven que existe un perfil privado. Cámbialo en Ajustes para verlo como lo verían.'
          : 'Así verían tu perfil con los datos de este formulario. Abrirla no publica nada.'
      }
      width={740}
    >
      <ProfileSummary form={form} visibility={visibility} credentials={credentials} />
    </Dialog>
    </>
  );
}
