/**
 * Module course-sources-w04: Sources: Datasets, caching and patient-level splits
 *
 * Copied from the MONAI Core course, week 4 (Datasets, caching and patient-level splits), commit 9083afd by tools/import_course.py. Week names carry the `W4_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W4_Sources: Page = () => (
  <SourcesPage
    week={W4_LESSON.week}
    sub="The course ran the code on these pages with MONAI 1.6.1 and PyTorch 2.14 in October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'data/dataset.py (Dataset, CacheDataset,',
          '  PersistentDataset, SmartCacheDataset)',
          'data/dataloader.py, data/thread_buffer.py',
          'data/utils.py (collate, decollate, partition,',
          '  pickle_hashing)',
          'data/decathlon_datalist.py, apps/datasets.py',
        ],
      },
      {
        title: 'Guides and documentation',
        items: [
          'MONAI tutorials: fast_model_training_guide.md',
          'PyTorch docs: torch.load and weights_only',
          'PyTorch docs: torch.utils.data (workers, pinning)',
        ],
      },
      {
        title: 'Papers',
        items: [
          'Antonelli et al. MSD. Nat Commun 2022 (CC BY-SA 4.0)',
          'Simpson et al. arXiv:1902.09063 (195 subjects)',
          'Yagis et al. Sci Rep 11, 22544 (2021)',
          'Gebru et al. Datasheets for Datasets. CACM 2021',
          'Pushkarna et al. Data Cards. ACM FAccT 2022',
        ],
      },
      {
        title: 'Data and course code',
        items: [
          'MSD Task04 Hippocampus; MedNIST (CC BY-SA 4.0)',
          '04_datasets_caching notebook and figures.py',
          'course_utils/pipelines.py, audit.py, data.py',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W4_Sources: `Every fact on these pages has a source here. The course authors checked the MONAI behaviour against the installed 1.6.1 source and ran it in the course environment, and the numbers come from the lesson notebook and figures.py. The papers cover the dataset, the subject count, slice-level leakage and data documentation.`,
};
// </notes>
