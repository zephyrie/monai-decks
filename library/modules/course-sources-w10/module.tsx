/**
 * Module course-sources-w10: Sources: Capstone, evaluation and reporting
 *
 * Copied from the MONAI Core course, week 10 (Capstone, evaluation and reporting), commit 9083afd by tools/import_course.py. Week names carry the `W10_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W10_Sources: Page = () => (
  <SourcesPage
    week={W10_LESSON.week}
    sub="The course computed the numbers on these pages with MONAI 1.6.1 in October 2026."
    groups={[
      { title: 'Data', items: ['Antonelli M et al. The Medical Segmentation Decathlon. Nat Commun 2022;13:4128', 'Simpson AL et al. arXiv:1902.09063 (Task05, Task02; CC BY-SA 4.0)', 'Task05 and Task02 dataset.json'] },
      { title: 'Model Zoo', items: ['prostate_mri_anatomy 0.3.6, configs/metadata.json (Apache 2.0), huggingface.co/MONAI/prostate_mri_anatomy', 'Adams LC et al. Prostate158. Comput Biol Med 2022;148:105817'] },
      { title: 'Reporting and data cards', items: ['Maier-Hein L, Reinke A et al. Metrics reloaded. Nat Methods 2024;21:195-212', 'Gebru T et al. Datasheets for datasets. Commun ACM 2021;64(12):86-92'] },
      { title: 'MONAI 1.6.1', items: ['monai/metrics (DiceMetric, HausdorffDistanceMetric, SurfaceDiceMetric)', 'monai/transforms (Spacingd, ResampleToMatchd, Invertd, SaveImaged)'] },
      { title: 'Provenance and AI use', items: ['git-scm.com/docs/git-log, git-scm.com/docs/git-interpret-trailers', 'Perkins M, Furze L et al. The AI Assessment Scale. JUTLP 2024;21(6)'] },
      { title: 'Course', items: ['lessons/10_capstone: brief.md, rubric.md, figures.py', 'docs/teaching-model.md, docs/instructor-guide/README.md'] },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W10_Sources: `These are the sources for the pages adapted from the course's capstone week: the Decathlon papers and dataset files, the Model Zoo bundle metadata, the reporting guidance, the MONAI 1.6.1 metrics and transforms, and the git documentation. The course computed the numbers on these pages with MONAI 1.6.1 in October 2026.`,
};
// </notes>
