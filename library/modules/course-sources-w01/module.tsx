/**
 * Module course-sources-w01: Sources: Medical imaging data and MONAI foundations
 *
 * Copied from the MONAI Core course, week 1 (Medical imaging data and MONAI foundations), commit 9083afd by tools/import_course.py. Week names carry the `W1_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W1_Sources: Page = () => (
  <SourcesPage
    week={W1_LESSON.week}
    sub="The course ran the code on these pages on MONAI 1.6.1 in October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'monai/transforms/io/array.py (LoadImage)',
          'monai/data/image_reader.py (PydicomReader, NibabelReader)',
          'monai/data/meta_tensor.py (MetaTensor)',
          'monai/data/utils.py (affine_to_spacing)',
          'monai/transforms/spatial/array.py (Orientation)',
        ],
      },
      { title: 'MONAI project', items: ['github.com/Project-MONAI/tutorials', 'Cardoso et al. 2022, MONAI, arXiv:2211.02701'] },
      { title: 'DICOM standard', items: ['PS3.3 C.7.6.2 Image Plane Module (LPS, tags)', 'PS3.3 C.8.2.1 CT Image Module (rescale, HU)'] },
      { title: 'NIfTI and nibabel', items: ['nifti.nimh.nih.gov/nifti-1/data (avg152T1 LR, RL)', 'nipy.org/nibabel/coordinate_systems.html'] },
      { title: 'Data', items: ['MSD Task09 Spleen, Task04 Hippocampus: Antonelli et al. 2022, Nat Commun 13:4128 (CC BY-SA 4.0)', 'pydicom test data: CT_small.dcm', 'MedNIST (CC BY-SA 4.0)'] },
      { title: 'Imaging physics', items: ['Hounsfield 1973, Br J Radiol 46:1016-1022', 'Nyul and Udupa 1999, Magn Reson Med 42:1072-1081', 'Bushberg et al. 2012, Essential Physics of Medical Imaging'] },
      { title: 'Figures', items: ['lessons/01_medical_imaging_data/figures.py'] },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W1_Sources: `These are the sources for the imaging half of the talk. The course authors checked MONAI behaviour against the installed 1.6.1 source. The coordinate conventions come from the DICOM standard and the NIfTI and nibabel documentation, and the datasets are public with their licences listed. The course's figures.py rendered the figures from real output.`,
};
// </notes>
