/**
 * Module course-sources-w05: Sources: Networks, losses and metrics, 2D classification
 *
 * Copied from the MONAI Core course, week 5 (Networks, losses and metrics, 2D classification), commit 9083afd by tools/import_course.py. Week names carry the `W5_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W5_Sources: Page = () => (
  <SourcesPage
    week={W5_LESSON.week}
    sub="The course ran the code on these pages with MONAI 1.6.1 and PyTorch 2.14 in October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'networks/nets/densenet.py, resnet.py, efficientnet.py',
          'losses/focal_loss.py (FocalLoss)',
          'metrics/rocauc.py, metrics/confusion_matrix.py',
          'transforms/post/array.py (Activations, AsDiscrete)',
          'data/image_dataset.py (ImageDataset)',
        ],
      },
      {
        title: 'Networks and losses',
        items: [
          'Huang et al. DenseNet. CVPR 2017',
          'He et al. ResNet. CVPR 2016',
          'Hara et al. 3D CNNs (ResNet defaults). CVPR 2018',
          'Tan and Le. EfficientNet. ICML 2019',
          'Lin et al. Focal loss. ICCV 2017',
        ],
      },
      {
        title: 'Training and metrics',
        items: [
          'Karpathy. A recipe for training neural networks. 2019',
          'Micikevicius et al. Mixed precision. ICLR 2018',
          'PyTorch docs: automatic mixed precision; TF32 on Ampere and later',
          'scikit-learn: roc_auc_score (one-vs-rest)',
        ],
      },
      {
        title: 'Data, course and learning research',
        items: [
          'MedNIST: B. J. Erickson, Mayo Clinic (CC BY-SA 4.0)',
          'MONAI tutorial: 2d_classification/mednist_tutorial',
          'Antonelli et al. MSD. Nat Commun 2022 (CC BY-SA 4.0)',
          'Bastani et al. PNAS 2025; Shen and Tamkin, arXiv:2601.20245 (2026)',
          'docs/datasets.md (MedNIST known data issues)',
          'docs/teaching-model.md, learner-kit/prompts.md',
          '05_classification_2d_student.ipynb and figures.py',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W5_Sources: `Every fact on these pages has a source here. The course authors checked the MONAI behaviour against the installed 1.6.1 source, and every number comes from the lesson notebook or its figures script. MedNIST and the Decathlon data are CC BY-SA 4.0.`,
};
// </notes>
