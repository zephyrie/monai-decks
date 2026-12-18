/**
 * Module volume-c: section dividers, a split example and sources for "401 · Volume C: Data and training".
 *
 * Hand-written for the library. Dividers use the course layer's SectionDividerPage, so they number themselves by
 * their position in the deck. The split example uses only released MONAI and the Python standard library (checked
 * against monai 1.6.1); the Task04 split counts come from the MONAI Core course, week 4 (commit 9083afd).
 */

const VolC_DivData: Page = () => (
  <SectionDividerPage
    week={4}
    n={1}
    title="Datasets and caching"
    sub="Four dataset classes share one interface and differ in what they keep between reads."
    items={['Dataset', 'CacheDataset', 'PersistentDataset', 'SmartCacheDataset', 'Cache boundary', 'Three silent defaults']}
  />
);

VolC_DivData.transition = bloom;

const VolC_DivSplits: Page = () => (
  <SectionDividerPage
    week={4}
    n={2}
    title="Patient-level splits"
    sub="Split once, by patient, and keep the split as a file."
    items={['Leakage', 'Slices vs patients', 'Datalists', 'partition_dataset', 'Statistics', 'Data card']}
  />
);

VolC_DivSplits.transition = bloom;

const VolC_SplitFile: Page = () => (
  <CodePage
    week={4}
    chapter="Patient-level splits"
    eyebrow="Write the split down"
    title="Split by patient, then keep the split as a file."
    sub={<>items: one dict per scan, with <Code>image</Code> and <Code>label</Code> paths and a <Code>patient</Code> ID.</>}
    file="make_split.py"
    hl={[3, 7, 12, 15]}
    code={`
import json
from monai.data import load_decathlon_datalist, partition_dataset
patients = sorted({it["patient"] for it in items})
parts = partition_dataset(patients, ratios=[0.7, 0.15, 0.15],
                          shuffle=True, seed=0)
names = ["training", "validation", "test"]
split = {n: [it for it in items if it["patient"] in p]
         for n, p in zip(names, parts)}
with open("datalist.json", "w") as f:
    json.dump(split, f, indent=1)

lists = [load_decathlon_datalist("datalist.json", data_list_key=n)
         for n in names]
ids = [{it["patient"] for it in lst} for lst in lists]
assert not (ids[0] & ids[1] or ids[0] & ids[2] or ids[1] & ids[2])
`}
    explain={[
      ['3-5', 'Split the sorted patient IDs once, with a fixed seed.'],
      ['7-8', 'Each scan follows its patient. Paths stay relative to the file.'],
      ['9-10', 'The saved file is the split. Check it, share it, train from it again.'],
      ['12-15', 'Load each list the way training will, then check that no patient is in two lists.'],
    ]}
    note="Task04 Hippocampus has no patient IDs. Split its 260 labelled cases by case (182 / 39 / 39) and say that scores may be optimistic."
  />
);

const VolC_DivLoop: Page = () => (
  <SectionDividerPage
    week={5}
    n={3}
    title="The training loop"
    sub="Pick the network and the loss, run two sanity checks, then train and save a checkpoint."
    items={['DenseNet121', 'FocalLoss', 'Loss at init', 'Overfit one batch', 'Mixed precision', 'Checkpoint']}
  />
);

VolC_DivLoop.transition = bloom;

const VolC_DivMetrics: Page = () => (
  <SectionDividerPage
    week={5}
    n={4}
    title="Metrics per class"
    sub="What accuracy hides, and the post transforms that feed MONAI's metrics."
    items={['Accuracy', 'decollate_batch', 'Activations', 'AsDiscrete', 'ROCAUCMetric', 'ConfusionMatrixMetric']}
  />
);

VolC_DivMetrics.transition = bloom;

const VolC_Sources: Page = () => (
  <SourcesPage
    week={5}
    sub="Measured numbers come from the course's runs with MONAI 1.6.1 and PyTorch 2.14, October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'data/dataset.py (Dataset, CacheDataset,',
          '  PersistentDataset, SmartCacheDataset)',
          'data/utils.py (partition_dataset, pickle_hashing)',
          'data/decathlon_datalist.py',
          'transforms/compose.py (Compose, flatten)',
          'networks/nets/densenet.py, resnet.py,',
          '  efficientnet.py',
          'losses/focal_loss.py',
          'transforms/post/array.py (Activations, AsDiscrete)',
          'metrics/rocauc.py, metrics/confusion_matrix.py',
        ],
      },
      {
        title: 'Documentation',
        items: [
          'PyTorch docs: torch.load and weights_only',
          'PyTorch docs: automatic mixed precision',
          'MONAI tutorials: fast_model_training_guide.md',
          'MONAI tutorial: 2d_classification/mednist_tutorial',
          'scikit-learn docs: roc_auc_score (one-vs-rest)',
        ],
      },
      {
        title: 'Papers',
        items: [
          'Yagis et al. Sci Rep 11, 22544 (2021)',
          'Simpson et al. arXiv:1902.09063 (195 subjects)',
          'Antonelli et al. MSD. Nat Commun 2022',
          'Pushkarna et al. Data Cards. ACM FAccT 2022',
          'Gebru et al. Datasheets for Datasets. CACM 2021',
          'Hara et al. 3D CNNs (ResNet defaults). CVPR 2018',
          'Lin et al. Focal loss. ICCV 2017',
          'Karpathy. A recipe for training neural networks. 2019',
        ],
      },
      {
        title: 'Data and measurements',
        items: [
          'MSD Task04 Hippocampus (CC BY-SA 4.0)',
          'MedNIST: B. J. Erickson, Mayo Clinic (CC BY-SA 4.0)',
          'MONAI Core course (unpublished), weeks 4 and 5,',
          '  commit 9083afd: notebooks and figures.py',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: datasets and caching
  VolC_DivData: `This section covers MONAI's dataset classes and the rule that decides how much of a pipeline CacheDataset and PersistentDataset can cache. Then it shows three PersistentDataset defaults that fail without an error, and the settings that fix them. The examples use the Medical Segmentation Decathlon's Task04 hippocampus MR crops. Allow about 9 minutes.`,
  // Divider: patient-level splits
  VolC_DivSplits: `This section is about splitting data so that validation scores mean something. It covers leakage, how quickly a slice-level split leaks, what a datalist file holds, and a complete example that splits by patient and saves the split as a datalist. It ends with statistics that leak across a split and with the data card. It doesn't depend on the caching section. Allow about 9 minutes.`,
  // Split by patient, then keep the split as a file
  VolC_SplitFile: `This is the whole practice in one example. items holds one dictionary per scan: the image and label paths, relative to the datalist, and the patient ID.

Sort the patient IDs and split them once with a fixed seed, so every scan follows its patient. Write the three lists to one JSON file. Then load each list back with load_decathlon_datalist, the way training will, and check that no patient is in two lists. Pass data_list_key by name, because the second positional parameter is is_segmentation.

The file is now the split, and you can check it, share it and train from it again. Task04 Hippocampus has no patient IDs. Its study reports 394 volumes from 195 participants, most likely a left and a right crop per person, although the paper doesn't say so directly. So split Task04's 260 labelled cases by case, 182, 39 and 39, and say that validation and test scores may be optimistic. The course does the same.

load_decathlon_datalist also turns any extra string that names an existing path, relative to the file's folder, into a full path. If your folders are named by patient ID, the patient field comes back as a path, and the overlap check still works.`,
  // Divider: the training loop
  VolC_DivLoop: `This section builds a training loop so that wiring mistakes show up early: pick the network and the loss, run two sanity checks, train with mixed precision, and save a checkpoint that says how the model was made. The example is a 2D DenseNet121 that classifies MedNIST, six classes of 64 by 64 grayscale medical images, with 1,000 training images per class. It assumes the PyTorch training step from Volume A. Allow about 10 minutes.

MedNIST has no patient IDs, so the course splits it by image, with the same number of images per class, after dropping blank frames and exact pixel duplicates. Like Task04's split by case, that can make validation scores optimistic. Say so if someone asks how the example was split.`,
  // Divider: metrics per class
  VolC_DivMetrics: `This section is about measuring the model. It covers what accuracy hides, the post transforms that turn a batch of logits into what MONAI's metrics expect, the metric code, and three mistakes that give a wrong number without an error. The examples use a toy array and synthetic scores for six classes, so they don't need a trained model. Allow about 7 minutes.`,
  // Sources
  VolC_Sources: `Every fact in this talk has a source here. The code on the slides matches the MONAI 1.6.1 source. The measured numbers come from the MONAI Core course's notebooks for weeks 4 and 5, run with MONAI 1.6.1 and PyTorch 2.14. The course isn't published yet. Task04 and MedNIST are both CC BY-SA 4.0.`,
};
// </notes>
