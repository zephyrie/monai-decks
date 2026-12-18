/**
 * Module course-w05-support: Course week 5 shared helpers
 *
 * Copied from the MONAI Core course, week 5 (Networks, losses and metrics, 2D classification), commit 9083afd by tools/import_course.py. Week names carry the `W5_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W5_LESSON: Lesson = {
  week: 5,
  title: 'Networks, losses and metrics: 2D classification',
  subtitle: 'Train a classifier, check it before you trust it, and measure the rare class.',
  notebook: '05_classification_2d_student.ipynb',
};

const W5_SECTIONS = [
  'Networks and spatial_dims',
  'Losses for imbalanced classes',
  'Metrics and post transforms',
  'A complete training and validation loop',
  'Directing an agent with a spec and audits',
];

const W5_NB = (_n: number) => `python · MONAI ${COURSE.monai}`;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
};
// </notes>
