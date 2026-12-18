/**
 * Module inference-evaluation: Sliding window, TTA, inversion, post-processing and metrics
 *
 * Copied from the MONAI Core course, week 7 sections 1-5 (pages 3-41), commit 9083afd by tools/import_course.py. Week names carry the `W7_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W7_imgSeams from '@assets/course/w07/swi_seams.png';
import W7_imgSpread from '@assets/course/w07/tta_spread.png';
import W7_imgInvert from '@assets/course/w07/invert_boundary.png';
import W7_imgOverlay from '@assets/course/w07/overlay_case.png';

const W7_SECTIONS = [
  'Sliding-window inference',
  'Test-time augmentation',
  'Back to the original space and saving',
  'Post-processing masks',
  'Evaluation and error analysis',
];

const W7_S1 = sectionChrome(W7_LESSON.week, 1, W7_SECTIONS[0]);

const W7_S2 = sectionChrome(W7_LESSON.week, 2, W7_SECTIONS[1]);

const W7_S3 = sectionChrome(W7_LESSON.week, 3, W7_SECTIONS[2]);

const W7_S4 = sectionChrome(W7_LESSON.week, 4, W7_SECTIONS[3]);

const W7_S5 = sectionChrome(W7_LESSON.week, 5, W7_SECTIONS[4]);

const W7_fadeIn = (d: number) => ({ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: `${d}ms` });

const W7_NB = `python · MONAI ${COURSE.monai}`;

const W7_Divider1: Page = () => (
  <SectionDividerPage
    week={W7_LESSON.week}
    n={1}
    total={W7_SECTIONS.length}
    title={W7_SECTIONS[0]}
    sub="Run a patch-trained model over a whole volume, and count what it costs."
    items={['sliding_window_inference', 'roi_size and overlap', 'Blending', 'SlidingWindowInferer']}
  />
);

W7_Divider1.transition = bloom;

/** A 96-voxel patch drawn to scale inside the 314 x 314 axial grid of spleen_6 (both in voxels). */
const W7_PatchScale = () => {
  const k = 640 / 314;
  return (
    <svg width={820} height={660} viewBox="0 0 820 660" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={W7_fadeIn(150)}>
        <rect x={20} y={10} width={640} height={640} rx={8} fill={C.light} stroke="#B7DCE8" strokeWidth={3} />
        <text x={340} y={330} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.deep}>
          spleen_6: 314 × 314 × 108
        </text>
        <text x={340} y={370} textAnchor="middle" fontSize={24} fill={C.muted}>
          one axial slice, to scale
        </text>
      </g>
      <g className="mc-a" style={W7_fadeIn(500)}>
        <rect x={20 + 40 * k} y={10 + 40 * k} width={96 * k} height={96 * k} rx={6} fill={C.teal} opacity={0.85} />
        <text x={20 + 88 * k} y={10 + 88 * k + 10} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.white}>
          96³
        </text>
      </g>
    </svg>
  );
};

const W7_PatchesVolume: Page = () => (
  <ConceptPage
    {...W7_S1}
    eyebrow="The problem"
    title="A patch-trained model has to run on whole volumes."
    split={820}
    gap={80}
    left={<W7_PatchScale />}
    right={
      <div>
        <KV kw={330} k="Spleen training patch" v="96 × 96 × 96" />
        <KV kw={330} k="spleen_6, resampled" v="314 × 314 × 108" />
        <KV kw={330} k="Hippocampus patch" v="32 × 32 × 32" />
        <KV kw={330} k="Hippocampus, padded" v="48 × 64 × 48" />
        <div style={{ marginTop: 40 }}>
          <Callout kicker="Sliding-window inference" title="Tile the volume, predict each window, stitch.">
            Each window is roi_size, the region of interest. The output has the input's size.
          </Callout>
        </div>
      </div>
    }
  />
);

/** One axis of 100 voxels tiled by 40-voxel windows at three overlaps (2D toy of the notebook). */
const W7_TileAxis = () => {
  const rows: [string, number[]][] = [
    ['overlap 0 · stride 40', [0, 40, 60]],
    ['overlap 0.25 · stride 30', [0, 30, 60]],
    ['overlap 0.5 · stride 20', [0, 20, 40, 60]],
  ];
  const x0 = 380;
  const u = 11;
  return (
    <svg width={1680} height={470} viewBox="0 0 1680 470" aria-hidden style={{ display: 'block' }}>
      {rows.map(([label, starts], r) => {
        const y = 30 + r * 150;
        return (
          <g key={label} className="mc-a" style={W7_fadeIn(150 + r * 250)}>
            <text x={0} y={y + 50} fontSize={26} fontWeight={700} fill={C.ink}>
              {label}
            </text>
            <rect x={x0} y={y + 60} width={100 * u} height={14} rx={4} fill={C.rule} />
            {starts.map((s, i) => (
              <rect
                key={s}
                x={x0 + s * u}
                y={y + 6 + (i % 2) * 22}
                width={40 * u}
                height={26}
                rx={6}
                fill={r === 0 && i === starts.length - 1 ? C.amber : C.teal}
                opacity={0.8}
              />
            ))}
            <text x={x0 + 100 * u + 30} y={y + 50} fontSize={26} fill={C.tealText} fontWeight={700}>
              {starts.length} windows
            </text>
          </g>
        );
      })}
      <text x={x0} y={462} fontSize={21} fill={C.muted}>
        0 voxels
      </text>
      <text x={x0 + 100 * u} y={462} textAnchor="end" fontSize={21} fill={C.muted}>
        100
      </text>
    </svg>
  );
};

const W7_Tiling: Page = () => (
  <ConceptPage
    {...W7_S1}
    eyebrow="Counting windows"
    title="Windows start every int(roi × (1 − overlap)) voxels."
    sub="One axis of 100 voxels, 40-voxel windows. A window that would pass the edge moves back (amber)."
  >
    <W7_TileAxis />
    <Callout kicker="Per axis">
      windows = ceil((size − roi) / stride) + 1, or 1 when size ≤ roi. Multiply over the axes: 9, 9 and 16 windows in 2D.
    </Callout>
  </ConceptPage>
);

const W7_PredictWindows: Page = () => (
  <PredictPage
    {...W7_S1}
    question="How many windows will run on spleen_6?"
    file={W7_NB}
    code={`
spleen6 = spleen_pre(spleen_items["spleen_6"])
print(tuple(spleen6["image"].shape))
# (1, 314, 314, 108)

predict(counted, spleen6["image"], 96, 0.5)
print(sum(calls), "windows")
`}
    context="roi_size 96, overlap 0.5, so the stride is 48 voxels."
    answer="72 windows"
    why="314 voxels: ceil((314 − 96) / 48) + 1 = 6 per axis, twice. 108 voxels: ceil(12 / 48) + 1 = 2. So 6 × 6 × 2 = 72, in 18 forward passes of 4 windows."
  />
);

const W7_PredictSmall: Page = () => (
  <PredictPage
    {...W7_S1}
    question="What if the windows are 32³ instead of 96³?"
    context={
      <>
        <div>The spleen model was trained on 96³ patches of CT at 1.5 × 1.5 × 2.0 mm.</div>
        <div style={{ marginTop: 22 }}>With 96³ windows its Dice on spleen_6 is 0.970. The course ran the same weights with 32³ windows.</div>
      </>
    }
    answer="Dice drops to 0.097, with 845 windows"
    why="A 32³ window is 4.8 cm across, too little anatomy for the model to recognise the spleen. The code runs and returns a mask of the right size."
  />
);

const W7_SweepTable: Page = () => (
  <ConceptPage
    {...W7_S1}
    eyebrow="Measured on spleen_6, 8 GB GPU cap"
    title="Overlap adds windows but barely changes Dice."
    sub="Bundle weights, sw_batch_size 4. Peak GB is the GPU memory allocated during the call; it varies a little between runs."
  >
    <DataTable
      columns={['roi', 'overlap', 'blending', 'windows', 'Dice', 'peak GB']}
      widths={['0.8fr', '1fr', '1.2fr', '1fr', '1fr', '1fr']}
      mono={[0, 1, 3, 4, 5]}
      size={28}
      rows={[
        ['32', '0.25', 'constant', '845', '0.097', '0.23'],
        ['64', '0.25', 'constant', '98', '0.961', '0.43'],
        ['96', '0.25', 'constant', '50', '0.969', '0.54'],
        ['160', '0.25', 'constant', '9', '0.970', '1.16'],
        ['96', '0', 'constant', '32', '0.970', '0.57'],
        ['96', '0.5', 'constant', '72', '0.970', '0.54'],
        ['96', '0.75', 'constant', '242', '0.970', '0.54'],
        ['96', '0.5', 'gaussian', '72', '0.970', '0.54'],
      ]}
    />
  </ConceptPage>
);

const W7_Seams: Page = () => (
  <ConceptPage
    {...W7_S1}
    eyebrow="Blending"
    title="Blending only changes voxels on the boundary."
    split={700}
    gap={70}
    left={
      <CkShot
        src={W7_imgSeams}
        w={700}
        h={590}
        fit="contain"
        dark
        alt="Axial CT close-up of the spleen with the change in spleen probability between overlap 0 and 0.5 overlaid; the changes sit on the boundary"
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
        <CkNum n="01" title="MONAI averages overlaps" body="mode='constant' weights a window evenly; 'gaussian' weights its centre more." />
        <CkNum n="02" title="Overlap 0 vs 0.5 on spleen_6" body="Largest change 0.51; 565 voxels change class." />
        <CkNum n="03" title="All on the boundary" body="Where p is near 0.5, a window edge can flip a voxel. Dice barely changes." />
      </div>
    }
  />
);

const W7_InfererCode: Page = () => (
  <CodePage
    {...W7_S1}
    eyebrow="SlidingWindowInferer"
    title="Tile the volume, predict each window, stitch."
    file={W7_NB}
    hl={[2, 3, 4, 5]}
    code={`
spleen_infer = SlidingWindowInferer(
    roi_size=(96, 96, 96),   # the training patch size
    sw_batch_size=4,         # windows per forward pass
    overlap=0.5,             # windows start every 48 voxels
    mode="constant")         # or "gaussian"
image = spleen_pre({"image": "imagesTr/spleen_6.nii.gz"})["image"]
with torch.no_grad(), torch.autocast(device.type):
    logits = spleen_infer(image[None].to(device), spleen_net)[0]
print(tuple(image.shape), tuple(logits.shape))
# (1, 314, 314, 108) (2, 314, 314, 108)
`}
    explain={[
      ['2-5', <>The bundle's inference.json uses roi 96, sw_batch_size 4 and overlap 0.5. Engines and bundles take this object.</>],
      ['3', <><Code>sw_batch_size</Code>, <Code>sw_device</Code> and <Code>device</Code> change only memory use and speed.</>],
      ['5', 'Where windows overlap, MONAI averages them. "gaussian" weights each window\'s centre more.'],
      ['6-8', <><Code>spleen_pre</Code> and <Code>spleen_net</Code> are the bundle's preprocessing and its UNet with weights. A MetaTensor in gives a MetaTensor out, on the same grid.</>],
    ]}
  />
);

const W7_InstanceNorm: Page = () => (
  <ConceptPage
    {...W7_S1}
    eyebrow="The hippocampus model"
    title="With instance norm, window size changes the output."
    sub="Instance normalization rescales each window with its own statistics. 39 Week 6 validation cases, gpu-8gb checkpoint."
    left={
      <DataTable
        columns={['Inference', 'Anterior', 'Posterior']}
        widths={['2fr', '1fr', '1fr']}
        mono={[1, 2]}
        rows={[
          ['One whole padded volume (Week 6)', '0.870', '0.855'],
          ['32³ windows, overlap 0.25', '0.884', '0.868'],
        ]}
      />
    }
    split={1000}
    gap={60}
    right={
      <Callout kicker="Choose on validation cases">
        With the cpu checkpoint one class went up and the other stayed level. Report on test cases, once.
      </Callout>
    }
    takeaway="Use a window at least as large as the training patch. Overlap smooths the stitching and adds windows. sw_batch_size and device only change memory and speed."
    takeawayAt="bottom"
  />
);

const W7_Divider2: Page = () => (
  <SectionDividerPage
    week={W7_LESSON.week}
    n={2}
    total={W7_SECTIONS.length}
    title={W7_SECTIONS[1]}
    sub="Average the predictions of augmented copies, and measure whether it helps."
    items={['TestTimeAugmentation', 'Invert each copy', 'Mean and spread']}
  />
);

W7_Divider2.transition = bloom;

const W7_TtaDiagram = () => (
  <svg width={1680} height={520} viewBox="0 0 1680 520" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W7_fadeIn(100)}>
      <SvgNode x={0} y={190} w={250} h={120} title="One image" sub="raw file" tone="tint" />
    </g>
    {[0, 1, 2].map((i) => (
      <g key={i} className="mc-a" style={W7_fadeIn(300 + i * 120)}>
        <SvgNode x={340} y={40 + i * 160} w={300} h={110} title={`Copy ${i + 1}`} sub="random rotation" />
        <SvgNode x={720} y={40 + i * 160} w={250} h={110} title="Model" sub="32³ windows" tone="teal" />
        <SvgNode x={1050} y={40 + i * 160} w={280} h={110} title="Invert" sub="back to the original grid" tone="blue" />
        <SvgArrow x1={250} y1={250} x2={336} y2={95 + i * 160} />
        <SvgArrow x1={640} y1={95 + i * 160} x2={716} y2={95 + i * 160} />
        <SvgArrow x1={970} y1={95 + i * 160} x2={1046} y2={95 + i * 160} />
        <SvgArrow x1={1330} y1={95 + i * 160} x2={1416} y2={250} />
      </g>
    ))}
    <g className="mc-a" style={W7_fadeIn(800)}>
      <SvgNode x={1420} y={150} w={260} h={95} title="Mean" sub="then argmax" tone="navy" />
      <SvgNode x={1420} y={265} w={260} h={95} title="Std" sub="spread map" tone="navy" />
    </g>
  </svg>
);

const W7_TtaPicture: Page = () => (
  <ConceptPage
    {...W7_S2}
    eyebrow="Test-time augmentation (TTA)"
    title="Augment, predict, invert each copy, combine."
    sub="Eight copies here. The spread across copies is a rough map of where the answer is unstable (Wang et al. 2019)."
  >
    <W7_TtaDiagram />
  </ConceptPage>
);

const W7_TtaCode: Page = () => (
  <CodePage
    {...W7_S2}
    eyebrow="monai.data.TestTimeAugmentation"
    title="Four arguments to set correctly for TTA."
    file={W7_NB}
    hl={[4, 8, 9, 14]}
    code={`
def make_tta(random_steps):
    pre = make_mr_pipeline(spatial_size=ckpt["pad_size"],
                           keys=["image"], device=device)
    transform = Compose(list(pre.transforms) + random_steps)
    transform.set_random_state(seed=0)
    return TestTimeAugmentation(
        transform, batch_size=4, inferrer_fn=hippo_probs,
        device=device, orig_key="image",
        nearest_interp=False, progress=False)

rotate = [RandAffined("image", prob=1.0,
                      rotate_range=(0.05, 0.05, 0.05))]
tta = make_tta(rotate)
_, mean, std, _ = tta({"image": path}, num_examples=8)
`}
    explain={[
      ['4', 'The whole pipeline: loading, preprocessing, then the random steps. Each copy is built from the raw file.'],
      ['8', <><Code>orig_key="image"</Code>: with the default "label", TTA only warns and averages copies it never inverted.</>],
      ['9', <><Code>nearest_interp=False</Code>: we invert probabilities, so interpolate them.</>],
      ['14', <>A multiple of <Code>batch_size</Code>. Use mean and std. The mode casts probabilities to integers, and vvc is not Wang's.</>],
    ]}
  />
);

const W7_PredictFlips: Page = () => (
  <PredictPage
    {...W7_S2}
    question="Will flip TTA raise or lower the validation Dice?"
    context={
      <>
        <div>The Week 6 model was trained on random crops only, with no flips and no rotations.</div>
        <div style={{ marginTop: 22 }}>Recipes: small rotations; left-right flips; flips along all three axes. 8 copies, 39 validation cases.</div>
      </>
    }
    answer="Rotations: about the same. Flips: lower. All axes: much lower."
    why="TTA only helps with changes the model already handles. A flip along the anterior-posterior axis puts the head of the hippocampus where the tail should be, so labels 1 and 2 swap (Week 3)."
  />
);

const W7_TtaTable: Page = () => (
  <ConceptPage
    {...W7_S2}
    eyebrow="Measured on the 39 validation cases (gpu-8gb)"
    title="Flips hurt a model trained without them."
    sub="Mean Dice per class with 8 copies per case; TTA costs 8 times the inference."
    left={
      <DataTable
        columns={['Recipe', 'Anterior', 'Posterior']}
        widths={['1.8fr', '1fr', '1fr']}
        mono={[1, 2]}
        rows={[
          ['No TTA', '0.884', '0.868'],
          ['Small rotations', '0.882', '0.865'],
          ['Left-right flips', '0.815', '0.824'],
          ['Flips on all axes', '0.256', '0.286'],
        ]}
      />
    }
    split={1000}
    gap={60}
    right={
      <Callout kicker="Rule" title="Measure TTA against the plain prediction on validation cases.">
        Keep it only when it helps there.
      </Callout>
    }
  />
);

const W7_Spread: Page = () => (
  <ConceptPage
    {...W7_S2}
    eyebrow="The spread map"
    title="The spread map shows where the copies disagree."
    sub="Largest per-class standard deviation across 8 small-rotation copies, with the TTA prediction."
  >
    <CkShot
      src={W7_imgSpread}
      w={1240}
      h={420}
      fit="contain"
      dark
      alt="Standard deviation across eight test-time augmentation copies for one hippocampus test case, high along the boundary and the border between the two labels"
      caption="hippocampus_264 (a validation case), on its own 38 × 51 × 37 grid. A confident mistake has no spread."
    />
    <Takeaway>TTA helps only with augmentations the model already handles.</Takeaway>
  </ConceptPage>
);

const W7_Divider3: Page = () => (
  <SectionDividerPage
    week={W7_LESSON.week}
    n={3}
    total={W7_SECTIONS.length}
    title={W7_SECTIONS[2]}
    sub="Predict on the preprocessing grid; report and save on the scan's own grid."
    items={['Activationsd', 'Invertd', 'AsDiscreted', 'SaveImaged']}
  />
);

W7_Divider3.transition = bloom;

const W7_GridsDiagram = () => (
  <svg width={1680} height={500} viewBox="0 0 1680 500" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W7_fadeIn(100)}>
      <rect x={0} y={40} width={620} height={400} rx={18} fill={C.light} stroke="#B7DCE8" strokeWidth={2} />
      <text x={310} y={110} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.ink}>
        Original grid (the file)
      </text>
      <text x={310} y={180} textAnchor="middle" fontSize={28} fontFamily={MONO} fill={C.deep}>
        512 × 512 × 41
      </text>
      <text x={310} y={230} textAnchor="middle" fontSize={26} fontFamily={MONO} fill={C.muted}>
        0.74 × 0.74 × 5.0 mm
      </text>
      <text x={310} y={320} textAnchor="middle" fontSize={24} fill={C.soft}>
        viewers, other tools,
      </text>
      <text x={310} y={356} textAnchor="middle" fontSize={24} fill={C.soft}>
        the reference label
      </text>
    </g>
    <g className="mc-a" style={W7_fadeIn(400)}>
      <rect x={1060} y={40} width={620} height={400} rx={18} fill={C.navy} />
      <text x={1370} y={110} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.white}>
        Preprocessing grid
      </text>
      <text x={1370} y={180} textAnchor="middle" fontSize={28} fontFamily={MONO} fill={C.teal}>
        255 × 255 × 101
      </text>
      <text x={1370} y={230} textAnchor="middle" fontSize={26} fontFamily={MONO} fill="#8DA2BB">
        1.5 × 1.5 × 2.0 mm, RAS
      </text>
      <text x={1370} y={338} textAnchor="middle" fontSize={24} fill={C.tealSoft}>
        where the model predicts
      </text>
    </g>
    <g className="mc-a" style={W7_fadeIn(700)}>
      <SvgArrow x1={640} y1={170} x2={1040} y2={170} color={C.tealText} width={4} />
      <text x={840} y={150} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.tealText}>
        spleen_pre
      </text>
      <SvgArrow x1={1040} y1={320} x2={640} y2={320} color={C.blue} width={4} />
      <text x={840} y={300} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.blue}>
        Invertd
      </text>
    </g>
  </svg>
);

const W7_TwoGrids: Page = () => (
  <ConceptPage
    {...W7_S3}
    eyebrow="Two grids"
    title="Predict on one grid, report on the other."
    sub="spleen_9 from MSD Task09, before and after the bundle's preprocessing."
  >
    <W7_GridsDiagram />
  </ConceptPage>
);

const W7_PredictShapes: Page = () => (
  <PredictPage
    {...W7_S3}
    question="What shape does pred have after each step?"
    file={W7_NB}
    size={21}
    code={`
# item: spleen_9 after spleen_pre; logits: 2-channel output
out = {"image": item["image"], "pred": logits.float().cpu()}
spleen_steps = [
    Activationsd(keys="pred", softmax=True),
    Invertd(keys="pred", transform=spleen_pre,
            orig_keys="image", nearest_interp=False),
    AsDiscreted(keys="pred", argmax=True),
]
for step in spleen_steps:
    out = step(out)
    print(type(step).__name__, tuple(out["pred"].shape))
`}
    context="spleen_9 is stored as 512 × 512 × 41 voxels at 0.74 × 0.74 × 5.0 mm. spleen_pre resamples it to 1.5 × 1.5 × 2.0 mm."
    answer="(2, 255, 255, 101), then (2, 512, 512, 41), then (1, 512, 512, 41)"
    why="Softmax keeps the preprocessing grid; Invertd undoes the resampling and reorientation; the argmax keeps one channel of labels."
  />
);

const W7_WALK3 = ['Probabilities', 'Invert', 'Labels'];

const W7_ChainCode = `
spleen_steps = [
    Activationsd(keys="pred", softmax=True),
    Invertd(keys="pred", transform=spleen_pre,
            orig_keys="image", nearest_interp=False),
    AsDiscreted(keys="pred", argmax=True),
]
`;

const W7_Chain1: Page = () => (
  <CodePage
    {...W7_S3}
    eyebrow="Walkthrough · the chain from the bundle's inference.json"
    title="Step 1 · Logits to probabilities."
    file={W7_NB}
    hl={[2]}
    rail={{ id: 'chain', steps: W7_WALK3, at: 0 }}
    code={W7_ChainCode}
    explain={[
      ['2', <><Code>Activationsd</Code> is the dictionary form of Week 5's <Code>Activations</Code>.</>],
      ['2', 'Softmax over dimension 0, the class axis of one channel-first sample.'],
    ]}
  />
);

W7_Chain1.transition = morph;

const W7_Chain2: Page = () => (
  <CodePage
    {...W7_S3}
    eyebrow="Walkthrough · the chain from the bundle's inference.json"
    title="Step 2 · Undo the preprocessing."
    file={W7_NB}
    hl={[3, 4]}
    rail={{ id: 'chain', steps: W7_WALK3, at: 1 }}
    code={W7_ChainCode}
    explain={[
      ['3', <><Code>transform</Code> is the same pipeline object that preprocessed the image.</>],
      ['4', <><Code>orig_keys</Code> names the key whose record Invertd reads; a wrong key only warns.</>],
      ['4', <><Code>nearest_interp=False</Code> interpolates the probabilities, as Spacingd did.</>],
    ]}
  />
);

W7_Chain2.transition = morph;

const W7_Chain3: Page = () => (
  <CodePage
    {...W7_S3}
    eyebrow="Walkthrough · the chain from the bundle's inference.json"
    title="Step 3 · Probabilities to labels."
    file={W7_NB}
    hl={[5]}
    rail={{ id: 'chain', steps: W7_WALK3, at: 2 }}
    code={W7_ChainCode}
    explain={[
      ['5', <><Code>AsDiscreted</Code> is the dictionary form of <Code>AsDiscrete</Code>.</>],
      ['5', 'argmax keeps the channel axis: (1, 512, 512, 41), values 0 and 1.'],
    ]}
  />
);

W7_Chain3.transition = morph;

const W7_InvertdReads: Page = () => (
  <ConceptPage
    {...W7_S3}
    eyebrow="What Invertd reads"
    title="Invertd undoes the recorded steps in reverse order."
    left={
      <CkCodeBlock
        w={820}
        title={W7_NB}
        code={`
ops = spleen9["image"].applied_operations
print([op["class"] for op in ops])
# ['Orientation', 'SpatialResample']
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkNum n="01" title="A record per spatial step" body="Each transform logs what it did in applied_operations (Week 2)." />
        <CkNum n="02" title="The same pipeline object" body="Records store the writing object's ID, so a rebuilt, identical Compose raises an error." />
        <CkNum n="03" title="One sample at a time" body="Use decollate_batch first (Week 4)." />
      </div>
    }
  />
);

const W7_InvertFigure: Page = () => (
  <ConceptPage
    {...W7_S3}
    eyebrow="Interpolation"
    title="Invert probabilities, then take the argmax."
    sub="spleen_9, axial close-up on its own 0.74 mm grid. The same model output in two orders."
  >
    <CkShot
      src={W7_imgInvert}
      w={1300}
      h={530}
      fit="contain"
      dark
      alt="Spleen boundary on a CT close-up: smooth when probabilities are inverted before the argmax, stair-stepped when the argmax is inverted with nearest neighbour"
      caption="Left, the bundle's order gives a smooth boundary. Right, a label map resampled with nearest neighbour has steps of about 2 voxels."
    />
  </ConceptPage>
);

const W7_SaveDefaults: Page = () => (
  <ConceptPage
    {...W7_S3}
    eyebrow="SaveImaged"
    title="Change SaveImaged's defaults to save masks."
    sub="It writes the tensor it is given to a NIfTI file, named from the image's metadata."
  >
    <DataTable
      columns={['Argument', 'Default', 'For a mask']}
      widths={['1.2fr', '1.3fr', '2fr']}
      mono={[0, 1]}
      rows={[
        ['output_postfix', '"trans"', '"seg": spleen_9_seg.nii.gz'],
        ['separate_folder', 'True', 'False for one flat folder'],
        ['output_dtype', 'np.float32', 'np.uint8: 4 times smaller'],
        ['print_log', 'True', 'False keeps the output short'],
        ['savepath_in_metadict', 'False', 'True records the path as "saved_to"'],
      ]}
    />
  </ConceptPage>
);

const W7_CheckFile: Page = () => (
  <ConceptPage
    {...W7_S3}
    eyebrow="Audit"
    title="Check the saved file, the one other tools read."
    split={900}
    gap={60}
    left={
      <CkCodeBlock
        w={900}
        size={21}
        title={W7_NB}
        code={`
path = save(out)["pred"].meta["saved_to"]
saved = load(path)
ct = load(spleen_items["spleen_9"]["image"])
audit = Audit(f"the file on disk: {Path(path).name}")
audit.same_grid(saved, ct)
audit.spacing(saved, ct.pixdim.tolist())
audit.orientation(saved, "RAS")
audit.label_values(saved, {0, 1})
`}
      />
    }
    right={
      <CkTerminal
        w={720}
        size={21}
        title="output"
        cmd="audit.report()"
        output={['> PASS  same grid  (512, 512, 41)', '> PASS  spacing  [0.744, 0.744, 5.0]', '> PASS  orientation  RAS', '> PASS  label values  [0, 1]', '> PASS  stored as uint8', '  5/5 checks passed']}
      />
    }
    takeaway="Predict on the preprocessing grid, save on the original grid, and audit the saved file."
    takeawayAt="bottom"
  />
);

const W7_Divider4: Page = () => (
  <SectionDividerPage
    week={W7_LESSON.week}
    n={4}
    total={W7_SECTIONS.length}
    title={W7_SECTIONS[3]}
    sub="Use what we know about anatomy to clean masks, and measure what it changes."
    items={['KeepLargestConnectedComponentd', 'FillHolesd', 'RemoveSmallObjectsd']}
  />
);

W7_Divider4.transition = bloom;

const W7_ErrorShapes = () => (
  <svg width={1680} height={520} viewBox="0 0 1680 520" aria-hidden style={{ display: 'block' }}>
    {[
      { x: 0, t: 'Island', s: 'false positive far away', fix: 'KeepLargestConnectedComponentd' },
      { x: 580, t: 'Hole', s: 'background inside the organ', fix: 'FillHolesd' },
      { x: 1160, t: 'Fragment', s: 'small loose piece', fix: 'RemoveSmallObjectsd' },
    ].map((p, i) => (
      <g key={p.t} className="mc-a" style={W7_fadeIn(150 + i * 220)}>
        <rect x={p.x} y={0} width={520} height={330} rx={18} fill={C.light} stroke="#B7DCE8" strokeWidth={2} />
        <ellipse cx={p.x + 220} cy={170} rx={130} ry={100} fill={C.teal} opacity={0.85} />
        {i === 0 && <circle cx={p.x + 450} cy={70} r={18} fill={C.coral} />}
        {i === 1 && <ellipse cx={p.x + 220} cy={170} rx={34} ry={26} fill={C.light} stroke={C.coral} strokeWidth={4} />}
        {i === 2 && <rect x={p.x + 370} y={240} width={22} height={22} rx={4} fill={C.coral} />}
        <text x={p.x + 260} y={390} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.ink}>
          {p.t}
        </text>
        <text x={p.x + 260} y={430} textAnchor="middle" fontSize={23} fill={C.muted}>
          {p.s}
        </text>
        <text x={p.x + 260} y={482} textAnchor="middle" fontSize={21} fontFamily={MONO} fill={C.tealText}>
          {p.fix}
        </text>
      </g>
    ))}
  </svg>
);

const W7_ErrorsHaveShapes: Page = () => (
  <ConceptPage
    {...W7_S4}
    eyebrow="Post-processing"
    title="Model errors come as islands, holes and fragments."
    sub="A patient has one spleen; each hippocampus is one connected structure. Prior knowledge can remove some errors."
  >
    <W7_ErrorShapes />
  </ConceptPage>
);

/** The 5 x 5 example from KeepLargestConnectedComponent's docstring (applied_labels=[1, 2], connectivity=1). */
const W7_KLCC_IN = [
  [0, 0, 1, 0, 0],
  [0, 2, 1, 1, 1],
  [1, 2, 1, 0, 0],
  [1, 2, 0, 1, 0],
  [2, 2, 0, 0, 2],
];

const W7_KLCC_UNION = [
  [0, 0, 1, 0, 0],
  [0, 2, 1, 1, 1],
  [1, 2, 1, 0, 0],
  [1, 2, 0, 0, 0],
  [2, 2, 0, 0, 0],
];

const W7_KLCC_INDEP = [
  [0, 0, 1, 0, 0],
  [0, 2, 1, 1, 1],
  [0, 2, 1, 0, 0],
  [0, 2, 0, 0, 0],
  [2, 2, 0, 0, 0],
];

const W7_LabelGrid = ({ x, grid, title, d }: { x: number; grid: number[][]; title: string; d: number }) => {
  const cell = 76;
  const fill = (v: number) => (v === 1 ? C.teal : v === 2 ? C.amber : C.white);
  return (
    <g className="mc-a" style={W7_fadeIn(d)}>
      <text x={x + (5 * cell) / 2} y={30} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.ink}>
        {title}
      </text>
      {grid.map((row, r) =>
        row.map((v, c) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static grid
          <g key={`${r}-${c}`}>
            <rect x={x + c * cell} y={60 + r * cell} width={cell - 4} height={cell - 4} rx={8} fill={fill(v)} stroke={C.rule} strokeWidth={2} />
            <text x={x + c * cell + (cell - 4) / 2} y={60 + r * cell + 48} textAnchor="middle" fontSize={26} fontFamily={MONO} fill={v ? C.white : C.dim}>
              {v}
            </text>
          </g>
        )),
      )}
    </g>
  );
};

const W7_KlccGrid: Page = () => (
  <ConceptPage
    {...W7_S4}
    eyebrow="KeepLargestConnectedComponentd"
    title="Keep the largest group of touching voxels."
    sub="The example from MONAI's docstring, with applied_labels=[1, 2] and connectivity=1, which counts face neighbours only."
  >
    <svg width={1680} height={470} viewBox="0 0 1680 470" aria-hidden style={{ display: 'block' }}>
      <W7_LabelGrid x={40} grid={W7_KLCC_IN} title="input" d={100} />
      <W7_LabelGrid x={630} grid={W7_KLCC_UNION} title="independent=False" d={400} />
      <W7_LabelGrid x={1220} grid={W7_KLCC_INDEP} title="independent=True" d={700} />
    </svg>
    <Callout>
      With False, labels 1 and 2 form one structure, so a 1 touching a 2 survives. With True, the default, each label keeps its own largest group.
    </Callout>
  </ConceptPage>
);

const W7_InPlace: Page = () => (
  <CodePage
    {...W7_S4}
    eyebrow="KLCC and FillHolesd on a toy"
    title="These transforms write into their input."
    file={W7_NB}
    hl={[7, 8]}
    code={`
blob = torch.zeros(1, 32, 32, 32)
blob[0, 8:16, 8:16, 8:16] = 1     # the "organ": 512 voxels
blob[0, 12, 12, 12] = 0           # a one-voxel hole
blob[0, 24:26, 24:26, 24:26] = 1  # an 8-voxel island
klcc = KeepLargestConnectedComponentd(keys="pred")
kept = klcc({"pred": blob})["pred"]
print(int(kept.sum()), int(blob.sum()))     # 511 511
filled = FillHolesd(keys="pred")({"pred": kept.clone()})
print(int(filled["pred"].sum()))            # 512
`}
    explain={[
      ['5', <><Code>applied_labels=None</Code> means every non-zero label. Connectivity defaults to full, 26 neighbours.</>],
      ['7', <>519 voxels became 511, and <Code>blob</Code> changed too. Clone before you compare.</>],
      ['8-9', 'FillHolesd fills background enclosed by one label, giving 512.'],
    ]}
  />
);

const W7_SmallObjects: Page = () => (
  <ConceptPage
    {...W7_S4}
    eyebrow="RemoveSmallObjectsd"
    title="Check the units before you remove small objects."
    sub="A two-label toy: label 1 (1,000 voxels) touching label 2 (400 voxels), plus a one-voxel island of each."
    left={
      <DataTable
        columns={['Arguments', 'Label 1', 'Label 2']}
        widths={['2.2fr', '1fr', '1fr']}
        mono={[0, 1, 2]}
        size={24}
        rows={[
          ['min_size=10', '1,001', '401'],
          ['min_size=10, independent_channels=False', '1,000', '400'],
          ['min_size=500', '1,001', '0'],
        ]}
      />
    }
    split={1060}
    gap={60}
    right={
      <Bullets
        size={27}
        gap={20}
        items={['min_size counts voxels, or mm³ with by_measure=True.', 'Default connectivity=1 counts face neighbours.', 'On a map with several labels, each label value is one object.']}
      />
    }
  />
);

const W7_RealCounts: Page = () => (
  <ConceptPage
    {...W7_S4}
    eyebrow="On real predictions"
    title="Check where cleaning should change nothing."
    sub="Connected components of the 39 hippocampus validation predictions, on their own grids."
    left={
      <DataTable
        columns={['Components (label 1, label 2)', 'Cases']}
        widths={['2fr', '1fr']}
        mono={[1]}
        rows={[
          ['1 and 1', '36'],
          ['1 and 2', '1'],
          ['2 and 1', '1'],
          ['3 and 1', '1'],
        ]}
      />
    }
    split={820}
    gap={80}
    right={
      <Callout kicker="KLCC, labels 1 and 2 together" title="Anterior 0.8843 and posterior 0.8685, unchanged.">
        With independent=False the touching labels form one hippocampus. We left it out for the test cases.
      </Callout>
    }
    takeaway="Check post-processing on cases where it should change nothing. Clone tensors before comparing, and measure changes with a distance metric."
    takeawayAt="bottom"
  />
);

const W7_Divider5: Page = () => (
  <SectionDividerPage
    week={W7_LESSON.week}
    n={5}
    total={W7_SECTIONS.length}
    title={W7_SECTIONS[4]}
    sub="Overlap and boundary distances, per case and per class, in millimetres."
    items={['HausdorffDistanceMetric', 'SurfaceDistanceMetric', 'SurfaceDiceMetric', 'blend_images']}
  />
);

W7_Divider5.transition = bloom;

const W7_MetricsTable: Page = () => (
  <ConceptPage
    {...W7_S5}
    eyebrow="Four boundary metrics"
    title="Dice measures overlap; distances measure boundaries."
    sub="Dice = 2 |P ∩ G| / (|P| + |G|). Distances compare the outlines in mm; other tools define them slightly differently."
  >
    <DataTable
      columns={['Metric', 'MONAI', 'Reports']}
      widths={['0.8fr', '2.4fr', '1.8fr']}
      mono={[1]}
      size={28}
      rows={[
        ['HD', 'HausdorffDistanceMetric()', 'the largest distance, both directions'],
        ['HD95', 'HausdorffDistanceMetric(percentile=95)', 'larger of the two 95th percentiles'],
        ['ASD', 'SurfaceDistanceMetric(symmetric=True)', 'mean of both directions, pooled'],
        ['NSD', 'SurfaceDiceMetric(class_thresholds=[tau])', 'boundary fraction within tau mm'],
      ]}
    />
    <Callout kicker="Defaults differ" title="Set percentile, symmetric and class_thresholds yourself, and pass the spacing when you call the metric.">
      Without spacing=(sx, sy, sz), distances come out in voxels. DiceMetric includes the background by default; the distance metrics leave it out.
    </Callout>
  </ConceptPage>
);

const W7_BoundaryDiagram = () => (
  <svg width={1680} height={520} viewBox="0 0 1680 520" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W7_fadeIn(100)}>
      <path d="M180 300 C 180 130, 520 90, 700 190 C 840 270, 800 430, 560 450 C 340 470, 180 420, 180 300 Z" fill="none" stroke={C.tealText} strokeWidth={5} />
      <text x={190} y={120} fontSize={26} fontWeight={700} fill={C.tealText}>
        reference
      </text>
    </g>
    <g className="mc-a" style={W7_fadeIn(350)}>
      <path d="M215 305 C 215 155, 520 125, 690 215 C 815 290, 770 410, 560 425 C 360 440, 215 400, 215 305 Z" fill="none" stroke={C.amber} strokeWidth={5} strokeDasharray="12 8" />
      <circle cx={1010} cy={150} r={26} fill="none" stroke={C.amber} strokeWidth={5} strokeDasharray="12 8" />
      <text x={950} y={110} fontSize={26} fontWeight={700} fill="#9A5B00">
        prediction and island
      </text>
    </g>
    <g className="mc-a" style={W7_fadeIn(650)}>
      <SvgArrow x1={985} y1={168} x2={740} y2={220} color={C.coral} width={4} />
      <text x={1050} y={260} fontSize={26} fill={C.coral} fontWeight={700}>
        HD: the island sets the maximum
      </text>
      <text x={1050} y={330} fontSize={26} fill={C.soft}>
        HD95: 95th percentile, worse direction
      </text>
      <text x={1050} y={400} fontSize={26} fill={C.soft}>
        ASD: mean of both directions
      </text>
      <text x={1050} y={470} fontSize={26} fill={C.soft}>
        NSD: share within the tolerance tau
      </text>
    </g>
  </svg>
);

const W7_Boundaries: Page = () => (
  <ConceptPage
    {...W7_S5}
    eyebrow="Reading the boundaries"
    title="One stray island sets the Hausdorff distance."
    sub="Every boundary point has a distance to the other outline; the metrics summarise those distances differently."
  >
    <W7_BoundaryDiagram />
  </ConceptPage>
);

const W7_ToyMetrics: Page = () => (
  <ConceptPage
    {...W7_S5}
    eyebrow="Worked numbers"
    title="A one-voxel shift and a far island move different metrics."
    sub="A 12³ cube on a 2 × 1 × 1 mm grid as the reference; distances in mm, computed by the MONAI Core course."
  >
    <DataTable
      columns={['Prediction', 'Dice', 'HD', 'HD95', 'ASD', 'NSD 1 mm', 'NSD 2 mm']}
      widths={['1.8fr', '1fr', '1fr', '1fr', '1fr', '1.1fr', '1.1fr']}
      mono={[1, 2, 3, 4, 5, 6]}
      rows={[
        ['Moved 1 voxel (2 mm axis)', '0.917', '2.0', '2.0', '0.62', '0.71', '1.00'],
        ['Far 2³ island', '0.998', '29.4', '0.0', '0.15', '0.99', '0.99'],
        ['Both', '0.915', '29.4', '2.0', '0.77', '0.71', '0.99'],
      ]}
    />
    <Callout>
      The island barely moves Dice or HD95 but raises HD to 29.4 mm. The NSD tolerance decides whether a one-slice shift counts as an error.
    </Callout>
  </ConceptPage>
);

const W7_SpacingPage: Page = () => (
  <ConceptPage
    {...W7_S5}
    eyebrow="Units"
    title="Distances are millimetres along each axis."
    split={900}
    gap={60}
    left={
      <CkCodeBlock
        w={900}
        title={W7_NB}
        code={`
sp = (2.0, 1.0, 1.0)
reference = one_hot(toy_cube(sp)[None], 2)
pred = one_hot(toy_cube(sp, (1, 0, 0))[None], 2)
hd95 = HausdorffDistanceMetric(percentile=95)
hd95(pred, reference, spacing=sp)    # 2.0 mm
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkNum n="01" title="Spacing at call time" body="metric(pred, label, spacing=(sx, sy, sz)), in mm per axis." />
        <CkNum n="02" title="The grid of the masks" body="Report on the original grid, with that grid's spacing." />
        <CkNum n="03" title="A step is not a millimetre" body="One step along the 2 mm axis is 2 mm; along a 1 mm axis, 1 mm." />
      </div>
    }
  />
);

const W7_Defaults: Page = () => (
  <ConceptPage
    {...W7_S5}
    eyebrow="Defaults differ"
    title="Set every metric's defaults on purpose."
  >
    <DataTable
      columns={['Class', 'Default', 'What to know']}
      widths={['1.6fr', '1.6fr', '2fr']}
      mono={[0, 1]}
      size={24}
      rows={[
        ['DiceMetric', 'include_background=True', 'the distance metrics use False'],
        ['HausdorffDistanceMetric', 'percentile=None', 'that is HD; HD95 needs 95'],
        ['SurfaceDistanceMetric', 'symmetric=False', 'directed: prediction to reference'],
        ['SurfaceDiceMetric', 'class_thresholds', 'required: one tau per class'],
      ]}
    />
  </ConceptPage>
);

const W7_PredictEmpty: Page = () => (
  <PredictPage
    {...W7_S5}
    question="One case is empty. What is the mean HD95?"
    file={W7_NB}
    code={`
hd95 = HausdorffDistanceMetric(percentile=95,
                               get_not_nans=True)
hd95(pred, ref, spacing=(2.0, 1.0, 1.0))
# case A: HD95 2.0 mm
# case B: the prediction is empty
mean_hd95, not_nans = hd95.aggregate()
`}
    context="pred and ref hold two one-hot toy cases. Case A is the 12³ cube moved by one voxel; case B predicts nothing."
    answer="2.0 mm, over 1 of 2 cases"
    why="An empty prediction has no boundary: HD95 is NaN, the symmetric ASD is inf, and MONAI only warns. The mean skips NaN; Dice scores the case 0. Count non-finite values per case."
  />
);

const W7_WorstCases: Page = () => (
  <ConceptPage
    {...W7_S5}
    eyebrow="Per case, per class"
    title="Look at the cases before you trust a mean."
    split={900}
    gap={60}
    left={
      <CkShot
        src={W7_imgOverlay}
        w={900}
        h={430}
        fit="contain"
        dark
        alt="Reference and predicted hippocampus labels coloured over an axial MR slice with blend_images"
        caption="blend_images on hippocampus_141, a test case: reference and the hippocampus UNet's prediction."
      />
    }
    right={
      <Bullets
        size={28}
        gap={22}
        items={['Report every case and class.', 'Rank by Dice and by HD95.', 'Overlay the worst cases.', 'Write a hypothesis for each.']}
      />
    }
    takeaway="Report per case and class in mm, count the cases with no score, and read the worst ones."
    takeawayAt="bottom"
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Sliding-window inference
  W7_Divider1: `This section runs a model that was trained on patches over a whole volume. We count windows and measure what overlap and blending change. One setting ruins the prediction without raising an error. About 16 minutes for this section.`,
  // The model saw patches
  W7_PatchesVolume: `The spleen model was trained on 96-voxel cubes, but one resampled CT is 314 by 314 by 108 voxels. Drawn to scale, a patch covers a small corner of one slice. Sliding-window inference tiles the volume with windows, predicts each one and stitches the results into an output of the input's size.`,
  // Tiling
  W7_Tiling: `Windows start every stride voxels, where the stride is the window size times one minus the overlap, rounded down. MONAI moves the last window back so it ends exactly at the edge, which is the amber window here. Per axis that gives the ceiling of size minus roi over stride, plus one, and the total is the product over the axes.`,
  // Predict: windows on spleen_6
  W7_PredictWindows: `Ask learners to work this out before revealing it; most divide 314 by 96 and answer 3 or 4. With a stride of 48 there are 6 windows along each in-plane axis and 2 along the slice axis, so 72. The notebook counts the windows by wrapping the model in a function that records each call.`,
  // Predict: 32 cubed windows
  W7_PredictSmall: `spleen_6 is a Task09 CT, 314 by 314 by 108 voxels after preprocessing. The bundle's own settings, 96-cubed windows, give a Dice of 0.970. Ask what happens with 32-cubed windows before revealing it.

Each window then holds too little anatomy for the model to recognise the spleen, and Dice falls from 0.97 to under 0.1. The code runs without a warning and returns a mask of the right size, so only a metric on cases with known labels shows the problem. Use a window at least as large as the training patch.`,
  // Sweep table
  W7_SweepTable: `Each row runs the bundle's weights on spleen_6 with one setting changed, under the course's 8 GB GPU cap. Windows start every roi times one minus overlap voxels, rounded down, and MONAI moves the last window back so it ends at the edge, so roi 96 with overlap 0.5 runs 6 by 6 by 2, 72 windows. Larger windows also work, because the network is fully convolutional, and they need fewer windows at a higher memory cost per window. Overlap 0.75 runs more than three times the windows of 0.5 for the same Dice, and gaussian blending matches constant here. Overlap and blending change probabilities mostly on the spleen's boundary, where they are near 0.5, so few voxels change class and Dice barely moves.`,
  // Seams
  W7_Seams: `Overlap and blending only change probabilities on the boundary. Between overlap 0 and 0.5 the spleen probability changes by up to 0.51, all of it where the probability is near 0.5 and a window edge can change a voxel's class. 565 voxels change class, which barely moves Dice but shows in the outline.`,
  // SlidingWindowInferer
  W7_InfererCode: `Sliding-window inference tiles the volume with windows of roi_size, runs the model on each window, and stitches the results into an output of the input's size. SlidingWindowInferer holds those settings as one object and calls sliding_window_inference with them. Engines and bundles take their inference settings in this form, and the spleen bundle's inference.json uses roi 96, sw_batch_size 4 and overlap 0.5.

With overlap 0.5, windows start every 48 voxels. Where they overlap, MONAI averages them, evenly in constant mode, or with more weight on each window's centre in gaussian mode. sw_batch_size, sw_device and device change only memory use and speed. spleen_pre is the bundle's preprocessing, which the course rebuilt from its inference.json, and spleen_net is the bundle's UNet with its weights. The input is a MetaTensor, so the output keeps its grid and affine, which inversion needs later.`,
  // Instance norm
  W7_InstanceNorm: `The hippocampus model uses instance normalization, which normalizes each window with its own statistics, so the window size changes the computation itself. Window size is a choice, so we compare on the validation cases. With the gpu-8gb checkpoint 32-cubed windows beat one whole padded volume in both classes, and with the cpu checkpoint one class went up and the other stayed level. We keep the test cases for reporting, once, with the setting chosen here.`,
  // Divider: Test-time augmentation
  W7_Divider2: `This section asks whether averaging over augmented copies improves a prediction. The answer depends on what the model learned, and we will measure it. About 10 minutes for this section.`,
  // TTA in one picture
  W7_TtaPicture: `Test-time augmentation makes several randomly augmented copies of one image, runs the model on each, inverts each augmentation so all predictions are back on the original grid, and combines them. The mean of the probabilities gives the prediction, and the standard deviation gives a spread map. Every random spatial transform must be invertible for this to work.`,
  // TestTimeAugmentation code
  W7_TtaCode: `MONAI's TestTimeAugmentation is in monai.data. It builds each copy from the raw file, so the transform holds the whole pipeline plus the random steps. Set orig_key to image. With the default label, which an inference sample does not have, TTA only warns and averages copies it never inverted. Set nearest_interp to False because we invert probabilities, and use only the mean and the standard deviation it returns. The mode casts probabilities to integers, and vvc is a whole-stack ratio, not the volume variation coefficient of Wang and colleagues.`,
  // Predict: flips
  W7_PredictFlips: `The Week 6 model was trained on random crops only. Ask learners whether flips will help, then reveal: small rotations change almost nothing, left-right flips lower Dice, and flips along all three axes are much worse. An anterior-posterior flip puts the head of the hippocampus where the tail should be, so the model swaps labels 1 and 2. Most crops share one handedness, so even left-right flips show the model mirror images it rarely saw.`,
  // TTA table
  W7_TtaTable: `These are the measured numbers on the 39 validation cases, where we make choices like this one. Rotations stay within about 0.003 of the plain prediction, left-right flips lose about 0.04 to 0.07, and flips on all axes lose more than half the Dice. TTA also costs eight times the inference, so we do not keep it and never score the test cases with it.`,
  // Spread map
  W7_Spread: `The spread is high on the boundary and along the border between the anterior and posterior labels, where small rotations change the answer. It is not an error map, because a confident mistake has no spread at all. The takeaway is that TTA helps only with augmentations the model already handles.`,
  // Divider: Back to the original space
  W7_Divider3: `This section brings predictions back to the scan's own grid and writes them to files other tools can use. The chain comes straight from the spleen bundle's inference configuration. About 14 minutes for this section.`,
  // Two grids
  W7_TwoGrids: `The model predicts on the preprocessing grid, which is reoriented to RAS and resampled to 1.5 by 1.5 by 2 millimetres. A viewer, a downstream tool and the reference label all use the original grid of the file. spleen_pre takes the image one way and Invertd brings the prediction back.`,
  // Predict: shapes after each step
  W7_PredictShapes: `The model predicts on the preprocessing grid. spleen_pre reorients the image to RAS and resamples it to 1.5 by 1.5 by 2 millimetres. Viewers, other tools and the reference label use the file's own grid. This chain, from the bundle's inference configuration, brings the prediction back. Here the case is spleen_9, and out holds its preprocessed image and the inferer's logits, as 32-bit floats on the CPU.

Ask for the three shapes before revealing them. Softmax keeps two channels on the 255 by 255 by 101 preprocessing grid, Invertd returns two channels on the original 512 by 512 by 41 grid, and the argmax keeps one channel of labels. Invertd reads the steps recorded on the image, and each record stores the ID of the transform that wrote it, so it needs the same pipeline object that preprocessed the image. It works on one sample at a time. Its nearest_interp defaults to True, so the bundle sets it to False to interpolate the probabilities.`,
  // Chain step 1
  W7_Chain1: `The chain has three steps before saving, in the order of the bundle's inference configuration. Activationsd is the dictionary form of the Activations transform from Week 5. Its softmax runs over dimension 0, which is the class axis of one channel-first sample.`,
  // Chain step 2
  W7_Chain2: `Invertd undoes the preprocessing on the prediction. It needs the same pipeline object that preprocessed the image, and orig_keys names the key whose record it reads; a wrong key only warns. nearest_interp set to False interpolates the probabilities with the mode Spacingd used.`,
  // Chain step 3
  W7_Chain3: `AsDiscreted is the dictionary form of AsDiscrete. The argmax keeps the channel axis, so the result is one channel of labels with values 0 and 1 on the original grid. That is the mask we save and evaluate.`,
  // What Invertd reads
  W7_InvertdReads: `Every spatial transform records what it did in the image's applied_operations, as in Week 2. For this pipeline only two steps leave a record: Orientation and SpatialResample, which is what Spacingd runs. Each record stores the ID of the transform object that wrote it, so Invertd needs that same pipeline object. A rebuilt, identical Compose raises an error. It works on one sample at a time.`,
  // Invert probabilities, then argmax
  W7_InvertFigure: `This is why the bundle inverts probabilities before the argmax. On the left, Invertd interpolated the probabilities back to the 0.74 millimetre grid and then took the argmax, which gives a smooth boundary. On the right, the course resampled a label map with nearest neighbour, which copies each coarse voxel into about two fine voxels per axis and leaves steps.

The grid also changes the score. Over the nine spleen validation cases the course measured a mean Dice of 0.958 on the 1.5 millimetre grid, close to the bundle's documented 0.961, and 0.966 on each CT's own grid. Say which grid a number was computed on. To save the mask, set SaveImaged's output_dtype to np.uint8, because its default is float32. Then load the saved file and check it against the CT, because other tools only see the file.`,
  // SaveImaged defaults
  W7_SaveDefaults: `SaveImaged writes the tensor it is given to a NIfTI file and names it from the image's metadata. Its defaults suit images: a trans postfix, one folder per case and 32-bit floats. For masks we set the seg postfix, one flat folder and unsigned 8-bit integers, and savepath_in_metadict records where the file went.`,
  // Check the file
  W7_CheckFile: `We reload the saved file and audit it against the CT it belongs to: same grid, spacing, orientation, label values and data type. Other tools only see the file, so we check the file. The takeaway is to predict on the preprocessing grid, save on the original grid, and audit the saved file.`,
  // Divider: Post-processing masks
  W7_Divider4: `This section uses what we know about anatomy to clean predicted masks, and asks what the cleaning changed. Three MONAI transforms do most of the work. About 12 minutes for this section.`,
  // Errors have shapes
  W7_ErrorsHaveShapes: `Model errors come in three shapes: islands far from the organ, holes inside it and small loose fragments. A patient has one spleen and each hippocampus is one structure, so connected-component tools can remove some of these. Each error type has a matching transform.`,
  // KLCC grid
  W7_KlccGrid: `This is the example from MONAI's own docstring, with face connectivity. With independent set to False, the transform treats labels 1 and 2 as one structure, so the 1 that touches a 2 survives. With the default True, each label keeps only its own largest group, and the isolated ones in the left column disappear.`,
  // In place
  W7_InPlace: `On the toy, KeepLargestConnectedComponentd removes the 8-voxel island, from 519 voxels to 511. It also changes the tensor it was given, so blob has 511 voxels afterwards. Clone before you compare. FillHolesd then fills the enclosed background voxel, giving 512.`,
  // Remove small objects
  W7_SmallObjects: `RemoveSmallObjectsd counts min_size in voxels unless by_measure is True, and its default connectivity is faces only. The first row is the surprise. On a single-channel map with several labels it treats each label value as one object, so it removes no island. With independent_channels set to False it finds the real objects, and a min_size above a real structure deletes it.`,
  // Real counts
  W7_RealCounts: `Whether to keep a cleaning step is a choice, so we look at the 39 validation predictions. 36 already have one component per label, and cleaning both labels together leaves the mean Dice of each class unchanged to four decimals, so we do not add it for the test cases. The takeaway is to check where post-processing should change nothing, and measure what it changes with a distance metric, not Dice alone.`,
  // Divider: Evaluation
  W7_Divider5: `This section compares overlap and boundary metrics and shows how a mean can hide a failed case. We finish with per-case tables and overlays. About 15 minutes for this section.`,
  // Metrics table
  W7_MetricsTable: `Dice measures overlap and barely changes for a shifted boundary or a small far island. The distance metrics compare the outlines in millimetres. HD is the largest distance over both directions. For HD95, MONAI takes the 95th percentile of each direction and then the larger of the two. The symmetric ASD is the mean of both directions pooled, and NSD is the fraction of the boundary within a tolerance you choose.

Set the arguments on purpose. HausdorffDistanceMetric gives the maximum unless you set percentile, SurfaceDistanceMetric is directed unless symmetric is True, and SurfaceDiceMetric has no default tolerance. Distances use the spacing you pass at call time, and without it they come out in voxels. Other tools define these metrics slightly differently, so name the tool with the number.`,
  // Boundaries
  W7_Boundaries: `Every point on one boundary has a distance to the other boundary, in each direction. The Hausdorff distance takes the largest, so one stray island sets it. HD95 takes the 95th percentile of each direction and keeps the worse one, the average surface distance takes the mean of both, and the normalized surface Dice counts the share within the tolerance.`,
  // Toy metrics
  W7_ToyMetrics: `The reference is a cube 12 voxels on a side, on a grid of 2 by 1 by 1 millimetre voxels. Moving the prediction by one voxel along the 2 millimetre axis gives Dice 0.917 and an HD95 of 2 millimetres. A far island of 8 voxels leaves Dice and HD95 almost unchanged, because it's under 5% of the boundary, but it raises HD to 29.4 millimetres. NSD at a 1 millimetre tolerance counts the one-slice shift as an error, and at 2 millimetres it doesn't. For reporting, pass the spacing of the original grid, because that's where the masks are compared.`,
  // Spacing
  W7_SpacingPage: `Distance metrics take the voxel spacing at call time, in millimetres per axis of the grid the masks are on. One step along the 2 millimetre axis counts 2 millimetres, one step along a 1 millimetre axis counts 1. Report on the original grid, with that grid's own spacing.`,
  // Defaults
  W7_Defaults: `The defaults differ between these classes, so set them on purpose. DiceMetric includes the background by default while the distance metrics do not, HausdorffDistanceMetric gives the maximum unless you ask for the 95th percentile, and SurfaceDistanceMetric is directed unless symmetric is True. SurfaceDiceMetric has no default tolerance at all.`,
  // Predict: empty prediction
  W7_PredictEmpty: `Ask what the mean will be before revealing it. pred holds two toy cases, the cube moved by one voxel and an empty prediction, and ref holds the reference cube twice. An empty prediction has no boundary, so HD95 is NaN, the symmetric ASD is infinite, and MONAI only warns. The mean skips the NaN and reports 2.0 millimetres over one case, while Dice scores the same case 0. DiceMetric has the opposite trap. A case with an empty reference gets NaN by default and drops out of its mean. Report per case and count every non-finite value, because pandas' isna doesn't count infinity.`,
  // Worst cases
  W7_WorstCases: `Report every metric per case and per class, rank by Dice and by HD95, which can disagree, and look at the worst cases. blend_images colours a label over an image. By default it rescales the label to the range 0 to 1 on each call, so a class's colour depends on which other classes the label holds. The course passed rescale_arrays=False and the label divided by two, so each label keeps its colour, and added a legend. For each of the worst cases, write down a hypothesis for what went wrong, on the slice where that class differs most. The overlay shows the hippocampus UNet's prediction on hippocampus_141, a test case, inverted to the case's own grid.`,
};
// </notes>
