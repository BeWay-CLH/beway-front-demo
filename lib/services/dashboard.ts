import { eventRecords } from '@/data/fixtures/events';
import { completionOf } from '@/lib/completion';
import { formatDate } from '@/lib/format';
import type { ActivityRowVM, EventVM, NextStepVM, TalentDashboardVM, WeekItemVM } from '@/lib/models/dashboard';
import type { CompletionItem, ProfileVisibility } from '@/lib/models/profile';
import type { CourseSummaryVM } from '@/lib/models/course';
import type { SurveySummaryVM } from '@/lib/models/survey';
import { getCompaniesByInterests, getFollowedCompanies } from './companies';
import { getCourses } from './courses';
import { getCredentials } from './credentials';
import { getChallenges, getRecommendedChallenges } from './challenges';
import { getRecommendedOpportunities } from './opportunities';
import { getEnrolledProgress } from './lessons';
import { getAccountSettings, getProfileForm } from './profiles';
import { getSurveys } from './surveys';

/* Resumen del panel Talent (BE-021) y de la actividad del perfil. El frontend lo compone con perfil (BE-005), empresas (BE-008),
   seguidas (BE-025), encuestas (BE-010), cursos (BE-013), progreso (BE-027), credenciales (BE-015), oportunidades (BE-037) y
   retos (BE-030). Si el backend ofrece un agregado, solo cambia el cuerpo de estas funciones (ARCHITECTURE §4). */

const EDIT = '/talent/profile/edit';

/* Día AAAA-MM-DD, con desplazamiento en días. Las fechas son texto del mismo formato: se comparan como texto (ver admin.ts). */
const isoDay = (plusDays = 0) => new Date(Date.now() + plusDays * 864e5).toISOString().slice(0, 10);

/* Lo que falta en cada apartado del perfil y a dónde lleva. El orden es el del porcentaje (`completionOf`). */
const stepCopy: Record<CompletionItem, { title: string; description: string; cta: string; href: string }> = {
  headline: { title: 'Añade un titular', description: 'Una frase sobre lo que haces.', cta: 'Añadir titular', href: `${EDIT}#datos-basicos` },
  about: { title: 'Escribe unas frases sobre ti', description: 'Qué estudias o haces, y qué buscas.', cta: 'Escribir presentación', href: `${EDIT}#sobre-ti` },
  experience: { title: 'Añade tu primera experiencia', description: 'Puede ser una práctica, un trabajo o un proyecto.', cta: 'Añadir experiencia', href: `${EDIT}#experiencia` },
  education: { title: 'Añade tu formación', description: 'Tu grado, máster o curso más relevante.', cta: 'Añadir formación', href: `${EDIT}#formacion` },
  interests: { title: 'Elige al menos un interés', description: 'Los temas que eliges se ven en tu perfil.', cta: 'Elegir intereses', href: `${EDIT}#intereses` },
};

type Progress = { total: number; completedIds: string[] };
const isDone = (p: Progress) => p.total > 0 && p.completedIds.length >= p.total;

/* Un solo paso: el curso en marcha si lo hay; si no, el perfil (empezar, lo que falta o explorar con el perfil completo). */
function nextStepOf(
  percent: number,
  missing: CompletionItem[],
  visibility: ProfileVisibility,
  course: { slug: string; title: string; provider: string; progress: Progress } | undefined,
): NextStepVM {
  if (course) {
    const { progress: p } = course;
    return {
      kind: 'course',
      title: course.title,
      company: course.provider,
      done: p.completedIds.length,
      total: p.total,
      percent: Math.round((p.completedIds.length / p.total) * 100),
      href: `/talent/courses/${course.slug}/aula`,
      cta: 'Continuar',
    };
  }
  const first = missing[0];
  if (missing.length === 5) {
    return { kind: 'profile', title: 'Empieza tu perfil', description: 'Son cinco apartados y puedes dejarlo cuando quieras.', percent, href: '/talent/onboarding', cta: 'Empezar mi perfil' };
  }
  if (first) {
    return { kind: 'profile', title: stepCopy[first].title, description: `Tu perfil está al ${percent} %.`, percent, href: stepCopy[first].href, cta: stepCopy[first].cta };
  }
  return {
    kind: 'profile',
    title: 'Tu perfil está completo',
    description:
      visibility === 'public' ? 'Sigue aprendiendo con un curso de tus empresas.' : 'Ahora solo lo ves tú. Sigue aprendiendo mientras tanto.',
    percent,
    href: '/talent/courses',
    cta: 'Explorar cursos',
  };
}

/* Plazos de los próximos siete días: encuestas que cierran y cursos que empiezan, los más cercanos primero. */
function weekOf(surveys: SurveySummaryVM[], courses: CourseSummaryVM[]): WeekItemVM[] {
  const today = isoDay();
  const limit = isoDay(7);
  const inWeek = (date?: string): date is string => date !== undefined && date >= today && date <= limit;
  const closing: WeekItemVM[] = surveys.flatMap((s) =>
    s.status === 'open' && s.eligibility !== 'not-eligible' && s.participation !== 'completed' && inWeek(s.closesAt)
      ? [{ id: `survey-${s.id}`, surveyId: s.id, title: s.title, when: `Cierra el ${formatDate(s.closesAt)}`, href: `/talent/surveys/${s.slug}`, date: s.closesAt }]
      : [],
  );
  const starting: WeekItemVM[] = courses.flatMap((c) =>
    c.status === 'upcoming' && inWeek(c.startsAt)
      ? [{ id: `course-${c.id}`, title: c.title, when: `Empieza el ${formatDate(c.startsAt)}`, href: `/talent/courses/${c.slug}`, date: c.startsAt }]
      : [],
  );
  return [...closing, ...starting].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
}

/* `null` = la cuenta no tiene perfil: la página responde 404. */
export async function getTalentDashboard(userId: string): Promise<TalentDashboardVM | null> {
  const [form, settings, followed, progress, courses, credentials, surveys, opportunities, challenges] = await Promise.all([
    getProfileForm(userId),
    getAccountSettings(userId),
    getFollowedCompanies(userId),
    getEnrolledProgress(userId),
    getCourses(),
    getCredentials(userId),
    getSurveys(userId),
    getRecommendedOpportunities(userId, 3),
    getRecommendedChallenges(userId, 2),
  ]);
  if (!form || !settings) return null;

  const today = isoDay();
  const completion = completionOf(form);
  const interestCompanies = await getCompaniesByInterests(form.interests);

  /* Curso en marcha: inscrita, con algún bloque hecho y sin terminar. Sin inscripción no hay progreso que mostrar. */
  const inProgress = courses.find((c) => {
    const p = progress[c.slug];
    return p && p.completedIds.length > 0 && !isDone(p);
  });
  const course = inProgress ? { slug: inProgress.slug, title: inProgress.title, provider: inProgress.provider, progress: progress[inProgress.slug] } : undefined;

  return {
    greetingName: form.displayName.split(' ')[0],
    completionPercent: completion.percent,
    nextStep: nextStepOf(completion.percent, completion.missing, settings.visibility, course),
    week: weekOf(surveys, courses),
    interests: form.interests,
    interestCompanies: interestCompanies.map(({ id, slug, name, category, logo }) => ({ id, slug, name, category, logo })),
    followedIds: followed.map((c) => c.id),
    opportunities,
    challenges,
    credentials: credentials.slice(0, 3),
    surveys: surveys
      .filter((x) => x.status === 'open' && x.eligibility !== 'not-eligible' && x.participation !== 'completed' && (!x.closesAt || x.closesAt >= today))
      .sort((a, b) => (a.closesAt ?? '').localeCompare(b.closesAt ?? ''))
      .map(({ id, slug, title, publisher, estimatedMinutes, closesAt, participation }) => ({ id, slug, title, publisher, estimatedMinutes, closesAt, participation })),
  };
}

/* Eventos de ejemplo que aún no han pasado, en orden de fecha. */
export async function getEvents(limit = 3): Promise<EventVM[]> {
  const today = isoDay();
  return eventRecords
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
}

/* Ocho cifras reales de la actividad de la persona (ficha 23). Sin candidaturas: aún no hay fuente de datos. */
export async function getProfileActivity(userId: string): Promise<ActivityRowVM[]> {
  const [progress, credentials, followed, surveys, challenges] = await Promise.all([
    getEnrolledProgress(userId),
    getCredentials(userId),
    getFollowedCompanies(userId),
    getSurveys(userId),
    getChallenges({ userId }),
  ]);
  const enrolled = Object.values(progress);
  return [
    { label: 'Cursos en curso', value: enrolled.filter((p) => !isDone(p)).length },
    { label: 'Cursos completados', value: enrolled.filter(isDone).length },
    { label: 'Bloques completados', value: enrolled.reduce((n, p) => n + p.completedIds.length, 0) },
    { label: 'Credenciales', value: credentials.length },
    { label: 'Empresas que sigues', value: followed.length },
    { label: 'Encuestas respondidas', value: surveys.filter((s) => s.participation === 'completed').length },
    { label: 'Retos en borrador', value: challenges.filter((c) => c.participation === 'draft').length },
    { label: 'Retos enviados', value: challenges.filter((c) => c.participation === 'submitted').length },
  ];
}
