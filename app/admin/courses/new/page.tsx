import type { Metadata } from 'next';
import { CourseEditor } from '@/components/course/editor/CourseEditor';
import { closeCourseAction, publishCourseAction, saveCourse } from '@/lib/actions/course-admin';
import { emptyCourse } from '@/lib/models/course-admin';
import { getCoursePublishers } from '@/lib/services/course-admin';

export const metadata: Metadata = { title: 'Nuevo curso · BeWay', robots: { index: false } };

/* Curso nuevo (F-06). Admin elige la empresa que lo imparte; sin elegir, no se puede guardar el borrador (BE-062). Nada se guarda (DEC-006). */
export default async function NewCoursePage() {
  const companies = await getCoursePublishers();
  return (
    <CourseEditor
      course={emptyCourse(null)}
      scope={{ kind: 'admin', companies }}
      onSave={saveCourse}
      onPublish={publishCourseAction}
      onClose={closeCourseAction}
    />
  );
}
