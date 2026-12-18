/**
 * Module course-w08-support: Course week 8 shared helpers
 *
 * Copied from the MONAI Core course, week 8 (Workflows, engines, Bundles and the Model Zoo), commit 9083afd by tools/import_course.py. Week names carry the `W8_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W8_LESSON: Lesson = {
  week: 8,
  title: 'Workflows: engines, handlers, Bundles and the Model Zoo',
  subtitle: 'Engines, bundle configs and agent instruction files as executable specifications.',
  notebook: '08_workflows_bundles_student.ipynb',
};

const W8_SECTIONS = [
  'Engines and handlers',
  'The Bundle format and config syntax',
  'The Model Zoo: find, download, verify and run',
  'Fine-tuning a bundle',
];

const W8_S4 = sectionChrome(W8_LESSON.week, 4, W8_SECTIONS[3]);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
};
// </notes>
