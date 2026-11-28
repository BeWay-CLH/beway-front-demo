import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CourseEditor } from '@/components/course/editor/CourseEditor';
import { closeCourseAction, publishCourseAction, saveCourse } from '@/lib/actions/course-admin';
import { getAdminCourse, getCoursePublishers } from '@/lib/services/course-admin';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const course = await getAdminCourse(id);
  return {
    title: course ? `Editar ${course.title} · BeWay` : 'Curso no encontrado · BeWay',
    robots: { index: false },
  };
}

/* Editor de curso (F-06). Se busca por id; un id que no existe da 404 dentro del backoffice. */
export default async function EditCoursePage({ params }: Props) {
  const { id } = await params;
  const [course, companies] = await Promise.all([getAdminCourse(id), getCoursePublishers()]);
  if (!course) notFound();
  return (
    <CourseEditor
      course={course}
      scope={{ kind: 'admin', companies }}
      onSave={saveCourse}
      onPublish={publishCourseAction}
      onClose={closeCourseAction}
    />
  );
}
