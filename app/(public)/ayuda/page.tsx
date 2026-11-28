import type { Metadata } from 'next';
import { Icon } from '@ds';
import { NavButton } from '@/components/NavButton';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: 'Ayuda · BeWay' };

/* Ayuda (ficha 37). Preguntas reales sobre esta demo: no describen funciones que aún no existen. */
const questions = [
  {
    question: '¿Qué es esta demo?',
    answer:
      'Es una versión de demostración de BeWay. Los datos son ficticios y ninguna acción se guarda ni se envía de verdad.',
  },
  {
    question: '¿Se guarda lo que escribo o lo que marco?',
    answer:
      'Lo que marcas o guardas queda solo en este navegador, durante esta sesión. Las altas, respuestas, candidaturas y mensajes se muestran como simulación y no llegan a ningún sitio.',
  },
  {
    question: '¿Cómo entro con una cuenta de ejemplo?',
    answer:
      'En la página para iniciar sesión, usa «Entrar como Lucía Martín» o «Entrar como Marcos Gil». Lucía tiene el espacio Talent y Admin CLH. Marcos solo tiene Talent, y su perfil es privado.',
  },
  {
    question: '¿Puedo crear una cuenta nueva?',
    answer:
      'Puedes rellenar el registro, pero no se crea ninguna cuenta ni se envía ningún correo. Para seguir con la demo, entra como Lucía Martín.',
  },
];

export default async function HelpPage() {
  const session = await getSession();
  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-10 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h1 font-heading text-fg-heading">Aquí para ayudarte.</h1>
        <p className="max-w-[60ch] text-fg-muted">Respuestas a lo más habitual sobre esta demo. Si no encuentras lo que buscas, escríbenos.</p>
      </header>

      <section aria-labelledby="faq-title" className="flex flex-col gap-3">
        <h2 id="faq-title" className="text-h3 font-heading text-fg-heading">
          Preguntas frecuentes
        </h2>
        {questions.map((item) => (
          <details key={item.question} className="group rounded-card border border-line-subtle bg-surface-card shadow-card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-4 font-semibold text-fg-heading [&::-webkit-details-marker]:hidden">
              {item.question}
              <Icon name="chevron-down" size={20} className="flex-none text-fg-muted transition-transform duration-200 motion-reduce:transition-none group-open:rotate-180" />
            </summary>
            <p className="max-w-[68ch] px-5 pb-5 text-fg-body">{item.answer}</p>
          </details>
        ))}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <NavButton href="/contact" size="lg" iconAfter="arrow-right">
          Ver canal de ayuda
        </NavButton>
        {session ? (
          <NavButton href="/talent/dashboard" variant="secondary" size="lg">
            Mi progreso
          </NavButton>
        ) : null}
      </div>
    </div>
  );
}
