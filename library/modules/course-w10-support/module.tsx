/**
 * Module course-w10-support: Course week 10 shared helpers
 *
 * Copied from the MONAI Core course, week 10 (Capstone, evaluation and reporting), commit 9083afd by tools/import_course.py. Week names carry the `W10_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W10_stats from '@assets/course/w10/stats.json';

const W10_LESSON: Lesson = {
  week: 10,
  title: 'Capstone project',
  subtitle: 'Write a specification, collect the evidence and defend the result.',
  notebook: '10_capstone_student.ipynb',
};

const W10_SECTIONS = [
  'The brief and the dataset',
  'Writing the specification',
  'Evidence: audits, data card and provenance log',
  'Evaluation and reporting',
];

const W10_REF = W10_stats.reference;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
};
// </notes>
