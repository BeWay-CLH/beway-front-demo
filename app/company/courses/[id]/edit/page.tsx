import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CourseEditor } from '@/components/course/editor/CourseEditor';
import { closePortalCourse, publishPortalCourse, savePortalCourse } from '@/lib/actions/company-portal';
import { requireCompanyId } from '@/lib/company-session';
import { getPortalCourse, getPortalCoursePublisher } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Editar curso · BeWay', robots: { index: false } };

/* Editor de curso con alcance empresa. Un curso de otra empresa da 404: para un representante no existe. */
export default async function EditCompanyCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const companyId = await requireCompanyId();
  const [course, company] = await Promise.all([getPortalCourse(companyId, id), getPortalCoursePublisher(companyId)]);
  if (!course || !company) notFound();
  return (
    <CourseEditor
      course={course}
      scope={{ kind: 'company', company }}
      onSave={savePortalCourse}
      onPublish={publishPortalCourse}
      onClose={closePortalCourse}
    />
  );
}
