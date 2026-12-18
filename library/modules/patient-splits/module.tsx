/**
 * Module patient-splits: Patient-level splits and data cards
 *
 * Copied from the MONAI Core course, week 4 section 4 and the pipeline recap (pages 26-37), commit 9083afd by tools/import_course.py. Week names carry the `W4_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W4_S4 = sectionChrome(W4_LESSON.week, 4, W4_SECTIONS[3]);

const W4_RC = { week: W4_LESSON.week, chapter: 'Recap · Weeks 1 to 4' };

const W4_WALK = ['From files to the cache', 'From the cache to a batch'];

/** One subject, two crops, a case-level split (1680 x 260). */
const W4_TwoCrops = () => (
  <svg width={1680} height={260} viewBox="0 0 1680 260" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W4_fadeIn(100)}>
      <SvgNode x={0} y={70} w={360} h={120} title="One subject" sub="no ID in the release" tone="navy" />
    </g>
    <g className="mc-a" style={W4_fadeIn(400)}>
      <SvgArrow x1={364} y1={110} x2={556} y2={60} />
      <SvgArrow x1={364} y1={150} x2={556} y2={200} />
      <SvgNode x={560} y={10} w={420} h={100} title="Left crop: case A" sub="a hippocampus_ file" tone="tint" />
      <SvgNode x={560} y={150} w={420} h={100} title="Right crop: case B" sub="another hippocampus_ file" tone="tint" />
    </g>
    <g className="mc-a" style={W4_fadeIn(700)}>
      <SvgArrow x1={984} y1={60} x2={1236} y2={60} />
      <SvgArrow x1={984} y1={200} x2={1236} y2={200} />
      <SvgNode x={1240} y={10} w={440} h={100} title="training" sub="the partner, p ≈ 0.70" tone="teal" />
      <SvgNode x={1240} y={150} w={440} h={100} title="validation" sub="the case we score" tone="blue" />
    </g>
  </svg>
);

const W4_Divider4: Page = () => (
  <SectionDividerPage
    week={W4_LESSON.week}
    n={4}
    total={W4_SECTIONS.length}
    title={W4_SECTIONS[3]}
    sub="Split once, by patient, and write the split down."
    items={['Leakage', 'Slices vs patients', 'Datalists', 'partition_dataset', 'Data card']}
  />
);

W4_Divider4.transition = bloom;

const W4_Leakage: Page = () => (
  <ConceptPage
    {...W4_S4}
    eyebrow="Leakage"
    title="Leakage makes validation scores too good."
    left={
      <Callout kicker="Definition" title="Information from validation or test data reaches training.">
        Two scans of one patient look far more alike than scans of two patients, so a model can score well by recognising the patient.
      </Callout>
    }
    right={
      <CkCard kicker="The unit is the patient" title="These stay on one side:" accent={C.coral}>
        <div style={{ marginTop: 16 }}>
          <Bullets size={28} gap={12} items={['slices and patches', 'scans from other visits', 'augmented copies']} />
        </div>
      </CkCard>
    }
  >
    <CkCodeBlock
      w={1680}
      lang="text"
      title="toy: 10 patients, 5 slices each, split 80/20"
      code={`
split the slices:    patients in both splits: p0, p1, p3, p4, p7
split the patients:  patients in both splits: none (train 8, val 2)
`}
    />
  </ConceptPage>
);

const W4_PredictSlices: Page = () => (
  <PredictPage
    {...W4_S4}
    question="How many cases leak when you split slices 80/20?"
    file={W4_NB(4)}
    code={`
slices = [{"case": item["image"], "z": z}
          for item in hippo
          for z in range(nib.load(item["image"])
                         .shape[2])]
parts = partition_dataset(slices, ratios=[0.8, 0.2],
                          shuffle=True, seed=0)
`}
    context="hippo: the 260 labelled hippocampus volumes, 9,270 axial slices in all, split at random. How many cases end up with slices on both sides?"
    answer="260 of 260"
    why="Each volume has about 36 slices, and all 36 land on one side with a chance of about 0.0003. Yagis et al. (2021) found slice-level splits inflated 2D CNN test accuracy by 29 to 55% on four brain MRI datasets."
  />
);

const W4_NoPatientIds: Page = () => (
  <ConceptPage
    {...W4_S4}
    eyebrow="Task04 Hippocampus"
    title="Task04 has no patient IDs."
    sub="A Decathlon file name identifies a case, not always a patient."
    left={
      <div>
        <KV kw={420} k="Study: volumes, participants" v="394 from 195" />
        <KV kw={420} k="Release: labelled + unlabelled" v="260 + 130 = 390" />
        <KV kw={420} k="dataset.json description" v="Left and right" />
        <KV kw={420} k="Partner crop in training" v="182 / 259 ≈ 0.70" />
      </div>
    }
    right={
      <Callout kicker="What this course does" title="Split by case and say so.">
        Audits use unit="case". Validation and test scores may be optimistic; the course has not measured the effect on Dice. With your own data, split on the patient ID.
      </Callout>
    }
  >
    <W4_TwoCrops />
  </ConceptPage>
);

const W4_Datalists: Page = () => (
  <ConceptPage
    {...W4_S4}
    eyebrow="Decathlon datalists"
    title="A datalist is JSON with relative paths."
    left={
      <CkCodeBlock
        w={820}
        lang="text"
        title="Task04_Hippocampus/dataset.json"
        code={`
{"training": [
   {"image": "./imagesTr/hippocampus_367.nii.gz",
    "label": "./labelsTr/hippocampus_367.nii.gz"},
   ...],
 "test": ["./imagesTs/hippocampus_267.nii.gz",
          ...]}
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <CkNum n="01" title="load_decathlon_datalist" body="Reads one list: data_list_key='training', 'validation' or 'test'." />
        <CkNum n="02" title="base_dir" body="Joined with image and label; the default is the JSON file's folder." />
        <CkNum n="03" title="Not sorted" body="The training list starts with hippocampus_367." />
      </div>
    }
  >
    <Callout kicker="Portable" title="Store relative paths and pass base_dir, so the same file works on every machine." />
  </ConceptPage>
);

const W4_SplitClasses: Page = () => (
  <ConceptPage
    {...W4_S4}
    eyebrow="Dataset classes that split"
    title="Two classes split the data for you."
    sub="Both cache everything when built, so pass cache_rate=0.0 if you only need the lists."
    left={<CkCard kicker="DecathlonDataset" title="Training 208, validation 52" body="Shuffles the labelled cases and keeps val_frac = 0.2 for validation. A case-level split." accent={C.teal} />}
    right={<CkCard kicker="MedNISTDataset" title="47,164 / 5,895 / 5,895" body="Training, validation, test, split by image. No patient IDs, so one patient may be on both sides." accent={C.amber} />}
  >
    <CkCodeBlock
      w={1680}
      title={W4_NB(4)}
      code={`
lists_only = {"cache_rate": 0.0, "progress": False}
dec_train = DecathlonDataset(root, "Task04_Hippocampus", "training", **lists_only)
dec_val = DecathlonDataset(root, "Task04_Hippocampus", "validation", **lists_only)
# Audit: DecathlonDataset sections
#   PASS  no case in two splits  training=208 / validation=52
`}
    />
  </ConceptPage>
);

const W4_PredictPartition: Page = () => (
  <PredictPage
    {...W4_S4}
    question="Which items land in the second part?"
    file={W4_NB(4)}
    code={`
print(partition_dataset(list(range(10)),
                        ratios=[0.8, 0.2]))
`}
    context="partition_dataset cuts a list into parts with the given ratios."
    answer="[8, 9]"
    why="shuffle defaults to False, so the split follows the list order. With shuffle=True it depends on the seed and on the order of the list. Sort the cases first, or better, write the split down."
  />
);

const W4_WriteDown: Page = () => (
  <ConceptPage
    {...W4_S4}
    eyebrow="Write the split down"
    title="Make the split once, then keep it as a file."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <CkNum n="01" title="Sort the cases, split once" body="A fixed seed, on a sorted list." />
        <CkNum n="02" title="Write a datalist" body="training, validation and test lists of relative paths." />
        <CkNum n="03" title="Load each list" body="load_decathlon_datalist(path, data_list_key=..., base_dir=...)." />
        <CkNum n="04" title="Check what you loaded" body="No patient, or case, is in two lists." />
      </div>
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <CkCard kicker="Task04 Hippocampus, split by case" title="182 / 39 / 39 cases" body="hippo: the 260 labelled cases, sorted by case ID. The release has no patient IDs." accent={C.teal} />
        <CkCodeBlock
          w={780}
          title={W4_NB(4)}
          code={`
parts = partition_dataset(
    hippo, ratios=[0.7, 0.15, 0.15],
    shuffle=True, seed=0)
`}
        />
      </div>
    }
  />
);

const W4_Statistics: Page = () => (
  <ConceptPage
    {...W4_S4}
    eyebrow="Statistics"
    title="Statistics come from the training split."
    sub="Splitting the cases is not the only way to leak."
    left={
      <CkCard kicker="Training split only" title="Anything computed across cases" accent={C.coral}>
        <div style={{ marginTop: 16 }}>
          <Bullets size={28} gap={12} items={['a dataset-wide intensity mean', 'a window chosen by looking', 'class weights for a loss']} />
        </div>
      </CkCard>
    }
    right={
      <CkCard kicker="Safe" title="Per-image normalization" body="A z-score per image, like the MR one here, uses that image's own voxels and no other case." accent={C.teal} />
    }
  >
    <Callout kicker="Rule of thumb" title="If a number needs more than one case to compute, compute it on the training split, then apply it unchanged to validation and test." />
  </ConceptPage>
);

const W4_DataCard: Page = () => (
  <ConceptPage
    {...W4_S4}
    eyebrow="The data card"
    title="A data card says what a result can mean."
    sub="Data cards (Pushkarna et al. 2022) are like datasheets (Gebru et al. 2021)."
    takeaway="Split by patient, or by case with the limitation stated. Split once, write it down, then check the split itself."
    takeawayAt="bottom"
  >
    <DataTable
      columns={['Fields', 'What they say']}
      widths={['1.3fr', '1.7fr']}
      size={28}
      rows={[
        ['name, source, licence', 'what it is, how you may use it'],
        ['cohort, acquisition', 'who was scanned, where, and how'],
        ['modality, labels', 'what each label value means'],
        ['split: counts, unit, method', 'how it was divided, and by what'],
        ['preprocessing, known issues', 'what was done, what is uncertain'],
      ]}
    />
  </ConceptPage>
);

const W4_Walk1: Page = () => (
  <CodePage
    {...W4_RC}
    eyebrow="Walkthrough · From file to batch, one more time"
    title="Step 1 · From files to the cache."
    file={W4_NB(1)}
    hl={[3, 4]}
    steps
    rail={{ id: 'walk4', steps: W4_WALK, at: 0 }}
    code={`
crop = RandCropByPosNegLabeld(KEYS, label_key="label",
    spatial_size=(32, 32, 32), pos=1, neg=1, num_samples=2)
train_pipeline = Compose(
    [*make_mr_pipeline().transforms, crop, *augment])
train_cached = CacheDataset(hippo[:4], train_pipeline)

# hippocampus_001 file:   (35, 51, 35) at 1 mm
# after the 6 cached steps: (1, 48, 64, 48), RAS, z-scored
`}
    explain={[
      ['1-2', 'The random crop centres half the patches on hippocampus voxels.'],
      ['3-4', 'One flat list, so the cache boundary sits at the crop.'],
      ['5', 'Load, channel, RAS, 1 mm, z-score and pad run once.'],
      ['7-8', 'The cache holds the padded volume, not patches.'],
    ]}
  />
);

W4_Walk1.transition = morph;

const W4_Walk2: Page = () => (
  <CodePage
    {...W4_RC}
    eyebrow="Walkthrough · From file to batch, one more time"
    title="Step 2 · From the cache to a batch."
    file={W4_NB(2)}
    hl={[1, 2, 3]}
    steps
    rail={{ id: 'walk4', steps: W4_WALK, at: 1 }}
    code={`
loader = DataLoader(train_cached, batch_size=4, shuffle=True)
batch = next(iter(loader))
items = decollate_batch(batch)

# a read:  a list of 2 patches of (1, 32, 32, 32)
# batch:   (8, 1, 32, 32, 32), affines (8, 4, 4)
# items:   8 dictionaries, each with its own affine
`}
    explain={[
      ['1', 'list_data_collate flattens the lists of patches.'],
      ['2', 'The crop and the intensity changes ran just now.'],
      ['3', 'One item per patch again, each with its own affine.'],
      ['5-7', 'Check spacing, label values and splits with audits.'],
    ]}
  />
);

W4_Walk2.transition = morph;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Patient-level splits and the data card
  W4_Divider4: `This section is about splits. We define leakage, show how fast a slice-level split leaks, handle a dataset that has no patient IDs, and write the split down as a file with a data card. About 20 minutes for this section.`,
  // Leakage makes validation scores too good
  W4_Leakage: `Leakage means information from the validation or test data reaches training, so the scores measured on them are too optimistic. In medical imaging the unit that must not cross a split is the patient. Two scans of one patient look far more alike than scans of two patients, so a model can score well by recognising the patient. Slices, patches, other visits and augmented copies of one patient all stay on one side.

The toy at the bottom has ten patients with five slices each and an 80/20 split. Split by slice, five of the ten patients end up on both sides. Split by patient, none do.`,
  // Predict: split slices
  W4_PredictSlices: `Ask the room before you reveal the answer. A common guess is that about a fifth of the cases leak. The answer is all 260, because with about 36 slices per volume the chance that every slice of a case lands on one side is about 0.0003. On such a split, a 2D model's validation slices are neighbours of slices it trained on.

Yagis et al. found that slice-level splits inflated test accuracy by 29 to 55 percent on four brain MRI datasets. A model trained on random labels still scored about 96 percent with a slice split, against the expected 50 with a subject split.`,
  // Task04 has no patient IDs
  W4_NoPatientIds: `Task04 shows that a case is not always a patient, as the diagram at the bottom sketches. The study reports 394 volumes from 195 participants, and the release has 260 labelled plus 130 unlabelled crops of the left and right hippocampus. So most likely each person gave about two crops, one per side, although the paper does not state this directly. With a 70 15 15 split, a validation case's labelled partner is in training with probability about 0.7, so we split by case, say so, and treat the scores as possibly optimistic.`,
  // A datalist is JSON with relative paths
  W4_Datalists: `A Decathlon dataset.json holds a training list of image and label pairs and a test list of images, with paths relative to the file. load_decathlon_datalist reads one list, chosen with data_list_key, and joins the paths with base_dir, which defaults to the JSON file's folder. Store relative paths and the same file works on every machine.

The training list isn't sorted. partition_dataset's result depends on the order of the list it gets, so sort the list, or the patient IDs, before you split it.`,
  // Two classes split the data for you
  W4_SplitClasses: `DecathlonDataset reads the dataset.json, shuffles the labelled cases and keeps 20 percent as its validation section: 208 and 52 cases for Task04. MedNISTDataset splits MedNIST by image, which cannot rule out one patient on both sides. Both cache everything when they are built, so pass cache_rate 0 when you only need the lists, as the notebook does before auditing the two sections.`,
  // Predict: partition_dataset
  W4_PredictPartition: `Ask what the second part holds. It is 8 and 9, because shuffle defaults to False, so partition_dataset follows the order of the list. With shuffle True the split depends on the seed and on the order of the list, so the same call gives a different split on the unsorted dataset.json order than on a sorted list.`,
  // Make the split once, then keep it as a file
  W4_WriteDown: `Make the split once and write it down. Sort the cases, split with a fixed seed, and write a datalist with training, validation and test lists of relative paths. Load each list back with load_decathlon_datalist, passing data_list_key by name, and check that no patient is in two lists. The split then becomes a file you can check and share.

Task04's release has no patient IDs, and the study behind it reports 394 volumes from 195 participants, most likely a left and a right crop per person. So the course splits the 260 labelled cases by case, 182, 39 and 39, and states that validation and test scores may be optimistic.`,
  // Statistics come from the training split
  W4_Statistics: `A split can leak through statistics too. A dataset-wide intensity mean, a window chosen by looking at the data, or class weights for a loss must come from the training split only. A per-image z-score, like the one in the hippocampus pipeline, is safe, because it normalizes each image with that image's own voxels.`,
  // A data card says what a result can mean
  W4_DataCard: `A data card, in the sense of Pushkarna and colleagues, is a short description written next to the data, like a datasheet in the sense of Gebru and colleagues. It records the source and licence, who was scanned and how, what the labels mean, how the data was split and by what unit, the preprocessing, and the known issues.

The takeaway for the section is to split once, by patient, or by case with the limitation stated. Then write the split down and check the split itself.`,
  // Walkthrough step 1: from files to the cache
  W4_Walk1: `Before the checkpoint, let's trace the whole chain once more. The crop is random, so in one flat list the cache boundary sits right before it. Building the CacheDataset runs the six deterministic steps once: hippocampus_001 goes from 35 by 51 by 35 voxels in the file to a padded, z-scored 48 by 64 by 48 volume in RAS.`,
  // Walkthrough step 2: from the cache to a batch
  W4_Walk2: `Every read runs the crop and the intensity changes, giving a list of two patches. The DataLoader's list_data_collate flattens them into a batch of eight patches with eight affines, and decollate_batch gives eight dictionaries back, each with its own geometry. At every step the audits from Weeks 1 to 4 tell you whether the data is still right.`,
};
// </notes>
