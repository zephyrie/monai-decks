/**
 * Module course-w04-support: Course week 4 shared helpers
 *
 * Copied from the MONAI Core course, week 4 (Datasets, caching and patient-level splits), commit 9083afd by tools/import_course.py. Week names carry the `W4_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W4_LESSON: Lesson = {
  week: 4,
  title: 'Datasets, caching and patient-level splits',
  subtitle: 'Load data faster without changing it, and split it by patient so the scores are not inflated.',
  notebook: '04_datasets_caching_student.ipynb',
};

const W4_SECTIONS = [
  'The dataset family and caching',
  'Batches that carry metadata',
  'Measuring and improving throughput',
  'Patient-level splits and the data card',
];

const W4_NB = (_n: number) => `python · MONAI ${COURSE.monai}`;

const W4_fadeIn = (d: number) => ({ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: `${d}ms` });

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
};
// </notes>
