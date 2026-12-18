/**
 * Module augmentation-sampling: Augmentation, randomness and patch sampling
 *
 * Copied from the MONAI Core course, week 3 sections 1-4 (pages 3-31), commit 9083afd by tools/import_course.py. Week names carry the `W3_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W3_imgAugDraws from '@assets/course/w03/aug_draws.png';
import W3_imgElastic from '@assets/course/w03/elastic.png';
import W3_imgHippo from '@assets/course/w03/hippo_centre_classes.png';
import W3_imgIntensity from '@assets/course/w03/intensity_grid.png';
import W3_imgPadding from '@assets/course/w03/padding.png';
import W3_imgSpleen from '@assets/course/w03/spleen_planes.png';
import W3_imgStats from '@assets/course/w03/spleen_patch_stats.png';
import W3_imgToy from '@assets/course/w03/toy_rotate.png';

const W3_S1 = sectionChrome(W3_LESSON.week, 1, W3_SECTIONS[0]);

const W3_S2 = sectionChrome(W3_LESSON.week, 2, W3_SECTIONS[1]);

const W3_S3 = sectionChrome(W3_LESSON.week, 3, W3_SECTIONS[2]);

const W3_S4 = sectionChrome(W3_LESSON.week, 4, W3_SECTIONS[3]);

const W3_SvgLabel = ({
  x,
  y,
  children,
  size = 24,
  anchor = 'middle',
  color = C.muted,
  weight = 400,
  mono = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  color?: string;
  weight?: number;
  mono?: boolean;
}) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color} fontFamily={mono ? MONO : undefined}>
    {children}
  </text>
);

const W3_fadeIn = (delay: number) => ({ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: `${delay}ms` });

/** Spatial vs intensity: which keys each family touches and how. */
const W3_FamiliesDiagram = () => (
  <svg width={1680} height={420} viewBox="0 0 1680 420" aria-hidden style={{ display: 'block' }}>
    <W3_SvgLabel x={0} y={30} anchor="start" size={26} weight={700} color={C.ink}>
      Spatial: both keys, one random draw
    </W3_SvgLabel>
    <W3_SvgLabel x={900} y={30} anchor="start" size={26} weight={700} color={C.ink}>
      Intensity: the image only
    </W3_SvgLabel>
    <g className="mc-a" style={W3_fadeIn(150)}>
      <SvgNode x={0} y={80} w={190} h={96} title='"image"' mono />
      <SvgNode x={0} y={250} w={190} h={96} title='"label"' mono />
      <SvgNode x={280} y={80} w={240} h={266} title="spatial" sub="rotate, scale, deform" tone="teal" />
      <SvgNode x={610} y={80} w={200} h={96} title='"image"' sub="bilinear" mono tone="blue" />
      <SvgNode x={610} y={250} w={200} h={96} title='"label"' sub="nearest" mono tone="teal" />
      <SvgArrow x1={190} y1={128} x2={276} y2={128} />
      <SvgArrow x1={190} y1={298} x2={276} y2={298} />
      <SvgArrow x1={520} y1={128} x2={606} y2={128} />
      <SvgArrow x1={520} y1={298} x2={606} y2={298} />
    </g>
    <g className="mc-a" style={W3_fadeIn(500)}>
      <SvgNode x={900} y={80} w={190} h={96} title='"image"' mono />
      <SvgNode x={900} y={250} w={190} h={96} title='"label"' mono />
      <SvgNode x={1180} y={80} w={240} h={96} title="intensity" sub="noise, contrast" tone="teal" />
      <SvgNode x={1480} y={80} w={200} h={96} title='"image"' sub="new values" mono tone="blue" />
      <SvgNode x={1480} y={250} w={200} h={96} title='"label"' sub="untouched" mono tone="tint" />
      <SvgArrow x1={1090} y1={128} x2={1176} y2={128} />
      <SvgArrow x1={1420} y1={128} x2={1476} y2={128} />
      <SvgArrow x1={1090} y1={298} x2={1476} y2={298} dashed />
    </g>
    <W3_SvgLabel x={410} y={400} size={22}>
      One draw moves image and label together
    </W3_SvgLabel>
    <W3_SvgLabel x={1290} y={400} size={22}>
      Applied to a label it would change class numbers
    </W3_SvgLabel>
  </svg>
);

/** Where a MONAI random transform gets its numbers from. */
const W3_RandomnessDiagram = () => (
  <svg width={1680} height={500} viewBox="0 0 1680 500" aria-hidden style={{ display: 'block' }}>
    <W3_SvgLabel x={260} y={30} size={26} weight={700} color={C.ink}>
      Unseeded
    </W3_SvgLabel>
    <W3_SvgLabel x={840} y={30} size={26} weight={700} color={C.ink}>
      Inside a Compose
    </W3_SvgLabel>
    <W3_SvgLabel x={1420} y={30} size={26} weight={700} color={C.ink}>
      set_random_state
    </W3_SvgLabel>
    <g className="mc-a" style={W3_fadeIn(150)}>
      <SvgNode x={0} y={70} w={160} h={90} title="noise" mono />
      <SvgNode x={180} y={70} w={160} h={90} title="affine" mono />
      <SvgNode x={360} y={70} w={160} h={90} title="crop" mono />
      <SvgArrow x1={80} y1={160} x2={200} y2={286} />
      <SvgArrow x1={260} y1={160} x2={260} y2={286} />
      <SvgArrow x1={440} y1={160} x2={320} y2={286} />
      <SvgNode x={20} y={290} w={480} h={110} title="Randomizable.R" sub="one shared generator, made at import" mono tone="navy" />
      <W3_SvgLabel x={260} y={450} size={22} color={C.coral} weight={700}>
        new numbers in every session
      </W3_SvgLabel>
    </g>
    <g className="mc-a" style={W3_fadeIn(450)}>
      <SvgNode x={600} y={70} w={480} h={90} title="set_determinism(seed=0)" mono tone="tint" />
      <SvgArrow x1={840} y1={160} x2={840} y2={196} />
      <SvgNode x={600} y={200} w={480} h={90} title="Compose([...]) is built" sub="seeds each transform once" tone="teal" />
      <SvgArrow x1={840} y1={290} x2={840} y2={326} />
      <SvgNode x={600} y={330} w={480} h={70} title="each transform gets its own R" />
      <W3_SvgLabel x={840} y={450} size={22} color={C.tealText} weight={700}>
        build the Compose after seeding
      </W3_SvgLabel>
    </g>
    <g className="mc-a" style={W3_fadeIn(750)}>
      <SvgNode x={1180} y={70} w={480} h={90} title="t.set_random_state(seed=0)" mono tone="tint" />
      <SvgArrow x1={1420} y1={160} x2={1420} y2={326} />
      <SvgNode x={1180} y={330} w={480} h={70} title="this transform gets its own R" />
      <W3_SvgLabel x={1420} y={450} size={22} color={C.tealText} weight={700}>
        an outer Compose reseeds it, so seed it last
      </W3_SvgLabel>
    </g>
  </svg>
);

/** One sampler panel: a body outline, an organ, and where its patch centres land. */
const W3_SamplerPanel = ({ x, title, centres, organ2 = false }: { x: number; title: string; centres: [number, number, string][]; organ2?: boolean }) => (
  <g>
    <W3_SvgLabel x={x + 250} y={30} size={26} weight={700} color={C.ink}>
      {title}
    </W3_SvgLabel>
    <rect x={x} y={60} width={500} height={330} rx={18} fill={C.panel} stroke={C.rule} strokeWidth={2} />
    <ellipse cx={x + 250} cy={225} rx={220} ry={140} fill={C.light} stroke="#B7DCE8" strokeWidth={2} />
    <ellipse cx={x + 380} cy={205} rx={50} ry={70} fill={C.amber} opacity={0.75} />
    {organ2 && <ellipse cx={x + 140} cy={245} rx={40} ry={34} fill={C.violet} opacity={0.7} />}
    {centres.map(([cx, cy, color]) => (
      <g key={`${cx}-${cy}`}>
        <rect x={x + cx - 34} y={cy - 34} width={68} height={68} fill="none" stroke={color} strokeWidth={3} rx={4} />
        <circle cx={x + cx} cy={cy} r={6} fill={color} />
      </g>
    ))}
  </g>
);

const W3_SamplersDiagram = () => (
  <svg width={1680} height={440} viewBox="0 0 1680 440" aria-hidden style={{ display: 'block' }}>
    <W3_SvgLabel x={840} y={432} size={22}>
      Amber is the organ, label 1. Violet is a second class, label 2. Squares are patches and dots their centres.
    </W3_SvgLabel>
    <g className="mc-a" style={W3_fadeIn(150)}>
      <W3_SamplerPanel
        x={0}
        title="RandSpatialCropd"
        centres={[
          [80, 110, C.blue],
          [300, 330, C.blue],
          [420, 120, C.blue],
          [160, 300, C.blue],
        ]}
      />
    </g>
    <g className="mc-a" style={W3_fadeIn(450)}>
      <W3_SamplerPanel
        x={590}
        title="RandCropByPosNegLabeld"
        centres={[
          [370, 190, C.tealText],
          [395, 240, C.tealText],
          [150, 200, C.blue],
          [250, 300, C.blue],
        ]}
      />
    </g>
    <g className="mc-a" style={W3_fadeIn(750)}>
      <W3_SamplerPanel
        x={1180}
        organ2
        title="RandCropByLabelClassesd"
        centres={[
          [380, 210, C.tealText],
          [140, 245, '#5B3FC4'],
          [260, 150, C.blue],
          [385, 170, C.tealText],
        ]}
      />
    </g>
  </svg>
);

const W3_Divider1: Page = () => (
  <SectionDividerPage
    week={W3_LESSON.week}
    n={1}
    total={W3_SECTIONS.length}
    title={W3_SECTIONS[0]}
    sub="Small datasets need variation. Every variation must still be a plausible scan with a true label."
    items={['Overfitting', 'Plausibility', 'Spatial vs intensity', 'Interpolated labels']}
  />
);

W3_Divider1.transition = bloom;

const W3_SmallData: Page = () => (
  <ConceptPage
    {...W3_S1}
    eyebrow="Small datasets"
    title="41 labelled CT scans is a small dataset."
    sub="With few examples, a network can memorise the training scans instead of learning the anatomy."
    left={
      <div>
        <KV kw={380} k="Task09 Spleen (CT)" v="41 labelled cases" />
        <KV kw={380} k="Task04 Hippocampus (MR)" v="260 labelled crops" />
        <KV kw={380} k="ImageNet, for comparison" v="1.28 million images" />
        <div style={{ marginTop: 22, fontSize: 22, color: C.muted }}>ImageNet training set: Russakovsky et al., IJCV 2015.</div>
      </div>
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36, paddingTop: 8 }}>
        <CkNum n="01" title="Overfitting" body="Good on the training scans, poor on new ones." />
        <CkNum n="02" title="Augmentation" body="A new, slightly different version of a case each time it is used." />
        <CkNum n="03" title="Done well" body="It shows variation the network will meet in new scans." />
      </div>
    }
  >
    <Callout kicker="Its limit">Augmentation varies existing cases. It cannot show the network anatomy or disease that no training case contains.</Callout>
  </ConceptPage>
);

const W3_TwoRules: Page = () => (
  <ConceptPage {...W3_S1} eyebrow="When augmentation helps" title="Two rules decide whether an augmentation helps.">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
      <CkCard kicker="Rule 1 · Plausibility" title="Could a real scan look like this?" accent={C.blue} h={330}>
        <div style={{ marginTop: 18, fontSize: 26, lineHeight: 1.45, color: C.muted }}>
          Real means after our Week 2 preprocessing. If no real patient could produce it, the network learns something false about patients.
        </div>
      </CkCard>
      <CkCard kicker="Rule 2 · Label meaning" title="Does the label still mean what it meant?" accent={C.teal} h={330}>
        <div style={{ marginTop: 18, fontSize: 26, lineHeight: 1.45, color: C.muted }}>
          Every voxel of the label must still name the tissue at that voxel of the image, with a value from the label set.
        </div>
      </CkCard>
    </div>
    <Callout kicker="This lesson">We check both rules as in Week 2, with audits and by looking at the result.</Callout>
  </ConceptPage>
);

const W3_Families: Page = () => (
  <ConceptPage
    {...W3_S1}
    eyebrow="Two families"
    title="Spatial moves voxels. Intensity changes values."
    sub="A dictionary transform makes one random draw per call and applies it to every key it lists."
  >
    <W3_FamiliesDiagram />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <CkMonoChip>RandRotated</CkMonoChip>
        <CkMonoChip>RandAffined</CkMonoChip>
        <CkMonoChip>Rand3DElasticd</CkMonoChip>
        <CkMonoChip>RandFlipd</CkMonoChip>
        <CkMonoChip>RandRotate90d</CkMonoChip>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <CkMonoChip>RandGaussianNoised</CkMonoChip>
        <CkMonoChip>RandScaleIntensityd</CkMonoChip>
        <CkMonoChip>RandShiftIntensityd</CkMonoChip>
        <CkMonoChip>RandAdjustContrastd</CkMonoChip>
      </div>
    </div>
  </ConceptPage>
);

const W3_PredictToy: Page = () => (
  <PredictPage
    {...W3_S1}
    question="Which values will the rotated toy label hold?"
    file={W3_NB(1)}
    size={21}
    code={`
# toy["label"]: 64 x 64, values 0, 1 and 2 (two organs)
for mode in ["bilinear", ("bilinear", "nearest")]:
    rotation = RandRotated(keys=KEYS, range_x=0.4,
                           prob=1.0, mode=mode)
    label = rotation.set_random_state(seed=0)(toy)["label"]
    print(mode, len(label.unique()), "label values")
    audit = Audit(f"toy label, mode={mode}")
    audit.label_values(label, allowed={0, 1, 2})
    audit.report(raise_on_fail=False)
`}
    context="First the default mode, then one mode per key. And if you round the default result, is the label correct again?"
    answer={
      <>
        default: 124 values, FAIL
        <br />
        rounded: still wrong
        <br />
        nearest: 0, 1, 2, PASS
      </>
    }
    why="Bilinear blends neighbours. Halfway between background at 0 and organ 2 is 1, a real class, so rounding leaves a rim of organ 1 around organ 2."
  />
);

const W3_ToyResult: Page = () => (
  <ConceptPage {...W3_S1} eyebrow="Interpolation, again" title="Rounding cannot repair an interpolated label.">
    <CkShot
      src={W3_imgToy}
      w={1680}
      h={449}
      fit="contain"
      dark
      alt="Toy label before rotation, after a bilinear rotation, the bilinear result rounded with a rim of class 1 circled, and a nearest rotation"
      caption="The notebook's toy after RandRotated(range_x=0.4), seed 0. The circle marks 21 voxels of class 1 next to organ 2 after rounding."
    />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40 }}>
      <CkCard kicker="Default mode" title="124 label values" accent={C.coral} pad={26} />
      <CkCard kicker="Rounded" title="A class that is not there" accent={C.amber} pad={26} />
      <CkCard kicker='mode=("bilinear", "nearest")' title="Exactly 0, 1 and 2" accent={C.teal} pad={26} />
    </div>
  </ConceptPage>
);

const W3_SpleenCase: Page = () => (
  <ConceptPage
    {...W3_S1}
    eyebrow="The real case"
    title="spleen_19, preprocessed by Week 2's pipeline."
    sub="make_ct_pipeline from course_utils.pipelines: RAS, 1.5 x 1.5 x 2.0 mm, CT window to [0, 1]."
    takeaway="An augmentation helps only if the result is a plausible scan whose label still means the same thing. Spatial transforms need both keys and nearest-neighbour for the label. Intensity transforms need the image only."
    takeawayAt="bottom"
  >
    <CkShot
      src={W3_imgSpleen}
      w={1680}
      h={400}
      fit="contain"
      dark
      alt="spleen_19 after preprocessing in three planes, spleen in yellow on the patient's left"
      caption="267 x 251 x 126 voxels, 0.81% of them spleen. audit_pair passes 5 of 5 checks."
    />
  </ConceptPage>
);

const W3_Divider2: Page = () => (
  <SectionDividerPage
    week={W3_LESSON.week}
    n={2}
    total={W3_SECTIONS.length}
    title={W3_SECTIONS[1]}
    sub="The catalogue, the defaults to watch, and how to look at what a pipeline produces."
    items={['prob=0.1', 'Interpolation and padding', 'Elastic', 'Contrast', 'Visual QA']}
  />
);

W3_Divider2.transition = bloom;

const W3_SpatialTable: Page = () => (
  <ConceptPage
    {...W3_S2}
    eyebrow="Spatial transforms"
    title="Spatial transforms and the defaults to watch."
    sub={<>Built-in augmentations default to <Code>prob=0.1</Code>. Pass the probability you mean.</>}
  >
    <DataTable
      columns={['Transform', 'What it does', 'Watch out for']}
      widths={['360px', '1fr', '520px']}
      mono={[0]}
      size={25}
      rows={[
        ['RandFlipd', 'Reverses the voxel order along spatial_axis, where 0 is the first axis after the channel', 'spatial_axis=None reverses every axis'],
        ['RandRotate90d', 'Rotates by k x 90 degrees in the plane of spatial_axes, k from 1 to max_k', 'When it fires, it always rotates'],
        ['RandRotated', 'Rotates by a random angle. range_x=r means uniform(-r, r)', 'Radians, bilinear for every key, border padding'],
        ['RandAffined', 'One random rotation, scaling, shear and shift for all keys', 'Bilinear for every key, reflection padding'],
        ['Rand3DElasticd', 'Smooth random deformation. sigma_range and magnitude_range are required', 'Bilinear and reflection like RandAffined, slow on whole volumes'],
      ]}
    />
  </ConceptPage>
);

const W3_Units: Page = () => (
  <ConceptPage
    {...W3_S2}
    eyebrow="Read the arguments"
    title="Know the unit of every range before you set it."
    split={760}
    gap={80}
    left={
      <div>
        <KV kw={300} k="rotate_range" v="radians per axis" />
        <KV kw={300} k="scale_range" v="0.1 gives 0.9 to 1.1" />
        <KV kw={300} k="one number" v="first axis only" />
        <KV kw={300} k="translate_range" v="voxels" />
        <KV kw={300} k="mode, default" v="bilinear, every key" />
        <KV kw={300} k="padding, default" v="reflection" />
      </div>
    }
    right={
      <div>
        <CkCodeBlock
          w={840}
          size={22}
          title={W3_NB(2)}
          hl={[1, 2]}
          code={`
safe = {"mode": ("bilinear", "nearest"),
        "padding_mode": "zeros"}   # label-safe
RandAffined(keys=KEYS, prob=1.0,
            rotate_range=(0.0, 0.0, 0.35),
            scale_range=(0.15, 0.15, 0.15),
            **safe)
`}
        />
        <div style={{ marginTop: 26, fontSize: 26, lineHeight: 1.45, color: C.muted }}>
          Give tuples, such as <Code>(0.1, 0.1, 0.1)</Code>. MONAI adds 1 to each scale. The last two defaults are the ones to override for labels.
        </div>
      </div>
    }
  />
);

const W3_PredictPadding: Page = () => (
  <PredictPage
    {...W3_S2}
    question="How many spleen voxels after a shift of up to 30 voxels?"
    file={W3_NB(2)}
    size={21}
    code={`
# patch: 96^3 centred on the spleen, 63,578 spleen voxels
safe = {"mode": ("bilinear", "nearest"), "padding_mode": "zeros"}
for name, settings in [("defaults", {}), ("label-safe", safe)]:
    out = RandAffined(keys=KEYS, prob=1.0,
                      translate_range=(30, 30, 0), **settings,
                      device=profile.device,
                      ).set_random_state(seed=1)(patch)
    print(name, len(out["label"].unique()), "label values,",
          int((out["label"] > 0.5).sum()), "spleen voxels")
`}
    context="Outside the patch there are no voxels to sample, so RandAffined fills the gap with padding."
    answer={
      <>
        defaults: 42 values, 89,694
        <br />
        label-safe: 2 values, 63,508
      </>
    }
    why="Reflection padding fills the border with the voxels just inside the edge, reflected outward. The spleen touches the edge, so a second copy appears in image and label."
  />
);

const W3_PaddingFigure: Page = () => (
  <ConceptPage
    {...W3_S2}
    eyebrow="Padding"
    title="Reflection padding copies the spleen into the border."
    sub="Zero padding is not anatomy either, but it adds no organs. The label says background."
  >
    <CkShot
      src={W3_imgPadding}
      w={1680}
      h={560}
      fit="contain"
      dark
      alt="A spleen patch before and after a random shift, with reflection padding showing a second spleen and zero padding showing a black border"
      caption="Axial slice 48 of a 96^3 patch centred on the spleen, spleen outlined. RandAffined(translate_range=(30, 30, 0)), seed 1."
    />
  </ConceptPage>
);

const W3_Elastic: Page = () => (
  <ConceptPage
    {...W3_S2}
    eyebrow="Elastic deformation"
    title="magnitude is not a distance, so measure the shift."
    sub="Rand3DElasticd smooths a random offset per voxel with a Gaussian of width sigma, then scales it."
    split={1180}
    gap={60}
    left={
      <CkShot
        src={W3_imgElastic}
        w={1180}
        h={418}
        fit="contain"
        dark
        alt="A spleen patch with a grid, before deformation, after a gentle elastic deformation and after a rough one with folded tissue"
        caption="magnitude_range (100, 200), seed 0. The grid shows how each setting moves the voxels."
      />
    }
    right={
      <div>
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.14em', color: C.tealText }}>SIGMA 5 TO 8, MEASURED</div>
        <KV kw={210} k="median, x" v="0.72 voxels" />
        <KV kw={210} k="99th pct, x" v="2.95 voxels" />
        <div style={{ marginTop: 24, fontSize: 26, lineHeight: 1.45, color: C.soft }}>
          A gentle, plausible change of shape. With sigma 2 to 3 the tissue folds over itself.
        </div>
      </div>
    }
  />
);

const W3_IntensityTable: Page = () => (
  <ConceptPage
    {...W3_S2}
    eyebrow="Intensity transforms"
    title="Intensity transforms act on the image key only."
    sub="On the [0, 1] CT scale of Week 2, an offset of 0.1 is about 22 HU, because the window is 221 HU wide."
  >
    <DataTable
      columns={['Transform', 'Each draw', 'Watch out for']}
      widths={['440px', '1fr', '480px']}
      mono={[0]}
      size={25}
      rows={[
        ['RandGaussianNoised(std=s)', 'Adds noise whose standard deviation is drawn from 0 to s', 'std is the maximum, not the typical value'],
        ['RandScaleIntensityd(factors=f)', 'Multiplies by 1 plus a factor from -f to f', 'factors is required'],
        ['RandShiftIntensityd(offsets=o)', 'Adds an offset from -o to o', 'offsets is required'],
        ['RandAdjustContrastd(gamma=g)', 'Applies a gamma curve to the min-max rescaled image', 'The default gamma (0.5, 4.5) is strong'],
      ]}
    />
  </ConceptPage>
);

const W3_IntensityFigure: Page = () => (
  <ConceptPage
    {...W3_S2}
    eyebrow="Contrast"
    title="The default contrast range is too strong for CT."
    split={830}
    gap={70}
    left={
      <CkShot
        src={W3_imgIntensity}
        w={830}
        h={664}
        fit="contain"
        dark
        alt="One axial slice of the spleen patch through five intensity transforms, with the spleen's mean value under each"
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34, paddingTop: 10 }}>
        <CkNum n="01" title="Noise, scale, shift" body="Small changes. The spleen mean of 0.73 becomes 0.73 to 0.77." />
        <CkNum n="02" title="Default gamma, 0.5 to 4.5" body="RandAdjustContrastd draws gamma above 1 seven times in eight. Here the spleen drops to 0.39." />
        <CkNum n="03" title="Gamma 0.8 to 1.25" body="This stays plausible. The spleen is at 0.70." />
      </div>
    }
  />
);

const W3_VisualQA: Page = () => (
  <ConceptPage
    {...W3_S2}
    eyebrow="Visual QA"
    title="Look at several draws before you train on them."
    split={900}
    gap={70}
    left={
      <CkShot
        src={W3_imgAugDraws}
        w={900}
        h={470}
        fit="contain"
        dark
        alt="Eight augmented draws of one spleen patch with the spleen outline following the organ in each"
        caption="Draws 0 to 7 of affine, elastic, contrast and noise. Every label still holds only 0 and 1."
      />
    }
    right={
      <div>
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.14em', color: C.tealText, marginBottom: 16 }}>WHAT TO LOOK FOR</div>
        <Bullets size={28} gap={16} items={['The outline on the organ edge', 'No copies of organs', 'No folded or torn tissue', 'Contrast you would believe']} />
      </div>
    }
    takeaway="Pick ranges a real scan could show, set the interpolation mode and padding per key, and look at several draws with the label overlaid before you train on them."
    takeawayAt="bottom"
  />
);

const W3_Divider3: Page = () => (
  <SectionDividerPage
    week={W3_LESSON.week}
    n={3}
    total={W3_SECTIONS.length}
    title={W3_SECTIONS[2]}
    sub="Where MONAI's random numbers come from, and the order that makes a pipeline repeatable."
    items={['self.R', 'set_determinism', 'Compose seeds at build', 'set_random_state']}
  />
);

W3_Divider3.transition = bloom;

const W3_WhereRandomness: Page = () => (
  <ConceptPage
    {...W3_S3}
    eyebrow="Random state"
    title="Every random transform draws from its R."
    sub="R is a NumPy random generator, an np.random.RandomState. How you seed it decides which runs repeat."
  >
    <W3_RandomnessDiagram />
  </ConceptPage>
);

const W3_PredictSeeding: Page = () => (
  <PredictPage
    {...W3_S3}
    question="Which of the four ways repeat the same noise?"
    file={W3_NB(3)}
    size={20}
    code={`
noise = lambda: RandGaussianNoised(keys="image", prob=1.0, std=1.0)
ways = {
    "bare transform after set_determinism": (noise, False),
    "Compose built after set_determinism":
        (lambda: Compose([noise()]), False),
    "bare transform, set_random_state":
        (lambda: noise().set_random_state(0), False),
    "Compose built before set_determinism":
        (lambda: Compose([noise()]), True),
}
for name, (build, late) in ways.items():
    print(f"{name:38s} runs agree: {runs_agree(build, late)}")
`}
    context="runs_agree builds and applies the transform twice, the same way, on zeros. True means the same output both times."
    answer="False, True, True, False"
    why="A bare transform draws from the shared generator, which set_determinism does not touch. Compose seeds its transforms once, when it is built, from the latest seed."
  />
);

const W3_SeedFirst: Page = () => (
  <ConceptPage
    {...W3_S3}
    eyebrow="Seed first, then build"
    title="A seed fixes the sequence. Each call advances it."
    split={1000}
    gap={60}
    left={
      <CkCodeBlock
        w={1000}
        size={22}
        title={W3_NB(3)}
        hl={[1]}
        code={`
a, b, c = (Compose([noise()]).set_random_state(seed=s)
           for s in (0, 0, 1))
for i in range(3):
    sums = [round(p(zeros)["image"].sum().item(), 3)
            for p in (a, b, c)]
    print(f"call {i} (seeds 0, 0, 1):", sums)
# call 0 (seeds 0, 0, 1): [-1.96, -1.96, 1.953]
# call 1 (seeds 0, 0, 1): [-29.556, -29.556, 24.189]
# call 2 (seeds 0, 0, 1): [-32.083, -32.083, -8.372]
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30, paddingTop: 6 }}>
        <CkNum n="01" title="set_random_state returns the pipeline" body="So a builder function can seed and return it." />
        <CkNum n="02" title="Two seed-0 pipelines match" body="Two pipelines follow the same sequence." />
        <CkNum n="03" title="Week 4 covers training" body="The MONAI DataLoader reseeds each worker." />
      </div>
    }
    takeaway="Call set_determinism before you construct a Compose, or call set_random_state on the pipeline. set_determinism alone does not seed a random transform that is not inside a Compose."
    takeawayAt="bottom"
  />
);

const W3_Divider4: Page = () => (
  <SectionDividerPage
    week={W3_LESSON.week}
    n={4}
    total={W3_SECTIONS.length}
    title={W3_SECTIONS[3]}
    sub="Cut patches that fit in memory and still show the network enough of a small organ."
    items={['Class imbalance', 'RandSpatialCropd', 'RandCropByPosNegLabeld', 'RandCropByLabelClassesd', 'num_samples']}
  />
);

W3_Divider4.transition = bloom;

const W3_WhyPatches: Page = () => (
  <ConceptPage
    {...W3_S4}
    eyebrow="Why patches"
    title="Whole volumes are large, and the spleen is rare."
    sub="Four preprocessed spleen cases, measured in the notebook. A 96^3 patch has 0.88 M voxels."
    split={980}
    gap={70}
    left={
      <DataTable
        columns={['Case', 'Voxels', 'Spleen']}
        widths={['260px', '1fr', '180px']}
        mono={[0, 1, 2]}
        size={25}
        rows={[
          ['spleen_19', '267 x 251 x 126 (8.4 M)', '0.81%'],
          ['spleen_31', '253 x 209 x 138 (7.3 M)', '1.09%'],
          ['spleen_52', '272 x 264 x 223 (16.0 M)', '0.26%'],
          ['spleen_40', '256 x 202 x 231 (11.9 M)', '0.31%'],
        ]}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34, paddingTop: 6 }}>
        <CkNum n="01" title="Memory" body="Whole volumes do not fit a 3D network in 8 GB, as Week 6 shows." />
        <CkNum n="02" title="Class imbalance" body="Predicting background everywhere is almost always right." />
        <CkNum n="03" title="So choose patches" body="Where they go sets what the network learns from." />
      </div>
    }
  />
);

const W3_Samplers: Page = () => (
  <ConceptPage
    {...W3_S4}
    eyebrow="Three samplers"
    title="Three ways to choose where a patch goes."
    sub="The label-aware samplers return a list of num_samples patches per call and keep each patch inside the volume."
  >
    <W3_SamplersDiagram />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 90 }}>
      <div style={{ fontSize: 25, lineHeight: 1.4, color: C.soft }}>Uniform position. It ignores the label and returns one dictionary.</div>
      <div style={{ fontSize: 25, lineHeight: 1.4, color: C.soft }}>
        On the organ with probability pos / (pos + neg). <Code>image_key</Code> keeps the rest in tissue.
      </div>
      <div style={{ fontSize: 25, lineHeight: 1.4, color: C.soft }}>
        Draws each centre's class in proportion to <Code>ratios</Code>, and needs <Code>num_classes</Code>.
      </div>
    </div>
  </ConceptPage>
);

const W3_PredictPosNeg: Page = () => (
  <PredictPage
    {...W3_S4}
    question="What share of pos/neg patches contain spleen?"
    file={W3_NB(4)}
    size={21}
    code={`
uniform = RandSpatialCropd(keys=KEYS, roi_size=(96, 96, 96))
posneg = RandCropByPosNegLabeld(
    keys=KEYS, label_key="label", spatial_size=(96, 96, 96),
    pos=1, neg=1, num_samples=4,
    image_key="image", image_threshold=0)
# 640 patches from each sampler, on four spleen cases:
# how many contain at least some spleen?
`}
    context="With pos=1, neg=1, half of the patch centres are on the spleen. About half, more, or fewer contain some spleen? And with uniform crops?"
    answer={
      <>
        pos/neg: 69%
        <br />
        uniform: 39%
      </>
    }
    why="More than half, because a background centre near the spleen still gives a patch that overlaps it. The spleen's share of the voxels rises from 1.0% to 3.8%."
  />
);

const W3_SpleenStats: Page = () => (
  <ConceptPage
    {...W3_S4}
    eyebrow="Measure what patches contain"
    title="Label-aware sampling finds the spleen."
    split={1000}
    gap={70}
    left={
      <CkShot
        src={W3_imgStats}
        w={1000}
        h={435}
        fit="contain"
        dark
        alt="Bar chart: uniform crops 39% contain spleen and 3% are centred on it. pos/neg 69% and 50%"
        caption="spleen_19, spleen_31, spleen_52 and spleen_40, seed 0. The cpu profile uses three cases."
      />
    }
    right={
      <div>
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.14em', color: C.tealText }}>MEAN SPLEEN SHARE PER PATCH</div>
        <KV kw={230} k="uniform" v="1.0%" />
        <KV kw={230} k="pos=1, neg=1" v="3.8%" />
        <div style={{ marginTop: 24, fontSize: 26, lineHeight: 1.45, color: C.soft }}>The network sees about four times more spleen.</div>
      </div>
    }
  />
);

const W3_PredictRatios: Page = () => (
  <PredictPage
    {...W3_S4}
    question="With ratios [1, 2, 1], how many centres are anterior?"
    file={W3_NB(4)}
    size={21}
    code={`
sampler = RandCropByLabelClassesd(
    keys=KEYS, label_key="label", spatial_size=(25, 25, 25),
    ratios=[1, 2, 1], num_classes=3, num_samples=4)
centres = [int(p["label"][0, 12, 12, 12])
           for p in patches_from(sampler, mr, 2)]
shares = np.bincount(centres, minlength=3) / len(centres)
`}
    context="Task04 hippocampus, 40 cases: 0 background, 1 anterior, 2 posterior. A 25^3 patch has its centre at index 12."
    answer="about half, 53% anterior"
    why="The sampler draws each centre's class in proportion to ratios: 2 / (1 + 2 + 1) = 50%. num_classes=3 is required for an integer label."
  />
);

const W3_HippoClasses: Page = () => (
  <ConceptPage
    {...W3_S4}
    eyebrow="Several classes"
    title="Ratios set the class at the patch centre."
    split={1000}
    gap={70}
    left={
      <CkShot
        src={W3_imgHippo}
        w={1000}
        h={488}
        fit="contain"
        dark
        alt="Stacked bars of the patch centre class for uniform crops and three ratio settings"
        caption="40 hippocampus cases, 320 patches per setting, seed 0."
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30, paddingTop: 6 }}>
        <CkNum n="01" title="Uniform gives 85% background" body="Most of each 48 x 64 x 48 crop is background." />
        <CkNum n="02" title="Equal ratios give a third each" body="That includes background." />
        <CkNum n="03" title="[0, 1, 1] skips background" body="Except centres that were moved to fit inside." />
      </div>
    }
  />
);

const W3_ListsCompose: Page = () => (
  <CodePage
    {...W3_S4}
    eyebrow="num_samples"
    title="A sampler returns a list. Compose maps the rest."
    file={W3_NB(4)}
    hl={[4]}
    code={`
turn = RandAffined(keys=KEYS, prob=1.0,
                   rotate_range=(0.0, 0.0, 0.26),
                   device=profile.device, **safe)
out = Compose([posneg, turn])(ct)
print(type(out).__name__, "of", len(out))
# list of 4
print([p["label"].applied_operations[-1]["class"]
       for p in out])
# ['RandAffined', 'RandAffined', 'RandAffined', 'RandAffined']
`}
    explain={[
      ['1-3', 'A small random rotation, with label-safe settings.'],
      ['4', <><Code>posneg</Code> cuts 4 patches. With <Code>map_items=True</Code>, <Code>Compose</Code> applies <Code>turn</Code> to each.</>],
      ['7-9', 'Each patch records its own random affine, with its own draw.'],
    ]}
    note={<>A volume smaller than the patch raises a <Code>ValueError</Code> unless <Code>allow_smaller=True</Code>. Padding first is usually better.</>}
  />
);

const W3_CropFirst: Page = () => (
  <ConceptPage
    {...W3_S4}
    eyebrow="Order and cost"
    title="Crop first, then deform."
    sub="Rand3DElasticd on spleen_19 after preprocessing, timed on a GPU and on a CPU."
    takeaway="Put the sampler before expensive spatial augmentation, so each draw deforms only a patch. Whatever sampler you use, measure what your patches contain."
    takeawayAt="bottom"
  >
    <DataTable
      columns={['Input', 'GPU', 'CPU']}
      widths={['1fr', '300px', '300px']}
      mono={[1, 2]}
      rows={[
        ['Whole volume, 8.4 M voxels', '0.13 s', '1.07 s'],
        ['One 96^3 patch, 0.88 M voxels', '0.01 s', '0.09 s'],
      ]}
    />
    <Callout kicker="Rule of thumb">The patch is about ten times smaller, and about ten times faster to deform.</Callout>
  </ConceptPage>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Why augment, and what labels need
  W3_Divider1: `This section is the motivation and the two rules we apply all lesson. We start with how small our datasets are, then test the label rule on a toy. Allow about 10 minutes for this section.`,
  // Small datasets
  W3_SmallData: `Forty-one labelled spleen CTs and 260 hippocampus crops are tiny next to the 1.28 million training images of ImageNet. With so few examples a network can memorise the training scans, which is overfitting. Augmentation gives it a slightly different version of each case every time it sees it, but it only varies the cases you already have. It cannot show anatomy or disease that no training case contains.`,
  // Two rules
  W3_TwoRules: `Two rules decide whether an augmentation helps. The first is plausibility: could a real scan, after our Week 2 preprocessing, look like this? The second is that the label still means what it meant, voxel for voxel. We check both the way we checked preprocessing: with audits, and by looking at the result.`,
  // Two families
  W3_Families: `Augmentations come in two families. Spatial transforms move voxels, so the image and the label must move together with one random draw, and the label needs nearest-neighbour interpolation. Intensity transforms change values and act on the image only. On a label they would change class numbers. The chips list common MONAI transforms of each family.`,
  // Predict: toy rotation
  W3_PredictToy: `Ask learners what the rotated label will contain, first with the default mode and then after rounding. Most expect rounding to repair it. Reveal the answer: 124 values with the default mode, and rounding still produces a class that is not there.`,
  // Toy result
  W3_ToyResult: `Here is why rounding fails. Halfway between background, which is 0, and organ 2 is the value 1, so rounding turns the blended edge of organ 2 into a rim of organ 1, circled in red. One mode per key, bilinear for the image and nearest for the label, keeps exactly 0, 1 and 2.`,
  // The real case
  W3_SpleenCase: `This is the real case we use all week: spleen_19 after Week 2's pipeline, imported from course_utils.pipelines. Less than one percent of its voxels are spleen, which matters for patch sampling. The takeaway is that an augmentation helps only if the result is a plausible scan whose label still means the same thing.`,
  // Divider: Spatial and intensity augmentation
  W3_Divider2: `This section is the catalogue of spatial and intensity transforms, the defaults that cause problems, and how to look at what a pipeline produces. Allow about 22 minutes for this section.`,
  // Spatial transforms table
  W3_SpatialTable: `The table lists five spatial transforms, each with a default worth knowing. Built-in augmentations act on only one call in ten unless you pass prob. RandFlipd's spatial_axis defaults to None, which flips every spatial axis, and RandRotate90d always rotates when it fires, by k times 90 degrees with k from 1 to max_k. RandRotated, RandAffined and Rand3DElasticd use bilinear interpolation for every key. RandRotated pads with the border value, and the other two pad with reflection. Rand3DElasticd also needs sigma_range and magnitude_range, and it is slow on whole volumes, which matters for the order of a pipeline.`,
  // Units
  W3_Units: `Read the unit of every range before you set it. Rotations are in radians and translations in voxels. MONAI adds one to each scale, so 0.1 means a factor between 0.9 and 1.1. Give every range per axis, because a single number applies to the first axis only. The safe dictionary on the right works for any spatial augmentation that moves a label. It uses bilinear for the image, nearest for the label, and zero padding.`,
  // Predict: padding
  W3_PredictPadding: `We shift a patch around the spleen by up to 30 voxels, once with the defaults and once with the label-safe settings. Ask how many spleen voxels each will have. With the defaults the label has 42 values and the spleen grows from about 63,600 to about 89,700 voxels. With the label-safe settings it loses only the few voxels that shift out.`,
  // Padding figure
  W3_PaddingFigure: `This is a 96-cubed patch centred on the spleen, shifted by up to 30 voxels with RandAffined, once with the defaults and once with the label-safe settings. With the defaults the label ends up with 42 distinct values and the spleen grows from about 63,600 to about 89,700 voxels. Reflection padding fills the empty border with the voxels just inside the edge, reflected outward. This spleen touches the edge, so a second copy appears in the image and in the label. With the label-safe settings the label keeps two values and loses only the few voxels that shift out. Zero padding is not anatomy either, but there the label says background, which is true.`,
  // Elastic
  W3_Elastic: `Rand3DElasticd draws a random offset for every voxel, smooths the offsets with a Gaussian of width sigma, and multiplies them by magnitude, so magnitude is not a distance. The notebook measures the distance by deforming a volume of coordinates. With sigma 5 to 8 the median shift along x is 0.72 voxels and almost all voxels move less than 3 along x. With sigma 2 to 3 the same magnitude folds the tissue over itself, as the right panel shows.`,
  // Intensity table
  W3_IntensityTable: `The four intensity transforms act on the image key only. RandGaussianNoised draws its standard deviation from 0 up to std for every call, so std is a maximum. On the zero-to-one CT scale of Week 2, an offset of 0.1 is about 22 Hounsfield units.`,
  // Intensity figure
  W3_IntensityFigure: `This is one axial slice of the same spleen patch after each intensity transform, with the spleen's mean value under each. Noise, scale and shift change little. RandAdjustContrastd rescales the image to 0 to 1, raises it to a random power gamma and scales it back. Its default range of 0.5 to 4.5 gives gamma above 1 in seven draws out of eight. Here it darkens the spleen from 0.73 to 0.39, a contrast no scan in this dataset shows. A range of 0.8 to 1.25 stays plausible.`,
  // Visual QA
  W3_VisualQA: `Before training on a pipeline, look at several draws of one case with the label overlaid. Check that the outline follows the organ edge, that no organ is copied, that no tissue is folded or torn, and that the contrast is believable. Elastic deformation folds tissue when sigma is small. In the course's tests with magnitude 100 to 200, sigma 2 to 3 folded the tissue and sigma 5 to 8 changed the shape gently. In these eight draws every label still holds only 0 and 1.`,
  // Divider: Reproducible randomness
  W3_Divider3: `This section is about where MONAI's random numbers come from, and the order of steps that makes a pipeline repeatable. Allow about 12 minutes for this section.`,
  // Where randomness lives
  W3_WhereRandomness: `The samplers and every augmentation in this talk are random transforms, and each draws from its attribute R, a NumPy random generator. Until you seed it, R is one generator shared by all unseeded transforms and created at import time, so the numbers change in every session. set_determinism seeds PyTorch, Python and NumPy's global generator but leaves R alone, so on its own it doesn't make a bare transform repeat. A Compose seeds the transforms it contains when it is built, from the latest set_determinism seed, so call set_determinism before you build the Compose. set_random_state seeds one transform or a whole pipeline directly, but a Compose built around it later reseeds it, so seed the outermost pipeline last. In training, the MONAI DataLoader reseeds the transforms in each worker.`,
  // Predict: seeding
  W3_PredictSeeding: `There are four ways to seed a noise transform here. runs_agree builds and applies each one twice, the same way. Ask which ones give the same output both times. The answer is false, true, true, false. The bare transform ignores set_determinism, and nothing reseeds a Compose built before the seed was set.`,
  // Seed first
  W3_SeedFirst: `A seeded pipeline still varies from call to call, because it continues its own sequence, and two pipelines with the same seed follow the same sequence. set_random_state returns the pipeline, which is convenient in a builder function such as the one in Exercise 2. In training, the MONAI DataLoader reseeds the transforms of each worker, which Week 4 covers.`,
  // Divider: Patch sampling and class imbalance
  W3_Divider4: `This section is about cutting patches: why 3D training uses them, and how to make sure they show the network enough of a small organ. Allow about 18 minutes for this section.`,
  // Why patches
  W3_WhyPatches: `These are the four spleen cases the notebook preprocesses. Each is millions of voxels, too large to train a 3D network on whole in 8 gigabytes, which Week 6 measures. And the spleen is only 0.3 to 1.1 percent of each volume. A network trained mostly on background learns that background is almost always the right answer.`,
  // Three samplers
  W3_Samplers: `The four spleen cases the course preprocessed have 7 to 16 million voxels each, more than a 3D network can train on whole in 8 gigabytes of GPU memory, and the spleen is only 0.3 to 1.1 percent of each. So training uses patches, and you choose where they go. RandSpatialCropd picks a uniform position and ignores the label. RandCropByPosNegLabeld centres each patch on the organ with probability pos over pos plus neg, and image_key keeps background centres in tissue above minus 57 Hounsfield units, out of air, lung and fat. RandCropByLabelClassesd draws the class of each centre in proportion to ratios, for labels with several classes. Both label-aware samplers return a list of patches per call, and they shift a centre near the edge so its patch stays inside the volume.`,
  // Predict: pos/neg share
  W3_PredictPosNeg: `This is the sampler of the MONAI spleen tutorial, with its settings of 96-cubed patches, pos 1, neg 1 and four patches per case. With pos equal to neg, half the centres are on the spleen. The course drew 640 patches from each sampler on spleen_19, 31, 52 and 40. Ask what share of them contain at least some spleen. The answer is 69 percent, more than half, because a background centre near the spleen still gives a patch that overlaps it. Uniform crops give 39 percent. The sampler returns a list of four patches, and Compose applies each later transform to every patch with its own random draw.`,
  // Spleen stats
  W3_SpleenStats: `The bar chart shows both measures for both samplers. Uniform crops are centred on the spleen only 3 percent of the time. Pos and neg sampling centres them on it exactly half the time. The spleen's share of the voxels the network sees rises about fourfold, from 1.0 to 3.8 percent.`,
  // Predict: class ratios
  W3_PredictRatios: `Now there are three classes. The hippocampus labels have background, anterior and posterior. With ratios 1, 2 and 1, ask what share of patch centres will be anterior. The answer is about half, 53 percent measured, because the probability is 2 over the sum of the ratios.`,
  // Hippocampus classes
  W3_HippoClasses: `Uniform crops put 85 percent of the centres in background. Equal ratios give a third each, and ratios 0, 1 and 1 never centre on background, apart from the occasional centre the sampler moves to keep the patch inside the volume. Use ratios when classes differ in size or importance, and measure what you get.`,
  // Lists and Compose
  W3_ListsCompose: `A label-aware sampler returns a list of num_samples patches, and Compose applies every later transform to each item of that list. Each patch gets its own random draw, which the records show. A volume smaller than the patch raises an error unless you allow smaller patches, but padding first is usually the better fix.`,
  // Crop first
  W3_CropFirst: `Elastic deformation is the most expensive of the augmentations in this talk. The course timed Rand3DElasticd on spleen_19, 8.4 million voxels after preprocessing, and on one 96-cubed patch. The patch is about ten times smaller and about ten times faster to deform, on the GPU and on the CPU. So put the sampler first and apply expensive spatial augmentation to each patch. Whatever sampler you use, measure what your patches contain instead of assuming it.`,
};
// </notes>
