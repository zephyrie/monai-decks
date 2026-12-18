/**
 * Module datasets-caching: Datasets, caching, batches and throughput
 *
 * Copied from the MONAI Core course, week 4 sections 1-3 (pages 3-25, without the exercise chart), commit 9083afd by tools/import_course.py. Week names carry the `W4_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W4_imgPadding from '@assets/course/w04/padding_origin.png';

const W4_S1 = sectionChrome(W4_LESSON.week, 1, W4_SECTIONS[0]);

const W4_S2 = sectionChrome(W4_LESSON.week, 2, W4_SECTIONS[1]);

const W4_S3 = sectionChrome(W4_LESSON.week, 3, W4_SECTIONS[2]);

/** A generic pipeline cut at its first random transform (1680 x 300). */
const W4_CacheCut = () => (
  <svg width={1680} height={300} viewBox="0 0 1680 300" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W4_fadeIn(100)}>
      <SvgNode x={0} y={90} w={300} h={110} title="Load" sub="deterministic" tone="tint" />
      <SvgArrow x1={304} y1={145} x2={356} y2={145} />
      <SvgNode x={360} y={90} w={300} h={110} title="Resample" sub="deterministic" tone="tint" />
      <SvgArrow x1={664} y1={145} x2={716} y2={145} />
      <SvgNode x={720} y={90} w={300} h={110} title="Pad" sub="deterministic" tone="tint" />
    </g>
    <g className="mc-a" style={W4_fadeIn(400)}>
      <SvgArrow x1={1024} y1={145} x2={1116} y2={145} />
      <SvgNode x={1120} y={90} w={260} h={110} title="Random crop" sub="random" tone="blue" />
      <SvgArrow x1={1384} y1={145} x2={1416} y2={145} />
      <SvgNode x={1420} y={90} w={260} h={110} title="Random scale" sub="random" tone="blue" />
    </g>
    <g className="mc-a" style={W4_fadeIn(700)}>
      <line x1={1070} y1={30} x2={1070} y2={262} stroke={C.coral} strokeWidth={4} strokeDasharray="10 8" />
      <text x={1070} y={22} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.coral}>
        cache boundary
      </text>
      <text x={510} y={250} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.tealText}>
        run once, at build time, and kept
      </text>
      <text x={1400} y={250} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.blue}>
        run on every read
      </text>
    </g>
  </svg>
);

/** SmartCacheDataset's window over 12 cases for three epochs, as measured (1680 x 380). */
const W4_SmartWindow = () => {
  const cases = ['001', '003', '004', '006', '007', '008', '011', '014', '015', '017', '019', '020'];
  const windows = [
    [0, 1, 2, 3],
    [1, 2, 3, 4],
    [2, 3, 4, 5],
  ];
  const cw = 124;
  return (
    <svg width={1680} height={380} viewBox="0 0 1680 380" aria-hidden style={{ display: 'block' }}>
      {windows.map((win, e) => (
        <g key={`e${e}`} className="mc-a" style={W4_fadeIn(150 + e * 300)}>
          <text x={0} y={70 + e * 110} fontSize={24} fontWeight={700} fill={C.muted}>
            {`epoch ${e}`}
          </text>
          {cases.map((c, i) => {
            const inWin = win.includes(i);
            const fresh = e > 0 && i === win[win.length - 1];
            return (
              <g key={`${e}-${c}`}>
                <rect
                  x={150 + i * (cw + 6)}
                  y={30 + e * 110}
                  width={cw}
                  height={64}
                  rx={12}
                  fill={inWin ? (fresh ? C.teal : C.light) : C.white}
                  stroke={inWin ? C.tealText : C.rule}
                  strokeWidth={2}
                />
                <text x={150 + i * (cw + 6) + cw / 2} y={72 + e * 110} textAnchor="middle" fontSize={22} fontFamily={MONO} fill={inWin ? C.ink : C.dim}>
                  {c}
                </text>
              </g>
            );
          })}
        </g>
      ))}
      <text x={150} y={372} fontSize={22} fill={C.muted}>
        hippocampus_ case numbers; framed: in RAM this epoch; filled: swapped in by update_cache()
      </text>
    </svg>
  );
};

/** A batch split back into items by decollate_batch (1680 x 420). */
const W4_DecollateDiagram = () => (
  <svg width={1680} height={420} viewBox="0 0 1680 420" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W4_fadeIn(100)}>
      <SvgNode x={0} y={130} w={460} h={150} title="(8, 1, 32, 32, 32)" sub="one MetaTensor, 8 affines" tone="navy" mono />
    </g>
    <g className="mc-a" style={W4_fadeIn(400)}>
      <SvgArrow x1={464} y1={205} x2={656} y2={205} color={C.tealText} />
      <text x={560} y={186} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.tealText}>
        decollate_batch
      </text>
    </g>
    <g className="mc-a" style={W4_fadeIn(700)}>
      <SvgNode x={660} y={0} w={500} h={92} title="item 0: (1, 32, 32, 32)" sub="hippocampus_001, own affine" tone="tint" mono />
      <SvgNode x={660} y={108} w={500} h={92} title="item 1: (1, 32, 32, 32)" sub="hippocampus_001, own affine" tone="tint" mono />
      <SvgNode x={660} y={216} w={500} h={92} title="item 2: (1, 32, 32, 32)" sub="hippocampus_003, own affine" tone="tint" mono />
      <text x={910} y={360} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.muted}>
        ... 8 items
      </text>
    </g>
    <g className="mc-a" style={W4_fadeIn(1000)}>
      <SvgArrow x1={1164} y1={154} x2={1286} y2={154} />
      <SvgNode x={1290} y={60} w={390} h={92} title="Week 5: metrics" sub="one case at a time" />
      <SvgNode x={1290} y={176} w={390} h={92} title="Week 7: saving" sub="one file per case" />
    </g>
  </svg>
);

/** A loader and a training step taking turns, then overlapping (1680 x 330). */
const W4_Overlap = () => {
  const row = (y: number, label: string, blocks: [number, number, 'data' | 'step'][]) => (
    <g>
      <text x={0} y={y + 44} fontSize={24} fontWeight={700} fill={C.ink}>
        {label}
      </text>
      {blocks.map(([x, w, kind], i) => (
        <rect key={`${label}${i}`} x={360 + x} y={y} width={w} height={60} rx={10} fill={kind === 'data' ? C.teal : C.blue} />
      ))}
    </g>
  );
  return (
    <svg width={1680} height={330} viewBox="0 0 1680 330" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={W4_fadeIn(150)}>
        {row(20, 'DataLoader, 0 workers', [
          [0, 200, 'data'],
          [204, 300, 'step'],
          [508, 200, 'data'],
          [712, 300, 'step'],
          [1016, 200, 'data'],
        ])}
      </g>
      <g className="mc-a" style={W4_fadeIn(500)}>
        <text x={0} y={174} fontSize={24} fontWeight={700} fill={C.ink}>
          ThreadDataLoader
        </text>
        <rect x={360} y={130} width={200} height={60} rx={10} fill={C.teal} />
        <rect x={564} y={130} width={300} height={60} rx={10} fill={C.blue} />
        <rect x={868} y={130} width={300} height={60} rx={10} fill={C.blue} />
        <rect x={1172} y={130} width={300} height={60} rx={10} fill={C.blue} />
        <rect x={564} y={200} width={200} height={30} rx={8} fill={C.teal} />
        <rect x={868} y={200} width={200} height={30} rx={8} fill={C.teal} />
        <rect x={1172} y={200} width={200} height={30} rx={8} fill={C.teal} />
      </g>
      <g className="mc-a" style={W4_fadeIn(800)}>
        <rect x={360} y={284} width={36} height={24} rx={6} fill={C.teal} />
        <text x={408} y={304} fontSize={22} fill={C.muted}>
          prepare a batch
        </text>
        <rect x={640} y={284} width={36} height={24} rx={6} fill={C.blue} />
        <text x={688} y={304} fontSize={22} fill={C.muted}>
          training step
        </text>
        <rect x={900} y={290} width={36} height={14} rx={4} fill={C.teal} />
        <text x={948} y={304} fontSize={22} fill={C.muted}>
          next batch, in the background thread
        </text>
      </g>
    </svg>
  );
};

/** What crosses the process boundary for every batch (1680 x 250). */
const W4_ProcessHop = () => (
  <svg width={1680} height={250} viewBox="0 0 1680 250" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W4_fadeIn(100)}>
      <SvgNode x={0} y={40} w={460} h={120} title="Worker process" sub="crops and collates a batch" tone="tint" />
    </g>
    <g className="mc-a" style={W4_fadeIn(400)}>
      <SvgArrow x1={464} y1={100} x2={606} y2={100} color={C.coral} />
      <text x={535} y={80} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.coral}>
        package
      </text>
      <SvgNode x={610} y={40} w={460} h={120} title="A queue" sub="shared-memory handles, bytes" tone="white" />
      <SvgArrow x1={1074} y1={100} x2={1216} y2={100} color={C.coral} />
      <text x={1145} y={80} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.coral}>
        unpickle
      </text>
    </g>
    <g className="mc-a" style={W4_fadeIn(700)}>
      <SvgNode x={1220} y={40} w={460} h={120} title="Main process" sub="the training loop" tone="navy" />
      <text x={840} y={222} textAnchor="middle" fontSize={22} fill={C.muted}>
        per batch: 8 patches plus the arrays in their metadata and applied_operations
      </text>
    </g>
  </svg>
);

const W4_Divider1: Page = () => (
  <SectionDividerPage
    week={W4_LESSON.week}
    n={1}
    total={W4_SECTIONS.length}
    title={W4_SECTIONS[0]}
    sub="Four classes share one interface and differ in what they keep between reads."
    items={['Dataset', 'CacheDataset', 'PersistentDataset', 'SmartCacheDataset', 'Cache boundary', 'Cache cost']}
  />
);

W4_Divider1.transition = bloom;

const W4_FourDatasets: Page = () => (
  <ConceptPage {...W4_S1} eyebrow="The dataset family" title="Four datasets share one interface." sub="A list of items plus a transform. Reading item i runs the transform on item i.">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
      <CkCard kicker="Dataset" title="Keeps nothing." body="Every read runs the whole pipeline: load, resample, pad, crop." accent={C.dim} />
      <CkCard kicker="CacheDataset" title="Deterministic output in RAM." body="Computed once, when the dataset is built. Reads start from it." accent={C.teal} />
      <CkCard kicker="PersistentDataset" title="Deterministic output on disk." body="One file per item, written on the first read; can serve the next session." accent={C.blue} />
      <CkCard kicker="SmartCacheDataset" title="A rotating part in RAM." body="cache_num items at a time; update_cache() swaps some each epoch." accent={C.violet} />
    </div>
    <Callout kicker="Measured by the course on 24 hippocampus cases" title="Dataset: about 0.16 s per pass. CacheDataset: 0.17 s to build, then under 0.01 s." />
  </ConceptPage>
);

const W4_CacheRule: Page = () => (
  <ConceptPage
    {...W4_S1}
    eyebrow="The caching rule"
    title="Caching stops at the first random transform."
    sub="Deterministic: the same output every time. Random: a new output on every call."
  >
    <W4_CacheCut />
    <Bullets
      size={30}
      items={[
        'Steps before the boundary run once and are kept; with random steps after, each read starts from a copy.',
        'From the boundary on, steps run on every read, so each epoch sees new patches.',
        'The order decides what MONAI can cache, so put the random transforms last.',
      ]}
    />
  </ConceptPage>
);

const W4_PredictCached: Page = () => (
  <PredictPage
    {...W4_S1}
    question="Which of these nine transforms run once?"
    file={W4_NB(1)}
    code={`
crop = RandCropByPosNegLabeld(
    KEYS, label_key="label",
    spatial_size=(32, 32, 32),
    pos=1, neg=1, num_samples=2)
augment = [
    RandScaleIntensityd("image", factors=0.1,
                        prob=0.5),
    RandShiftIntensityd("image", offsets=0.1,
                        prob=0.5)]
train_pipeline = Compose(
    [*make_mr_pipeline().transforms, crop, *augment])
`}
    context="make_mr_pipeline() holds Week 2's six steps: load, channel first, RAS, 1 mm, z-score, pad to 48 × 64 × 48. What shape does a cached image have?"
    answer="The first six. Cached: (1, 48, 64, 48)"
    why="Caching stops at RandCropByPosNegLabeld, the first Randomizable transform. The cache holds the padded volume; the crop and both intensity changes run on every read, and a read returns a list of 2 patches."
  />
);

const W4_ThreeEnds: Page = () => (
  <CodePage
    {...W4_S1}
    eyebrow="Ending the cache early"
    title="A lambda or a nested Compose ends it too."
    sub={<><Code>hippo</Code>: the 260 labelled Task04 cases as image and label paths, sorted by name.</>}
    file={W4_NB(1)}
    hl={[6, 8]}
    code={`
prep = [LoadImaged(KEYS), EnsureChannelFirstd(KEYS),
        Orientationd(KEYS, axcodes="RAS"),
        Spacingd(KEYS, pixdim=1.0, mode=("bilinear", "nearest")),
        NormalizeIntensityd("image", nonzero=True, channel_wise=True),
        SpatialPadd(KEYS, spatial_size=(48, 64, 48))]
peek = lambda d: d   # does nothing, but isn't a Transform
lam = Compose([prep[0], peek, *prep[1:], crop])
nested = Compose([Compose(prep), crop])
flat = Compose([*prep, crop])
for pipeline in (lam, nested, flat):
    ds = CacheDataset(hippo[:2], transform=pipeline)
    image = ds._cache[0]["image"]
# lam     caches a MetaTensor (35, 51, 35): the loaded image only
# nested  caches a str: hippocampus_001.nii.gz, the file name only
# flat    caches a MetaTensor (1, 48, 64, 48): all six steps
`}
    explain={[
      ['1-5', <><Code>prep</Code>: load, channel first, RAS, 1 mm, <span style={{ whiteSpace: 'nowrap' }}>z-score</span>, pad, on <Code>KEYS</Code> (image and label). All six are deterministic.</>],
      ['6-7', <>Caching stops at the first callable that isn&apos;t a MONAI <Code>Transform</Code>.</>],
      ['8', <><Code>Compose</Code> is itself <Code>Randomizable</Code>, so a nested one counts as random.</>],
      ['13-15', <>Only the flat list caches all six steps. <Code>crop</Code> is a <Code>RandCropByPosNegLabeld</Code>.</>],
    ]}
    note="Keep the list flat. Unpack an inner Compose with *inner.transforms, or call flatten() on the outer pipeline."
  />
);

const W4_CacheCost: Page = () => (
  <ConceptPage
    {...W4_S1}
    eyebrow="What a cache costs"
    title="A RAM cache must fit in RAM."
    sub="Cached size as float32, computed in the notebook and in figures.py."
    left={
      <div>
        <KV kw={420} k="One hippocampus case (padded)" v="1.18 MB" />
        <KV kw={420} k="All 260 hippocampus cases" v="0.31 GB" />
        <KV kw={420} k="MedNIST, 58,954 images" v="0.97 GB" />
        <KV kw={420} k="41 spleen CTs at 1.5 × 1.5 × 2 mm" v="4.4 GB" />
      </div>
    }
    right={
      <CkCard kicker="When it does not fit" title="Three ways out." accent={C.amber}>
        <div style={{ marginTop: 16 }}>
          <Bullets
            size={28}
            gap={16}
            items={[
              <><Code>cache_rate=0.5</Code>: cache half the items</>,
              <><Code>PersistentDataset</Code>: cache on disk</>,
              <><Code>SmartCacheDataset</Code>: a rotating window</>,
            ]}
          />
        </div>
      </CkCard>
    }
  >
    <Callout kicker="A cache on the GPU" title="Uses GPU memory instead of RAM.">
      The hippocampus cache would take 0.31 GB of the 8 GB of the gpu-8gb profile; the spleen CTs at Week 2's spacing more than half of it.
    </Callout>
  </ConceptPage>
);

const W4_PredictPersistent: Page = () => (
  <PredictPage
    {...W4_S1}
    question="Does read 2 of a PersistentDataset keep an affine?"
    file={W4_NB(1)}
    code={`
print("PersistentDataset, default arguments:")
image = two_reads(PersistentDataset(
    hippo[:3], prep,
    cache_dir=CACHE_ROOT / "defaults"))
`}
    context="Read 1 computes item 0 and writes its file. Read 2 loads the file. Will read 2 still be a MetaTensor with an affine?"
    answer="No. Read 2 is a plain Tensor"
    why="The default track_meta=False stores plain tensors. Every read from the cache, from the second epoch on, has lost the affine, and nothing raises an error."
  />
);

const W4_ThreeTraps: Page = () => (
  <ConceptPage
    {...W4_S1}
    eyebrow="PersistentDataset"
    title="Three defaults that fail silently."
    sub="The course measured these on 3 hippocampus cases with MONAI 1.6.1 and PyTorch 2.14."
  >
    <DataTable
      columns={['Default', 'What happens', 'Evidence']}
      widths={['1fr', '1.6fr', '1.3fr']}
      size={28}
      rows={[
        ['track_meta=False', 'Cached reads are plain tensors, no affine', 'read 2: a Tensor'],
        ['weights_only=True', 'With track_meta=True, the file is refused, deleted and recomputed', '"Corrupt cache file"'],
        ['hash_transform=None', 'The file name ignores the pipeline, so a changed pipeline gets old files', 'mean still 26.91'],
      ]}
    />
    <Callout kicker="Check what the cache returns" title="None of the three raises an error.">
      Read every kind of dataset twice and compare both reads with the uncached pipeline, affine included.
    </Callout>
  </ConceptPage>
);

const W4_Recipe: Page = () => (
  <CodePage
    {...W4_S1}
    eyebrow="PersistentDataset"
    title="A recipe for a cache folder you wrote."
    file={W4_NB(1)}
    hl={[3, 4]}
    code={`
from monai.data import PersistentDataset, pickle_hashing

settings = dict(track_meta=True, weights_only=False,
                hash_transform=pickle_hashing)
no_zscore = prep[:4] + prep[5:]   # prep without the z-score
for steps in (no_zscore, prep):
    ds = PersistentDataset(hippo[:3], Compose(steps),
                           cache_dir="cache/hippo", **settings)
    ds[0]                       # read 1 computes and writes the file
    image = ds[0]["image"]      # read 2 loads the file
    print(type(image).__name__, f"mean {image.mean().item():.2f}")

# no_zscore: MetaTensor mean 26.91
# prep:      MetaTensor mean -0.00
# cache/hippo holds 2 files, one per pipeline
`}
    note="Use weights_only=False only for folders your code wrote. Avoid json_hashing, which for MONAI transforms hashes only the class names."
    explain={[
      ['3', <><Code>track_meta=True</Code> keeps the affine in the file; <Code>weights_only=False</Code> lets torch.load read it back.</>],
      ['4', <><Code>pickle_hashing</Code> puts a hash of the deterministic steps into every file name.</>],
      ['9-10', 'Read 1 computes and writes the file; read 2 loads it.'],
      ['13-15', 'Each pipeline gets its own file, and read 2 keeps its geometry.'],
    ]}
  />
);

const W4_SmartCache: Page = () => (
  <ConceptPage
    {...W4_S1}
    eyebrow="SmartCacheDataset"
    title="A rotating window over the data."
    sub="cache_num=4, replace_rate=0.25, shuffle=False on 12 cases, as printed by the notebook."
    takeaway="Cache the deterministic work, with random transforms after it in one flat list. Then audit what the cache returns."
    takeawayAt="bottom"
  >
    <W4_SmartWindow />
    <div style={{ fontSize: 28, color: C.soft }}>
      Three calls: <Code>start()</Code> once, <Code>update_cache()</Code> after every epoch, <Code>shutdown()</Code> at the end.
    </div>
  </ConceptPage>
);

const W4_Divider2: Page = () => (
  <SectionDividerPage
    week={W4_LESSON.week}
    n={2}
    total={W4_SECTIONS.length}
    title={W4_SECTIONS[1]}
    sub="Collate to train, decollate to look at one case at a time."
    items={['DataLoader', 'list_data_collate', 'num_samples', 'pad_list_data_collate', 'decollate_batch']}
  />
);

W4_Divider2.transition = bloom;

const W4_LoaderAdds: Page = () => (
  <ConceptPage
    {...W4_S2}
    eyebrow="MONAI's DataLoader"
    title="PyTorch's DataLoader with two defaults changed."
    sub="Collating stacks the items of a batch into one tensor per key."
    left={<CkCard kicker="collate_fn" title="list_data_collate" body="Flattens the lists that num_samples makes, then stacks MetaTensors into one batched MetaTensor." accent={C.teal} />}
    right={<CkCard kicker="worker_init_fn" title="A seed per worker" body="Each worker seeds the random transforms differently; with no workers the loader seeds them from PyTorch's generator." accent={C.blue} />}
  >
    <div style={{ fontSize: 28, color: C.soft }}>
      Everything else is PyTorch's: <Code>batch_size</Code>, <Code>shuffle</Code>, <Code>num_workers</Code>, <Code>pin_memory</Code>.
    </div>
    <CkCodeBlock
      w={1680}
      title={W4_NB(2)}
      code={`
loader = DataLoader(Dataset(hippo[:8], transform=train_pipeline), batch_size=4)
print("collate_fn:", loader.collate_fn.__name__)   # collate_fn: list_data_collate
`}
    />
  </ConceptPage>
);

const W4_PredictBatch: Page = () => (
  <PredictPage
    {...W4_S2}
    question="What shape is batch['image']?"
    file={W4_NB(2)}
    code={`
# train_pipeline: 2 patches of 32^3 per volume
loader = DataLoader(
    Dataset(hippo[:8], transform=train_pipeline),
    batch_size=4)
batch = next(iter(loader))
print(tuple(batch["image"].shape))
print(tuple(batch["image"].affine.shape))
`}
    context="And does the batch keep an affine for each patch?"
    answer="(8, 1, 32, 32, 32) and (8, 4, 4)"
    why="list_data_collate flattens the lists first: 4 volumes × 2 patches = 8 items. The batch is still a MetaTensor with one affine per patch, and its metadata lists every patch's source file."
  />
);

const W4_DifferentSizes: Page = () => (
  <ConceptPage
    {...W4_S2}
    eyebrow="Items of different sizes"
    title="A loud error first, then padding."
    sub="Raw hippocampus crops, loaded with a channel axis only: 35 × 51 × 35, 34 × 52 × 35, 36 × 52 × 38, 35 × 52 × 34."
    left={
      <CkCodeBlock
        w={820}
        title={W4_NB(2)}
        code={`
logging.getLogger("dev_collate").disabled = True
try:
    list_data_collate(volumes)
except RuntimeError as error:
    print(str(error).splitlines()[-1])

padded = pad_list_data_collate(
    [raw(item) for item in hippo[:4]])
print(tuple(padded["image"].shape))
# (4, 1, 36, 52, 38)
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Callout kicker="The last line of the error" title="MONAI hint: ... creating your DataLoader with collate_fn=pad_list_data_collate might solve this problem." />
        <Bullets
          size={28}
          gap={14}
          items={['Pads to the largest size, per axis.', 'Records PadListDataCollate.', 'Pads a list it is given in place.', 'That can pad a deterministic cache.']}
        />
      </div>
    }
  />
);

const W4_PaddingOrigin: Page = () => (
  <ConceptPage
    {...W4_S2}
    eyebrow="Padding and the affine"
    title="Padding moves the origin. The anatomy stays put."
    split={1060}
    gap={64}
    left={
      <CkShot
        src={W4_imgPadding}
        w={1060}
        h={578}
        fit="contain"
        dark
        alt="hippocampus_001 coronal slice: label contours before and after padding in voxel indices and in millimetres"
        caption="hippocampus_001, coronal slice: in voxel indices the label moves up one slice; in millimetres the two contours coincide (figures.py)."
      />
    }
    right={
      <div>
        <KV kw={250} k="Before" v="35 × 51 × 35" />
        <KV kw={250} k="After" v="36 × 52 × 38" />
        <KV kw={250} k="Padding, z" v="1 before, 2 after" />
        <KV kw={250} k="Origin z" v="+1 → 0 mm" />
        <KV kw={250} k="Centre, voxels" v="moved 1 on z" />
        <KV kw={250} k="Centre, mm" v="moved 0.0" />
      </div>
    }
  />
);

const W4_Decollate: Page = () => (
  <ConceptPage
    {...W4_S2}
    eyebrow="decollate_batch"
    title="Decollate before per-case work."
    sub="One dictionary per item, each value a MetaTensor with its own affine and metadata. Padding stays."
    takeaway="A MONAI batch is a stack of items that each keep their own metadata. Collate to train; decollate to score one case at a time."
    takeawayAt="bottom"
  >
    <W4_DecollateDiagram />
  </ConceptPage>
);

const W4_Divider3: Page = () => (
  <SectionDividerPage
    week={W4_LESSON.week}
    n={3}
    total={W4_SECTIONS.length}
    title={W4_SECTIONS[2]}
    sub="Measure before you change anything, and check the data did not change."
    items={['Patches per second', 'Workers', 'ThreadDataLoader', 'pin_memory', 'Trade-offs']}
  />
);

W4_Divider3.transition = bloom;

const W4_Measure: Page = () => (
  <CodePage
    {...W4_S3}
    eyebrow="Throughput"
    title="Measure throughput over two epochs."
    sub="Throughput is the number of samples, here patches, a pipeline delivers per second."
    file={W4_NB(3)}
    hl={[4, 8, 9, 10]}
    code={`
def throughput(loader, epochs=2, step_s=0.0):
    rates = []
    for _ in range(epochs):
        n, start = 0, time.perf_counter()
        for batch in loader:
            images = batch["image"].to(device,
                                       non_blocking=True)
            time.sleep(step_s)    # a stand-in step
            n += images.shape[0]
        if device.type == "cuda":
            torch.cuda.synchronize()
        rates.append(n / (time.perf_counter() - start))
    return rates
`}
    explain={[
      ['3', 'At least two epochs, since the first includes start-up and cache building.'],
      ['6-7', 'Move every batch to the device, as training would.'],
      ['8', 'step_s stands in for a training step (used later).'],
      ['10-11', 'GPU work is asynchronous, so wait for it before stopping the clock.'],
    ]}
    note="Setup gives every process one CPU thread (torch.set_num_threads(1)), as DataLoader workers have."
  />
);

const W4_PredictWorkers: Page = () => (
  <PredictPage
    {...W4_S3}
    question="Which is faster in epoch 2, workers or a cache?"
    file={W4_NB(3)}
    code={`
bench("Dataset, 0 workers", plain_bench)
bench(f"Dataset, {W} workers", plain_bench,
      workers=W)
cache_bench = CacheDataset(
    bench_items, train_pipeline,
    num_workers=CACHE_THREADS)
bench("CacheDataset, 0 workers", cache_bench)
bench(f"CacheDataset, {W} workers",
      cache_bench, workers=W)
`}
    context="120 cases, 8 patches per batch, W = 4 (0 on macOS and Windows, where the lines match). Does the cache get faster again with 4 workers?"
    answer="The cache, with 0 workers. Workers slowed it, on the course machine."
    why="Workers help a plain Dataset when there are idle cores. A worker packages every batch, about 110 tensors with the metadata, to send it to the main process; for small cached patches that costs more than the crop."
  />
);

const W4_WorkersAreProcesses: Page = () => (
  <ConceptPage
    {...W4_S3}
    eyebrow="Workers"
    title="Workers are processes."
    sub="Epoch 2, patches per second, gpu-8gb profile, one CPU thread per process (committed run)."
    left={
      <DataTable
        columns={['Configuration', '0 workers', '4 workers']}
        widths={['1.6fr', '1fr', '1fr']}
        mono={[1, 2]}
        rows={[
          ['Dataset', '185', '279'],
          ['CacheDataset', '591', '305'],
        ]}
      />
    }
    right={
      <Bullets
        size={28}
        gap={18}
        items={[
          'Each worker is a process with one CPU thread.',
          'Every tensor crosses in shared memory, by handle.',
          'With metadata, packaging 110 tensors takes 6.7 ms, vs 0.04.',
          'Workers restart each epoch unless persistent_workers=True.',
        ]}
      />
    }
  >
    <W4_ProcessHop />
  </ConceptPage>
);

const W4_ThreadLoader: Page = () => (
  <ConceptPage
    {...W4_S3}
    eyebrow="ThreadDataLoader"
    title="A thread prepares the next batch."
    sub="No extra process, nothing pickled, and it works with tensors already on the GPU."
  >
    <W4_Overlap />
    <div style={{ display: 'flex', gap: 48, alignItems: 'baseline' }}>
      <KV kw={520} k="CacheDataset, 20 ms step, DataLoader" v="229 patches/s" />
      <KV kw={420} k="same, ThreadDataLoader" v="353 patches/s" />
    </div>
    <div style={{ fontSize: 24, color: C.muted }}>Epoch 2, 20 ms per batch of 8, so the ceiling is 400. time.sleep frees Python's lock, which is the best case for a thread.</div>
  </ConceptPage>
);

const W4_ChooseClass: Page = () => (
  <ConceptPage
    {...W4_S3}
    eyebrow="The trade-offs"
    title="Choose by memory, disk and epochs."
    takeaway="Find the slow step before you fix it, measure after every change, and check the output did not change."
    takeawayAt="bottom"
  >
    <DataTable
      columns={['Class', 'RAM', 'Disk', 'Later epochs', 'Metadata']}
      widths={['1.4fr', '1.1fr', '1.1fr', '0.9fr', '1.1fr']}
      size={28}
      rows={[
        ['Dataset', 'none', 'none', 'slow', 'kept'],
        ['CacheDataset', 'all of it', 'none', 'fast', 'kept'],
        ['PersistentDataset', 'none', 'all of it', 'fast', 'with the recipe'],
        ['SmartCacheDataset', 'cache_num items', 'none', 'fast', 'kept'],
      ]}
    />
  </ConceptPage>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: The dataset family and caching
  W4_Divider1: `This section introduces the four dataset classes and the rule that decides what each one can cache. We also cover three PersistentDataset defaults that fail without an error, and a recipe that avoids them. About 20 minutes for this section.`,
  // Four datasets, one interface
  W4_FourDatasets: `All four classes take a list of items, here dictionaries of file paths, and a transform. Reading item i runs the transform on item i. They differ only in what they keep between reads. Dataset keeps nothing. CacheDataset keeps the deterministic output in RAM, PersistentDataset keeps it on disk, and SmartCacheDataset keeps a rotating part of it in RAM.

Use CacheDataset when the cached output fits in RAM, and cache part of it with cache_rate when it almost fits. Use PersistentDataset when it doesn't fit, or when the next session should reuse it. SmartCacheDataset needs only part of the RAM, but then an epoch no longer covers every case. In a plain PyTorch loop, call its start() once, update_cache() before each epoch and shutdown() at the end. Without update_cache() the same items stay cached. In the course's run, one pass over 24 hippocampus cases took about 0.16 seconds without a cache and under a hundredth of a second with one.`,
  // Caching stops at the first random transform
  W4_CacheRule: `A deterministic transform gives the same output every time; a random one gives a new output on every call. CacheDataset runs everything before the first random transform once, when it is built, and keeps the result. Everything from the boundary on runs on every read, so each epoch sees new random patches. When random steps follow, each read starts from a deep copy of the cached item; for a fully deterministic pipeline a read returns the cached object itself, so code that changes it in place changes the cache.`,
  // Predict: which transforms run once
  W4_PredictCached: `Give learners a moment to count. The answer is the first six transforms: Week 2's whole pipeline, including the padding that many people forget. The cache holds each case as a padded 48 by 64 by 48 volume, and a read returns a list of two patches because num_samples is 2.`,
  // A lambda or a nested Compose ends it too
  W4_ThreeEnds: `hippo is the list of the 260 labelled Task04 cases, sorted by name, each a dictionary of image and label paths, and KEYS is image and label. prep is the hippocampus pipeline for this section: load, channel first, RAS orientation, 1 millimetre spacing, a z-score over the non-zero voxels, and padding to 48 by 64 by 48. All six steps are deterministic.

MONAI also stops caching at the first callable that isn't a MONAI Transform, because there's no way to tell that a plain function is deterministic. A Compose inside a Compose counts as random, because Compose is itself Randomizable. So with the lambda the cache holds only the loaded image, and with the nested Compose it holds only the file name, which means every epoch reloads every file. Only the flat list caches all six steps. Keep the list flat by unpacking the inner pipeline's transforms, or call flatten on the outer pipeline, which inlines any nested Compose. Reading ds._cache is only for looking inside; it's an internal attribute.`,
  // A RAM cache must fit in RAM
  W4_CacheCost: `One padded hippocampus case is 1.18 megabytes, so the whole dataset fits in about a third of a gigabyte. MedNIST needs about one gigabyte, and the 41 spleen CTs at Week 2's spacing would need about 4.4 gigabytes before cropping, computed from their headers. When a cache does not fit, cache part of it with cache_rate, move it to disk with PersistentDataset, or rotate it with SmartCacheDataset. A cache on the GPU spends GPU memory instead, and the spleen alone would fill more than half of an 8 gigabyte card.`,
  // Predict: read 2 of a PersistentDataset
  W4_PredictPersistent: `PersistentDataset writes each item's deterministic output to a file the first time it is read. Ask learners whether the second read, which comes from that file, is still a MetaTensor. It is not. With the default track_meta set to False the file stores a plain tensor, so from the second epoch on the affine is gone, without any error.`,
  // Three defaults that fail silently
  W4_ThreeTraps: `These are three PersistentDataset defaults, measured by the course on three hippocampus cases. With the default track_meta False, the cache file stores a plain tensor, so from the second epoch on the affine is gone.

Setting track_meta to True isn't enough on its own. PersistentDataset passes its default weights_only True to torch.load, which refuses the NumPy arrays in that metadata, so MONAI warns that the cache file is corrupt, deletes it and recomputes it on every read.

With the default hash_transform None, the file name ignores the pipeline. If you change the pipeline and reuse the folder, you get the old results. In the course's run, adding a z-score left the mean at 26.9. None of the three raises an error, so read each dataset twice and compare both reads with the uncached pipeline, affine included.`,
  // A recipe for a cache folder you wrote
  W4_Recipe: `The fix is three settings: track_meta True, weights_only False, and hash_transform set to pickle_hashing. weights_only False lets torch.load run code stored in a file, so use it only for cache folders your own code wrote.

The hash covers the deterministic transforms' settings and state, so build the dataset from a fresh pipeline if you want the next session to reuse the files. Avoid json_hashing here. MONAI transforms aren't JSON-serialisable, so it falls back to hashing only the class names, and a 1 millimetre and a 1.5 millimetre pipeline would share files. In the course's run, each pipeline got its own file and read 2 kept its geometry.

The takeaway for this section is to cache the deterministic work, keep the random transforms after it in one flat list, and read the cache back to check what it returns.`,
  // A rotating window over the data
  W4_SmartCache: `SmartCacheDataset keeps cache_num items in RAM and swaps a fraction of them in a background thread before each epoch. With four cases and a replace rate of 0.25, one case changes per epoch, as the notebook printed. It needs start, update_cache after every epoch, and shutdown. The takeaway for the section is to cache the deterministic work, keep random transforms after it in one flat list, and audit what comes out of the cache.`,
  // Divider: Batches that carry metadata
  W4_Divider2: `This section is about batches. We look at what MONAI's DataLoader adds to PyTorch's, how patches from num_samples become a batch, what happens when items differ in size, and how to take a batch apart again. About 12 minutes for this section.`,
  // PyTorch's DataLoader, two defaults changed
  W4_LoaderAdds: `Collating means stacking the items of a batch into one tensor per key. MONAI's DataLoader uses list_data_collate, which understands MetaTensors and the lists that num_samples produces, and a worker_init_fn that gives each worker process its own seed. Everything else, batch size, shuffling, workers and pinning, is plain PyTorch, and the notebook prints the collate function to show the default.`,
  // Predict: what shape is the batch
  W4_PredictBatch: `Ask for both shapes. The common wrong answer is 4 by 1 by 32 cubed, because people forget that every volume gives two patches. list_data_collate flattens the lists first, so the batch holds 8 patches, and it is still a MetaTensor with one affine per patch.`,
  // A loud error first, then padding
  W4_DifferentSizes: `Raw hippocampus crops differ in size, and tensors of different sizes cannot be stacked. This failure raises an error, and the last line of the error is a MONAI hint pointing to pad_list_data_collate. That function pads every item to the largest size on each axis and records the padding. It pads the dictionaries it is given in place, so with a fully deterministic CacheDataset, whose reads are the cached objects, it would pad the cache itself.`,
  // Padding moves the origin, not the anatomy
  W4_PaddingOrigin: `Here is hippocampus_001 before and after padding. In voxel indices the label moves up one slice, because one slice was added before it; in millimetres the two contours coincide, because pad_list_data_collate moved the affine's origin by minus one millimetre. The affine stays correct through the collate function.`,
  // Decollate before per-case work
  W4_Decollate: `decollate_batch turns a batch back into a list of dictionaries, one per item, each with its own affine and metadata. It does not remove padding. Week 5 computes metrics one case at a time and Week 7 saves predictions one case at a time, so both decollate first.`,
  // Divider: Measuring and improving throughput
  W4_Divider3: `This section is about speed, and we measure it instead of guessing. We compare plain and cached datasets, workers and threads, on the same pipeline. About 15 minutes for this section.`,
  // Measure throughput over two epochs
  W4_Measure: `Throughput is the number of patches a pipeline delivers per second. Measure at least two epochs, move every batch to the device as training would, and on a GPU synchronize before you stop the clock. Setup gives every process one CPU thread, as DataLoader workers have, which keeps the comparisons fair and stops tiny operations from fighting over cores on a busy machine.`,
  // Predict: workers or a cache
  W4_PredictWorkers: `Ask learners to commit to an answer for both questions. On the course machine the cached dataset without workers won in epoch 2, and adding workers to it made it slower. On macOS and Windows W is 0, so the worker lines repeat the others. Workers help a plain Dataset when the machine has idle cores, but a worker has to package every batch it makes, metadata included, to send it to the main process.`,
  // Workers are processes
  W4_WorkersAreProcesses: `These are the notebook's numbers from the committed run, with one CPU thread per process. Four workers lifted the plain Dataset from about 185 to 279 patches per second, but cut the cached dataset from 591 to 305. A worker sends every tensor of a batch through shared memory; with its metadata a batch holds about 110 tensors, and packaging it took 6.7 milliseconds against 0.04 for the plain arrays. Workers also restart every epoch unless persistent_workers is set, which saves the start-up but not the packaging.`,
  // A thread prepares the next batch
  W4_ThreadLoader: `A training step takes time too. With a plain loader and no workers, preparing a batch and the step take turns; a ThreadDataLoader prepares the next batch in a background thread while the step runs. With a 20 millisecond stand-in step the thread raised throughput from 229 to 353 patches per second, against a ceiling of 400. The stand-in is time.sleep, which frees Python's lock, so this is the best case; a step that keeps the CPU busy leaves the thread less room.`,
  // Choose by memory, disk and epochs
  W4_ChooseClass: `This table summarises the trade-offs. Dataset costs nothing and is slow every epoch; CacheDataset needs RAM for everything it caches; PersistentDataset needs disk and the recipe to keep the metadata; SmartCacheDataset needs only part of the RAM but an epoch no longer covers every case. The takeaway is to find the slow step first, measure after every change, and check that the output did not change.`,
};
// </notes>
