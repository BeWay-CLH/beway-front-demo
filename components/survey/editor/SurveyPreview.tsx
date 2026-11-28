import { Checkbox } from '@ds';
import { QuestionField } from '@/components/survey/QuestionField';
import type { SurveyAdminDetailVM } from '@/lib/models/survey-admin';

/* Vista previa con el mismo componente de pregunta que ve Talent (QuestionField, solo lectura de import). `inert` la vuelve
   solo de lectura: lo que se ve es lo que responde la persona, sin poder responderlo aquí (F-05). */
export function SurveyPreview({ survey }: { survey: SurveyAdminDetailVM }) {
  return (
    <div className="flex flex-col gap-8 rounded-card border border-line-subtle bg-surface-card p-5">
      <div className="flex flex-col gap-2">
        <p className="font-heading text-h3 text-fg-heading">{survey.title.trim() || 'Sin título'}</p>
        {survey.intro ? <p className="text-fg-body">{survey.intro}</p> : null}
      </div>
      <div inert className="flex flex-col gap-10">
        {survey.sections.map((sec) => (
          <div key={sec.id} className="flex flex-col gap-6 border-t border-line-subtle pt-8 first:border-t-0 first:pt-0">
            <div className="flex flex-col gap-1">
              <p className="font-heading font-semibold text-fg-heading">{sec.title.trim() || 'Sección sin título'}</p>
              {sec.description ? <p className="text-sm text-fg-muted">{sec.description}</p> : null}
            </div>
            {sec.questions.map((q) => (
              <QuestionField key={q.id} question={q} value={undefined} onChange={() => undefined} />
            ))}
          </div>
        ))}
        {survey.consent.text ? (
          <Checkbox label={survey.consent.text} checked={false} onChange={() => undefined} />
        ) : null}
      </div>
    </div>
  );
}
