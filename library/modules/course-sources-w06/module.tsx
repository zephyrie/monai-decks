/**
 * Module course-sources-w06: Sources: 3D segmentation, architectures and training
 *
 * Copied from the MONAI Core course, week 6 (3D segmentation, architectures and training), commit 9083afd by tools/import_course.py. Week names carry the `W6_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W6_Sources: Page = () => (
  <SourcesPage
    week={W6_LESSON.week}
    sub="The course ran the code on these pages with MONAI 1.6.1 and PyTorch 2.14 in October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'networks/nets/unet.py, basic_unet.py, segresnet.py, swin_unetr.py',
          'losses/dice.py (Dice, DiceCE, DiceFocal), losses/tversky.py',
          'metrics/meandice.py (DiceMetric), networks/utils.py (one_hot)',
          'data/dataset.py (CacheDataset caching rule)',
        ],
      },
      {
        title: 'Networks',
        items: [
          'Ronneberger et al. U-Net. MICCAI 2015',
          'Cicek et al. 3D U-Net. MICCAI 2016',
          'Kerfoot et al. Residual U-Net. STACOM 2018',
          'Falk et al. U-Net. Nat Methods 2019',
          'Myronenko. SegResNet. BrainLes 2018',
          'Hatamizadeh et al. Swin UNETR. BrainLes 2021',
          'Tang et al. Swin pretraining. CVPR 2022',
          'Wu and He. Group normalization. ECCV 2018',
        ],
      },
      {
        title: 'Losses, metrics, memory',
        items: [
          'Milletari et al. V-Net (soft Dice). 3DV 2016',
          'Salehi et al. Tversky loss. MLMI 2017',
          'Lin et al. Focal loss. ICCV 2017',
          'Isensee et al. nnU-Net. Nat Methods 2021',
          'Maier-Hein, Reinke et al. Metrics Reloaded 2024',
          'Micikevicius et al. Mixed precision. ICLR 2018',
          'PyTorch docs: AMP, CUDA memory, FAQ',
        ],
      },
      {
        title: 'Data and course',
        items: [
          'Antonelli et al. MSD. Nat Commun 2022 (CC BY-SA 4.0)',
          'Simpson et al. arXiv:1902.09063 (Task04: 195 subjects)',
          'MONAI Core course (not yet published)',
          'segmentation lesson: code, figures, memory runs',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W6_Sources: `Every number on these slides comes from the MONAI Core course's runs on MONAI 1.6.1, or from the sources listed here. The network and loss papers are the originals behind the MONAI classes, and the dataset descriptor by Simpson and colleagues is the source for Task04's 195 subjects. To check an API claim yourself, read the MONAI 1.6.1 source files in the first group.`,
};
// </notes>
