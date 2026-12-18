/**
 * Module volume-b: section dividers and sources for "401 · Volume B: Transforms", a 40-minute talk.
 *
 * Hand-written for the library. Dividers use the course layer's SectionDividerPage, which numbers them by their
 * position in the deck. The sources page lists what the kept Volume B pages rely on, from both course weeks.
 */

const VolB_DivWhy: Page = () => (
  <SectionDividerPage
    week={2}
    n={1}
    title="Why preprocess medical images"
    sub="Scans differ in voxel spacing, intensity scale and axis order. A network sees only the array."
    items={['Voxel spacing', 'Hounsfield units', 'MR intensity', 'Three things to fix']}
  />
);

VolB_DivWhy.transition = bloom;

const VolB_DivPipeline: Page = () => (
  <SectionDividerPage
    week={2}
    n={2}
    title="A preprocessing pipeline"
    sub="Dictionary transforms keep image and label on one grid. Some steps fail without an error, so check each one."
    items={['Interpolation mode', 'Dictionary transforms', 'A silent crop', 'CT window', 'MR z-score', 'The CT pipeline']}
  />
);

VolB_DivPipeline.transition = bloom;

const VolB_DivAugment: Page = () => (
  <SectionDividerPage
    week={3}
    n={3}
    title="Augmentation that keeps labels correct"
    sub="An augmentation helps when a real patient could produce the result and every label voxel still names the right tissue."
    items={['Spatial and intensity', 'Defaults to watch', 'Units', 'Padding', 'Contrast', 'Look at draws']}
  />
);

VolB_DivAugment.transition = bloom;

const VolB_DivPatches: Page = () => (
  <SectionDividerPage
    week={3}
    n={4}
    title="Patches, seeds and your own transform"
    sub="Put patches where the organ is, know where random numbers come from, and test the random transforms you write."
    items={['Patch samplers', 'Crop first', 'Random state', 'Seeding', 'Your own transform', 'Tests']}
  />
);

VolB_DivPatches.transition = bloom;

const VolB_Sources: Page = () => (
  <SourcesPage
    week={3}
    sub="Code checked against the MONAI 1.6.1 source. Measurements and figures come from the MONAI Core course, run on 1.6.1."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'monai/transforms/compose.py (Compose, seeding at build)',
          'monai/transforms/spatial/dictionary.py, array.py',
          'monai/transforms/intensity/dictionary.py, array.py',
          'monai/transforms/croppad/dictionary.py',
          'monai/transforms/utility/dictionary.py (EnsureTyped)',
          'monai/transforms/transform.py (Randomizable)',
          'monai/utils/misc.py (set_determinism)',
          'monai/utils/deprecate_utils.py (labels warning)',
          'monai/data/dataloader.py (worker seeding)',
        ],
      },
      {
        title: 'Data',
        items: [
          'Antonelli et al., Nat. Commun. 13, 4128 (2022)',
          'Simpson et al., arXiv:1902.09063 (2019)',
          'Decathlon Task09 spleen, Task04 hippocampus, Task05 prostate',
        ],
      },
      {
        title: 'Window, spacing and sampler',
        items: [
          'Project-MONAI/tutorials: spleen_segmentation_3d.ipynb',
          'Project-MONAI/model-zoo: spleen_ct_segmentation train.json',
          'docs.monai.io/en/stable/transforms.html',
        ],
      },
      {
        title: 'Other references',
        items: [
          'Radiopaedia: Hounsfield unit',
          'Chlap et al., J Med Imaging Radiat Oncol 65, 545 to 563 (2021)',
          'PyTorch docs: Multiprocessing best practices (CUDA)',
          'Python docs: multiprocessing start methods',
          'MONAI Core course, lessons 02 and 03: notebooks, figures.py',
          'Atkinson Hyperlegible and JetBrains Mono, SIL OFL 1.1',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: why preprocess
  VolB_DivWhy: `This section explains why scans need preprocessing before training. Scans from one public dataset already differ in voxel spacing and intensity scale, and scans from different sources also store their axes in different orders. A network sees only the array, so these differences reach it unless the pipeline removes them. Allow about 6 minutes.`,
  // Divider: a preprocessing pipeline
  VolB_DivPipeline: `This section builds a preprocessing pipeline with dictionary transforms. It starts with interpolation modes and Compose, shows a crop that removes the organ without any error, then sets the intensity range for CT and for MR. It ends with the CT pipeline that uses the window and spacing of the MONAI spleen tutorial. Allow about 12 minutes.`,
  // Divider: augmentation
  VolB_DivAugment: `This section covers augmentation. The spleen dataset has 41 labelled scans, few enough for a network to memorise, and augmentation shows it a slightly different version of each case every time. It helps only when the result is a scan a real patient could produce after the same preprocessing, and every label voxel still names the tissue at that voxel. You'll see the two families of transforms, the defaults that break those conditions, and how to look at what a pipeline produces. The code uses KEYS, the image and label keys defined in section 2. Allow about 10 minutes.`,
  // Divider: patches, seeds and your own transform
  VolB_DivPatches: `This section starts with patch sampling, why 3D training uses patches, and how to make sure they show the network enough of a small organ. Then it covers where MONAI's random numbers come from, the parts of a random transform of your own, one question about seeding it, and four checks that test it. The code uses KEYS, the image and label keys defined in section 2, and a 96-cubed spleen patch like the one in section 3. If you present this section on its own, say what both are. Allow about 11 minutes.`,
  // Sources
  VolB_Sources: `Every fact in this talk has a source here. The code on the slides follows the MONAI 1.6.1 source, and the measurements and figures come from the MONAI Core course, which ran them on 1.6.1 with fixed seeds. The window, spacing and sampler settings come from the MONAI spleen tutorial and the Model Zoo spleen bundle.`,
};
// </notes>
