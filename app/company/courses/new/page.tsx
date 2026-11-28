import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CourseEditor } from '@/components/course/editor/CourseEditor';
import { closePortalCourse, publishPortalCourse, savePortalCourse } from '@/lib/actions/company-portal';
import { requireCompanyId } from '@/lib/company-session';
import { emptyCourse } from '@/lib/models/course-admin';
import { getPortalCoursePublisher } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Nuevo curso · BeWay', robots: { index: false } };

/* Curso nuevo: la empresa viene de la sesión y no se puede cambiar. Nada se guarda de verdad (DEC-006). */
export default async function NewCompanyCoursePage() {
  const company = await getPortalCoursePublisher(await requireCompanyId());
  if (!company) notFound();
  return (
    <CourseEditor
      course={emptyCourse(company.slug)}
      scope={{ kind: 'company', company }}
      onSave={savePortalCourse}
      onPublish={publishPortalCourse}
      onClose={closePortalCourse}
    />
  );
}
