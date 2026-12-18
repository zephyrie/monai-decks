/**
 * Module course-w09-support: Course week 9 shared helpers
 *
 * Copied from the MONAI Core course, week 9 (Audit lab and beyond the fundamentals), commit 9083afd by tools/import_course.py. Week names carry the `W9_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W9_stats from '@assets/course/w09/stats.json';

const W9_LESSON: Lesson = {
  week: 9,
  title: 'Audit lab and beyond the fundamentals',
  subtitle: 'Find bugs and prove them with checks. Then look inside a classifier, and past MONAI Core.',
  notebook: '09_audit_and_beyond_student.ipynb',
};

const W9_SECTIONS = [
  'A systematic audit',
  'Checkpoint 2 briefing · try it yourself first',
  'Saliency: Grad-CAM and occlusion sensitivity',
  'Beyond the fundamentals',
];

const W9_SURVEY = W9_stats.survey;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
};
// </notes>
