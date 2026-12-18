/**
 * Module course-w03-support: Course week 3 shared helpers
 *
 * Copied from the MONAI Core course, week 3 (Transforms II, augmentation and patch sampling), commit 9083afd by tools/import_course.py. Week names carry the `W3_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W3_LESSON: Lesson = {
  week: 3,
  title: 'Transforms II: augmentation and patch sampling',
  subtitle: 'Augmentation that keeps labels correct, patch sampling for a small organ, and seeding for repeatable runs.',
  notebook: '03_augmentation_sampling_student.ipynb',
};

const W3_SECTIONS = [
  'Why augment, and what labels need',
  'Spatial and intensity augmentation',
  'Reproducible randomness',
  'Patch sampling and class imbalance',
  'Writing your own transform',
];

const W3_NB = (_n: number) => `python · MONAI ${COURSE.monai}`;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
};
// </notes>
