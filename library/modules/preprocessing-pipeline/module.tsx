/**
 * Module preprocessing-pipeline: Spacing, intensity, foreground, inverses and lazy mode
 *
 * Copied from the MONAI Core course, week 2 sections 3-5 (pages 16-36), commit 9083afd by tools/import_course.py. Week names carry the `W2_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W2_imgCentralCrop from '@assets/course/w02/central_crop.png';
import W2_imgCropFg from '@assets/course/w02/crop_foreground.png';
import W2_imgHist from '@assets/course/w02/hu_histogram.png';
import W2_imgSpacingAfter from '@assets/course/w02/spacing_after.png';

const W2_S3 = sectionChrome(W2_LESSON.week, 3, W2_SECTIONS[2]);

const W2_S4 = sectionChrome(W2_LESSON.week, 4, W2_SECTIONS[3]);

const W2_S5 = sectionChrome(W2_LESSON.week, 5, W2_SECTIONS[4]);

/** A toy voxel grid (x columns by z rows) with padded columns and cropped rows marked. */
const W2_VoxelGrid = ({ x, y, cols, rows, pad = 0, cropped = 0, cell = 36 }: { x: number; y: number; cols: number; rows: number; pad?: number; cropped?: number; cell?: number }) => (
  <g>
    {cropped > 0 && (
      <>
        <rect x={x} y={y - cropped * cell} width={cols * cell} height={cropped * cell} fill="none" stroke={C.coral} strokeWidth={2.5} strokeDasharray="8 6" />
        <rect x={x} y={y + rows * cell} width={cols * cell} height={cropped * cell} fill="none" stroke={C.coral} strokeWidth={2.5} strokeDasharray="8 6" />
      </>
    )}
    <rect x={x} y={y} width={cols * cell} height={rows * cell} fill={C.light} stroke={C.blue} strokeWidth={2.5} />
    {pad > 0 && (
      <>
        <rect x={x} y={y} width={pad * cell} height={rows * cell} fill={C.amber} opacity={0.45} />
        <rect x={x + (cols - pad) * cell} y={y} width={pad * cell} height={rows * cell} fill={C.amber} opacity={0.45} />
      </>
    )}
    {Array.from({ length: cols - 1 }, (_, i) => (
      <line key={`c${i}`} x1={x + (i + 1) * cell} y1={y} x2={x + (i + 1) * cell} y2={y + rows * cell} stroke="#B7DCE8" strokeWidth={1.5} />
    ))}
    {Array.from({ length: rows - 1 }, (_, i) => (
      <line key={`r${i}`} x1={x} y1={y + (i + 1) * cell} x2={x + cols * cell} y2={y + (i + 1) * cell} stroke="#B7DCE8" strokeWidth={1.5} />
    ))}
  </g>
);

const W2_PadCropDiagram = () => (
  <svg width={1000} height={520} viewBox="0 0 1000 520" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '100ms' }}>
      <W2_VoxelGrid x={50} y={90} cols={4} rows={8} />
      <W2_SvgText x={122} y={420} size={24} weight={700} color={C.ink}>
        input
      </W2_SvgText>
      <W2_SvgText x={122} y={452} size={22} mono>
        4 x 6 x 8
      </W2_SvgText>
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '400ms' }}>
      <W2_VoxelGrid x={290} y={90} cols={6} rows={8} pad={1} />
      <W2_SvgText x={398} y={420} size={24} weight={700} color={C.ink}>
        SpatialPadd
      </W2_SvgText>
      <W2_SvgText x={398} y={452} size={22} mono>
        6 x 6 x 8
      </W2_SvgText>
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '700ms' }}>
      <W2_VoxelGrid x={640} y={126} cols={6} rows={6} pad={1} cropped={1} />
      <W2_SvgText x={748} y={420} size={24} weight={700} color={C.ink}>
        ResizeWithPadOrCropd
      </W2_SvgText>
      <W2_SvgText x={748} y={452} size={22} mono>
        6 x 6 x 6
      </W2_SvgText>
    </g>
    <W2_SvgText x={500} y={40} size={22}>
      Target (6, 6, 6). Columns are x, rows are z, and y is already 6.
    </W2_SvgText>
    <rect x={250} y={488} width={24} height={24} fill={C.amber} opacity={0.45} />
    <W2_SvgText x={284} y={508} size={21} anchor="start">
      padded with 0
    </W2_SvgText>
    <rect x={520} y={488} width={24} height={24} fill="none" stroke={C.coral} strokeWidth={2.5} strokeDasharray="6 5" />
    <W2_SvgText x={554} y={508} size={21} anchor="start">
      cropped away, centre kept
    </W2_SvgText>
  </svg>
);

/** The CT window as a mapping from the HU axis onto [0, 1]. */
const W2_hux = (hu: number) => 40 + ((hu + 1100) / 2200) * 740;

const W2_outx = (v: number) => 40 + v * 740;

const W2_WindowDiagram = () => (
  <svg width={820} height={500} viewBox="0 0 820 500" aria-hidden style={{ display: 'block' }}>
    <W2_SvgText x={40} y={60} size={23} weight={700} color={C.ink} anchor="start">
      Hounsfield units
    </W2_SvgText>
    <line x1={40} y1={120} x2={780} y2={120} stroke={C.ink} strokeWidth={3} />
    <rect x={W2_hux(-57)} y={104} width={W2_hux(164) - W2_hux(-57)} height={32} fill={C.teal} opacity={0.45} />
    <line x1={W2_hux(-1000)} y1={112} x2={W2_hux(-1000)} y2={128} stroke={C.ink} strokeWidth={2} />
    <line x1={W2_hux(0)} y1={112} x2={W2_hux(0)} y2={128} stroke={C.ink} strokeWidth={2} />
    <line x1={W2_hux(1000)} y1={112} x2={W2_hux(1000)} y2={128} stroke={C.ink} strokeWidth={2} />
    <W2_SvgText x={W2_hux(-1000)} y={166} size={21} mono>
      -1000
    </W2_SvgText>
    <W2_SvgText x={W2_hux(1000)} y={166} size={21} mono>
      +1000
    </W2_SvgText>
    <W2_SvgText x={W2_hux(53)} y={92} size={21} weight={700} color={C.tealText}>
      -57 to 164 HU
    </W2_SvgText>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '700ms', animationDelay: '300ms' }}>
      <line x1={W2_hux(-57)} y1={136} x2={W2_outx(0)} y2={360} stroke={C.tealText} strokeWidth={2} strokeDasharray="7 6" />
      <line x1={W2_hux(164)} y1={136} x2={W2_outx(1)} y2={360} stroke={C.tealText} strokeWidth={2} strokeDasharray="7 6" />
    </g>
    <line x1={40} y1={360} x2={780} y2={360} stroke={C.ink} strokeWidth={3} />
    <W2_SvgText x={40} y={404} size={21} mono>
      0
    </W2_SvgText>
    <W2_SvgText x={780} y={404} size={21} mono>
      1
    </W2_SvgText>
    <W2_SvgText x={410} y={404} size={23} weight={700} color={C.ink}>
      network input
    </W2_SvgText>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '700ms', animationDelay: '700ms' }}>
      <circle cx={W2_outx(0)} cy={360} r={9} fill={C.coral} />
      <circle cx={W2_outx(0.258)} cy={360} r={9} fill={C.blue} />
      <circle cx={W2_outx(0.747)} cy={360} r={9} fill={C.tealText} />
      <W2_SvgText x={W2_outx(0) + 6} y={450} size={22} anchor="start" color={C.coral} weight={700}>
        air 0
      </W2_SvgText>
      <W2_SvgText x={W2_outx(0.258)} y={450} size={22} color={C.blue} weight={700}>
        water 0.26
      </W2_SvgText>
      <W2_SvgText x={W2_outx(0.747)} y={450} size={22} color={C.tealText} weight={700}>
        spleen 0.75
      </W2_SvgText>
    </g>
  </svg>
);

/** The forward pipeline and its inverse, record by record. */
const W2_InverseDiagram = () => (
  <svg width={1680} height={430} viewBox="0 0 1680 430" aria-hidden style={{ display: 'block' }}>
    <W2_SvgText x={0} y={26} size={22} anchor="start" weight={700} color={C.ink}>
      forward: each spatial step adds a record to applied_operations
    </W2_SvgText>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '100ms' }}>
      <SvgNode x={0} y={50} w={300} h={110} title="Orientationd" sub="Orientation" mono tone="blue" />
      <SvgNode x={345} y={50} w={300} h={110} title="Spacingd" sub="SpatialResample" mono tone="blue" />
      <SvgNode x={690} y={50} w={300} h={110} title="window" sub="no record" mono tone="white" />
      <SvgNode x={1035} y={50} w={300} h={110} title="CropForegroundd" sub="CropForeground" mono tone="blue" />
      <SvgNode x={1380} y={50} w={300} h={110} title="SpatialPadd" sub="SpatialPad" mono tone="blue" />
      <SvgArrow x1={300} y1={105} x2={343} y2={105} />
      <SvgArrow x1={645} y1={105} x2={688} y2={105} />
      <SvgArrow x1={990} y1={105} x2={1033} y2={105} />
      <SvgArrow x1={1335} y1={105} x2={1378} y2={105} />
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '500ms' }}>
      <SvgArrow x1={1530} y1={160} x2={1530} y2={266} color={C.tealText} dashed />
      <SvgNode x={1380} y={270} w={300} h={110} title="remove padding" sub="last record first" tone="tint" />
      <SvgNode x={1035} y={270} w={300} h={110} title="pad back the crop" sub="zeros outside" tone="tint" />
      <rect x={691} y={271} width={298} height={108} rx={16} fill="none" stroke={C.dim} strokeWidth={2} strokeDasharray="8 7" />
      <W2_SvgText x={840} y={318} size={26} weight={700} color={C.muted}>
        skipped
      </W2_SvgText>
      <W2_SvgText x={840} y={352} size={21}>
        values stay in [0, 1]
      </W2_SvgText>
      <SvgNode x={345} y={270} w={300} h={110} title="resample back" sub="recorded affine, mode" tone="tint" />
      <SvgNode x={0} y={270} w={300} h={110} title="undo orientation" sub="first record last" tone="tint" />
      <SvgArrow x1={1380} y1={325} x2={1337} y2={325} color={C.tealText} />
      <SvgArrow x1={1035} y1={325} x2={992} y2={325} color={C.tealText} />
      <SvgArrow x1={690} y1={325} x2={647} y2={325} color={C.tealText} />
      <SvgArrow x1={345} y1={325} x2={302} y2={325} color={C.tealText} />
      <W2_SvgText x={0} y={420} size={22} anchor="start" weight={700} color={C.tealText}>
        inverse: each transform, last to first, undoes the record it wrote
      </W2_SvgText>
    </g>
  </svg>
);

/** Eager vs lazy execution of the same three spatial transforms. */
const W2_LazyDiagram = () => (
  <svg width={1680} height={470} viewBox="0 0 1680 470" aria-hidden style={{ display: 'block' }}>
    <W2_SvgText x={0} y={26} size={23} anchor="start" weight={700} color={C.ink}>
      eager (lazy=False): each transform returns a new array
    </W2_SvgText>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '100ms' }}>
      <SvgNode x={0} y={50} w={260} h={110} title="Orientationd" sub="moves voxels" mono />
      <SvgNode x={350} y={50} w={220} h={110} title="Spacingd" sub="resamples" mono tone="blue" />
      <SvgNode x={660} y={50} w={340} h={110} title="ResizeWithPadOrCropd" sub="crops" mono />
      <SvgNode x={1480} y={50} w={200} h={110} title="output" sub="per-key mode" tone="tint" />
      <SvgArrow x1={260} y1={105} x2={348} y2={105} />
      <SvgArrow x1={570} y1={105} x2={658} y2={105} />
      <SvgArrow x1={1000} y1={105} x2={1478} y2={105} />
    </g>
    <W2_SvgText x={0} y={246} size={23} anchor="start" weight={700} color={C.ink}>
      lazy (lazy=True): each transform adds a pending operation, then one resample
    </W2_SvgText>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '500ms' }}>
      <SvgNode x={0} y={270} w={260} h={110} title="Orientationd" sub="pending" mono tone="tint" />
      <SvgNode x={350} y={270} w={220} h={110} title="Spacingd" sub="pending" mono tone="tint" />
      <SvgNode x={660} y={270} w={340} h={110} title="ResizeWithPadOrCropd" sub="pending" mono tone="tint" />
      <SvgNode x={1090} y={270} w={300} h={110} title="one resample" sub="fused operations" tone="teal" />
      <SvgNode x={1480} y={270} w={200} h={110} title="output" sub="mode lost" tone="tint" />
      <SvgArrow x1={260} y1={325} x2={348} y2={325} color={C.tealText} />
      <SvgArrow x1={570} y1={325} x2={658} y2={325} color={C.tealText} />
      <SvgArrow x1={1000} y1={325} x2={1088} y2={325} color={C.tealText} />
      <SvgArrow x1={1390} y1={325} x2={1478} y2={325} color={C.tealText} />
      <W2_SvgText x={1240} y={430} size={21} color={C.coral} weight={700}>
        Without overrides, MONAI 1.6.1 ignores your mode, per key or uniform
      </W2_SvgText>
    </g>
  </svg>
);

const W2_Divider3: Page = () => (
  <SectionDividerPage
    week={W2_LESSON.week}
    n={3}
    total={W2_SECTIONS.length}
    title={W2_SECTIONS[2]}
    sub="Reorient, resample with the right mode, then reach a size. Audit after every step."
    items={['Orientationd', 'A FutureWarning', 'Spacingd', 'SpatialPadd', 'ResizeWithPadOrCropd']}
  />
);

W2_Divider3.transition = bloom;

const W2_OrientationPair: Page = () => (
  <CodePage
    {...W2_S3}
    eyebrow="Orientationd"
    title="Orientationd moves image and label together."
    file={W2_NB(3)}
    hl={[3, 4]}
    code={`
to_lps = Orientationd(keys=KEYS, axcodes="LPS")  # no labels: warns
lps_copy = to_lps(sample)
to_ras = Orientationd(keys=KEYS, axcodes="RAS", labels=None)
back = to_ras(lps_copy)

print(torch.equal(lps_copy["image"], sample["image"]))   # False
print(torch.equal(back["image"], sample["image"]),
      torch.equal(back["label"], sample["label"]))       # True True
for d in [sample, lps_copy]:
    print(world_centroid(d["label"], d["label"].affine).round(1))
# [-323.2 -211.4  132.7] for both
`}
    explain={[
      ['1-2', 'Make an LPS copy of spleen_19. The affine matches the flip.'],
      ['3-4', 'One call reorients both keys back to RAS.'],
      ['6-8', 'The arrays differ, then match the original voxel for voxel.'],
      ['9-11', 'The spleen centre in world mm is the same in both copies.'],
    ]}
  />
);

const W2_ReadWarning: Page = () => (
  <ConceptPage
    {...W2_S3}
    eyebrow="Read the source"
    title="Reading a FutureWarning."
    split={880}
    gap={60}
    left={
      <CkCodeBlock
        w={880}
        lang="text"
        title="printed by Orientationd(keys=KEYS, axcodes='LPS')"
        size={21}
        code={`
FutureWarning: monai.transforms.spatial.dictionary
Orientationd.__init__:labels: Current default value of
argument \`labels=(('L', 'R'), ('P', 'A'), ('I', 'S'))\`
was changed in version None from
\`labels=(('L', 'R'), ('P', 'A'), ('I', 'S'))\` to
\`labels=None\`. Default value changed to None meaning
that the transform now uses the 'space' of a
meta-tensor, if applicable, to determine appropriate
axis labels.
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28, paddingTop: 4 }}>
        <CkNum n="01" title="The default is already None" body="The decorator has no version numbers, so it warns every time." />
        <CkNum n="02" title="None reads the world convention" body="So axcodes='RAS' always means patient right, anterior, superior." />
        <CkNum n="03" title="space is not storage order" body="Our LPS copy is LPS-stored. Its space is still RAS." />
        <CkNum n="04" title="We pass labels=None" body="It states the behaviour we rely on and stops the warning." />
      </div>
    }
  />
);

const W2_PredictShape: Page = () => (
  <PredictPage
    {...W2_S3}
    question="What shape will spleen_19 have after Spacingd?"
    file={W2_NB(3)}
    size={21}
    code={`
spacing = Spacingd(keys=KEYS, pixdim=(1.5, 1.5, 2.0),
                   mode=("bilinear", "nearest"))
resampled = spacing(to_ras(sample))
print(tuple(resampled["image"].shape[1:]))
`}
    context="spleen_19 is 512 x 512 x 51 voxels at 0.797 x 0.797 x 5.0 mm."
    answer="(272, 272, 126)"
    why="MONAI scales the span between the first and last voxel centres, then adds one: (51 - 1) x 5.0 / 2.0 + 1 = 126. For x and y, the same rule gives 272.47, so 272."
  />
);

const W2_SpacingAudit: Page = () => (
  <ConceptPage {...W2_S3} eyebrow="Resampled spleen_19" title="After Spacingd, every audit check passes.">
    <CkShot
      src={W2_imgSpacingAfter}
      w={1680}
      h={560}
      fit="contain"
      dark
      alt="spleen_19 resampled to 1.5 x 1.5 x 2.0 mm in three planes"
      caption="audit_pair: affine kept, spacing [1.5, 1.5, 2.0] mm, RAS, image and label on one grid, label values [0, 1]. All 5 checks pass."
    />
  </ConceptPage>
);

const W2_PadOrCrop: Page = () => (
  <ConceptPage
    {...W2_S3}
    eyebrow="Size"
    title="Pad to a minimum, or force an exact size."
    sub="The notebook's toy volume of 4 x 6 x 8 voxels, with spatial_size=(6, 6, 6)."
    split={1000}
    gap={60}
    left={<W2_PadCropDiagram />}
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34, paddingTop: 30 }}>
        <CkNum n="01" title="SpatialPadd pads only" body="Axes already long enough stay as they are. It never removes data." />
        <CkNum n="02" title="ResizeWithPadOrCropd forces it" body="It pads short axes and crops long ones around the centre." />
        <CkNum n="03" title="Both pad with 0" body="Zero is air after the CT window and water in raw HU, so pad after scaling." />
      </div>
    }
  />
);

const W2_PredictCrop: Page = () => (
  <PredictPage
    {...W2_S3}
    question="How much of spleen_38's spleen survives the crop?"
    file={W2_NB(3)}
    size={21}
    code={`
spatial_steps = Compose([load_pair, to_ras, spacing])
fixed_size = ResizeWithPadOrCropd(
    keys=KEYS, spatial_size=(224, 224, 128))
before = spatial_steps(spleen["spleen_38"])
after = fixed_size(before)
`}
    context="spleen_38 is a long scan, 100 slices of 5 mm from the pelvis to the top of the liver. After resampling it is 304 x 304 x 248."
    answer="None of it: 0 spleen voxels"
    why="The spleen is on slices 192 to 221. The central crop keeps 60 to 187. The shape is exactly what we asked for, and Audit.label_present fails."
  />
);

const W2_CentralCrop: Page = () => (
  <ConceptPage
    {...W2_S3}
    eyebrow="A silent failure"
    title="A central crop can remove the organ."
    sub={<><Code>ResizeWithPadOrCropd</Code> to 224 x 224 x 128 pads short axes and crops long ones around the centre.</>}
    split={1100}
    gap={60}
    left={<CkShot src={W2_imgCentralCrop} w={1100} h={380} fit="contain" dark alt="spleen_38 with the central 128-slice band marked. The spleen lies above it" caption="spleen_38 at 1.5 x 1.5 x 2.0 mm. The orange lines mark the 128 slices the crop keeps." />}
    right={
      <DataTable
        columns={['Case', 'Spleen kept']}
        widths={['1fr', '1fr']}
        mono={[0, 1]}
        size={25}
        rows={[
          ['spleen_38', '0%'],
          ['spleen_52', '70%'],
          ['spleen_33', '81%'],
          ['spleen_40', '89%'],
          ['spleen_19', '100%'],
        ]}
      />
    }
    takeaway="Reorient first, then resample with the right mode per key, then reach a size by padding. Crop only when you know where the anatomy is, and check the result after each step."
    takeawayAt="bottom"
  />
);

const W2_Divider4: Page = () => (
  <SectionDividerPage
    week={W2_LESSON.week}
    n={4}
    total={W2_SECTIONS.length}
    title={W2_SECTIONS[3]}
    sub="A fixed HU window for CT, a per-image z-score for MR, and a crop to the body once air is 0."
    items={['ScaleIntensityRanged', 'CropForegroundd', 'NormalizeIntensityd', 'EnsureTyped', 'The CT pipeline']}
  />
);

W2_Divider4.transition = bloom;

const W2_CtWindow: Page = () => (
  <ConceptPage
    {...W2_S4}
    eyebrow="ScaleIntensityRanged"
    title="A CT window in numbers."
    sub="The MONAI spleen tutorial and the Model Zoo spleen bundle use a_min=-57, a_max=164."
    split={820}
    left={<W2_WindowDiagram />}
    right={
      <div>
        <CkCodeBlock
          w={780}
          size={21}
          title={W2_NB(4)}
          code={`
window = ScaleIntensityRanged(
    keys="image", a_min=-57, a_max=164,
    b_min=0.0, b_max=1.0, clip=True)
`}
        />
        <div style={{ marginTop: 22 }}>
          <KV kw={330} k="Air, -1000 HU" v="0 (clipped)" />
          <KV kw={330} k="Water, 0 HU" v="57 / 221 = 0.26" />
          <KV kw={330} k="Spleen, 108 HU" v="165 / 221 = 0.75" />
          <KV kw={330} k="clip default" v="False gives air -4.3" />
        </div>
      </div>
    }
  />
);

const W2_HistWindow: Page = () => (
  <ConceptPage {...W2_S4} eyebrow="Before and after" title="The window keeps soft tissue and clips the rest.">
    <CkShot
      src={W2_imgHist}
      w={1680}
      h={569}
      fit="contain"
      dark
      alt="Histograms of spleen_19 intensities before (HU) and after the window"
      caption="spleen_19 at 1.5 x 1.5 x 2.0 mm. The dashed lines mark -57 and 164 HU. Air, lung and fat pile up at 0, bone and dense contrast at 1."
    />
  </ConceptPage>
);

const W2_CropFg: Page = () => (
  <ConceptPage {...W2_S4} eyebrow="CropForegroundd" title="Once air is 0, one step crops to the body.">
    <CkShot
      src={W2_imgCropFg}
      w={1680}
      h={580}
      fit="contain"
      dark
      alt="spleen_19 after the window with the foreground bounding box in orange"
      caption="CropForegroundd(keys, source_key='image') crops to the box of voxels above 0, here 272 x 272 x 126 to 267 x 251 x 126. It keeps the scanner table."
    />
  </ConceptPage>
);

const W2_PredictNonzero: Page = () => (
  <PredictPage
    {...W2_S4}
    question="Does the background stay 0 after normalizing?"
    file={W2_NB(4)}
    size={21}
    code={`
toy_mr = torch.zeros(1, 4, 4, 4)
toy_mr[0, 1:3, 1:3, 1:3] = torch.tensor(
    [100.0, 200.0]).repeat(4).reshape(2, 2, 2)
for nonzero in [False, True]:
    normalize = NormalizeIntensityd(keys="image",
                                    nonzero=nonzero)
    out = normalize({"image": MetaTensor(toy_mr.clone())})
`}
    context="A 'brain' of eight voxels at 100 and 200, in 56 background voxels at 0."
    answer={
      <>
        nonzero=False: background -0.36
        <br />
        nonzero=True: background 0
      </>
    }
    why="Without nonzero the zeros enter the mean and standard deviation. With it, the brain becomes exactly -1 and +1. MONAI uses the population standard deviation."
  />
);

const W2_MrZscore: Page = () => (
  <ConceptPage
    {...W2_S4}
    eyebrow="NormalizeIntensityd"
    title="MR gets a z-score per image."
    sub="Subtract the image's own mean, divide by its own standard deviation."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
        <CkNum n="01" title="nonzero=True" body="Statistics use only non-zero voxels. Zeros stay 0." />
        <CkNum n="02" title="channel_wise=True" body="One mean and standard deviation per channel, such as T2 and ADC in prostate MR." />
        <CkNum n="03" title="Per image, so no leakage" body="Each image uses only its own statistics. Dataset-wide statistics must come from the training split." />
      </div>
    }
    right={
      <div>
        <CkCodeBlock
          w={780}
          size={22}
          title={W2_NB(4)}
          code={`
NormalizeIntensityd(keys="image", nonzero=True,
                    channel_wise=True)
`}
        />
        <div style={{ marginTop: 28 }}>
          <Callout kicker="Why not a window?" title="MR has no fixed unit.">
            A fixed window would clip one hippocampus scan to all ones and leave another near zero.
          </Callout>
        </div>
      </div>
    }
    takeaway="CT gets a fixed HU window because HU are calibrated. MR gets a per-image z-score because it has no fixed unit. Crop and pad after intensity scaling, so the background is 0."
    takeawayAt="bottom"
  />
);

const W2_CtPipeline: Page = () => (
  <CodePage
    {...W2_S4}
    eyebrow="The full CT pipeline"
    title="One function builds the whole CT pipeline."
    file={W2_NB(4)}
    hl={[5, 7, 8]}
    codeWidth={1000}
    code={`
def make_ct_pipeline(pixdim=(1.5, 1.5, 2.0), device=None):
    return Compose([
        LoadImaged(keys=KEYS),
        EnsureChannelFirstd(keys=KEYS),
        EnsureTyped(keys=KEYS, device=device),
        Orientationd(keys=KEYS, axcodes="RAS", labels=None),
        Spacingd(keys=KEYS, pixdim=pixdim,
                 mode=("bilinear", "nearest")),
        ScaleIntensityRanged(keys="image", a_min=-57, a_max=164,
                             b_min=0.0, b_max=1.0, clip=True),
        CropForegroundd(keys=KEYS, source_key="image"),
        SpatialPadd(keys=KEYS, spatial_size=(96, 96, 96)),
    ])
`}
    explain={[
      ['1, 5', <>Pass <Code>torch.device("cuda")</Code> to resample on the GPU. Keep <Code>None</Code> in DataLoader workers.</>],
      ['6', <><Code>labels=None</Code> keeps the default and stops a FutureWarning.</>],
      ['7-8', 'Resample with one mode per key.'],
      ['9-11', <>Window first, so <Code>CropForegroundd</Code> sees air as 0 and crops to the body.</>],
      ['12', 'At least 96 voxels per axis, so a 96^3 patch fits.'],
    ]}
    note="Every step is deterministic, so CacheDataset can compute the output once and keep it."
  />
);

const W2_Divider5: Page = () => (
  <SectionDividerPage
    week={W2_LESSON.week}
    n={5}
    total={W2_SECTIONS.length}
    title={W2_SECTIONS[4]}
    sub="What a MetaTensor records, what inverse can undo, and what lazy mode changes."
    items={['applied_operations', 'inverse', 'pending_operations', 'Compose(lazy=True)', 'overrides']}
  />
);

W2_Divider5.transition = bloom;

const W2_MetaHistory: Page = () => (
  <CodePage
    {...W2_S5}
    eyebrow="MetaTensor"
    title="A MetaTensor records each spatial step."
    file={W2_NB(5)}
    hl={[3, 4]}
    code={`
meta = ct["image"].meta
print(meta["space"], tuple(meta["spatial_shape"].tolist()))
for op in ct["image"].applied_operations:
    print(op["class"], tuple(op["orig_size"]))
print(ct["label"].applied_operations[1]["extra_info"]["mode"])

# RAS (512, 512, 51)
# Orientation      (512, 512, 51)
# SpatialResample  (512, 512, 51)
# CropForeground   (272, 272, 126)
# SpatialPad       (267, 251, 126)
# nearest
`}
    explain={[
      ['1-2', <><Code>meta</Code> comes from the file header: space, original shape and more.</>],
      ['3-4', 'One record per spatial step, with the size it received.'],
      ['5', 'Each record keeps its settings, such as the label mode.'],
      ['7-12', 'The window and EnsureTyped leave no record, because they do not change the geometry.'],
    ]}
  />
);

const W2_InverseFlow: Page = () => (
  <ConceptPage
    {...W2_S5}
    eyebrow="Compose.inverse"
    title="inverse undoes each step in reverse order."
    sub="Week 7 uses it to map a prediction on the preprocessed grid back onto the original scan."
  >
    <W2_InverseDiagram />
    <Callout kicker="Same object, close but not exact">Invert with the pipeline object that wrote the records. A new copy raises an error. Exercise 3 measures what the round trip loses.</Callout>
  </ConceptPage>
);

const W2_PredictLazy: Page = () => (
  <PredictPage
    {...W2_S5}
    question="What does a lazy Spacingd leave behind?"
    file={W2_NB(5)}
    size={20}
    code={`
lazy_spacing = Spacingd(keys=KEYS, pixdim=(1.5, 1.5, 2.0),
                        mode=("bilinear", "nearest"), lazy=True)
pending = lazy_spacing(to_ras(sample))
print(tuple(pending["image"].shape))
print(len(pending["image"].pending_operations))
`}
    context="spleen_19 is 512 x 512 x 51 before the call. What do the two prints show?"
    answer={
      <>
        (1, 512, 512, 51)
        <br />1 pending operation
      </>
    }
    why="Spacingd has not resampled anything yet. The new shape, (272, 272, 126), exists only as a plan, and peek_pending_shape() returns it."
  />
);

const W2_LazyFuse: Page = () => (
  <ConceptPage
    {...W2_S5}
    eyebrow="Lazy resampling"
    title="Lazy mode fuses spatial steps into one resample."
    sub="Pending steps run at the end, or when a transform needs voxels. The MONAI docs call it experimental."
  >
    <W2_LazyDiagram />
  </ConceptPage>
);

const W2_LazyBug: Page = () => (
  <ConceptPage
    {...W2_S5}
    eyebrow="Audit every change"
    title="In 1.6.1, lazy mode ignores the mode you asked for."
    split={1000}
    gap={60}
    left={
      <CkCodeBlock
        w={1000}
        title={W2_NB(5)}
        hl={[3, 4, 5]}
        code={`
lazy = make_spatial_pipeline(lazy=True)(spleen["spleen_19"])
# same shape, affine, spacing, orientation, and then:
# FAIL label values: 1102 unique values
per_key = {"image": {"mode": "bilinear"},
           "label": {"mode": "nearest"}}
pipeline = make_spatial_pipeline(lazy=True, overrides=per_key)
fixed = pipeline(spleen["spleen_19"])
# PASS label values [0, 1]; labels equal the eager ones
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26, paddingTop: 4 }}>
        <CkNum n="01" title="Why" body="The fused resample never reads the stored mode. This is MONAI issue #6850, still open." />
        <CkNum n="02" title="Not a complete fix" body="One fused grid cannot mix border and constant padding, so spleen_3 still differs." />
        <CkNum n="03" title="Course policy" body="We keep lazy=False after this week." />
      </div>
    }
    takeaway="Metadata makes spatial preprocessing reversible, but never exactly and never for intensity steps. A setting meant only to save time can still change results, so audit after every change."
    takeawayAt="bottom"
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Orientation, spacing and size
  W2_Divider3: `This section builds the spatial part of the pipeline: orientation, spacing and size. We audit after each step, and we meet the first silent failure that the audits catch. Allow about 18 minutes for this section.`,
  // Orientationd pair
  W2_OrientationPair: `Week 1 showed Orientation on one volume. Orientationd does the same to every key. We make an LPS copy of spleen_19, as another hospital's export might store it, and bring it back to RAS. The arrays differ before and match exactly after, and the spleen's centre in world millimetres is the same in both copies.`,
  // Reading a FutureWarning
  W2_ReadWarning: `The first Orientationd call printed this warning. Reading the source shows two things. The decorator has no version numbers, so it warns every time. The default is already None, which reads the axis letters in the affine's world convention, so RAS always means patient right, anterior, superior. The space field names that world convention. It does not describe the storage order. Week 1 passed labels equals None and promised this explanation. From here on the course always passes it explicitly.`,
  // Predict: shape
  W2_PredictShape: `Ask for the full shape after Spacingd to 1.5 by 1.5 by 2 millimetres. A quick estimate gives 127 or 128 slices, but MONAI gives 126, because it scales the distance between the first and last voxel centres and then adds one. In-plane, 512 voxels at 0.797 millimetres become 272.`,
  // Spacing audit
  W2_SpacingAudit: `This is spleen_19 after Spacingd, drawn with show_planes. audit_pair passes all five checks: a real affine, the target spacing, RAS, image and label on one grid, and label values 0 and 1. The coronal and sagittal views are now built from 2 millimetre slices.`,
  // Pad or crop
  W2_PadOrCrop: `Networks and batching often need a minimum or an exact size. SpatialPadd only pads, so it never removes data. ResizeWithPadOrCropd forces the size by padding short axes and cropping long ones around the centre. Both pad with zero, which is air after the CT window but water in raw HU, so pad after scaling.`,
  // Predict: central crop
  W2_PredictCrop: `spleen_38 is a long scan, from the pelvis to the top of the liver. Ask how much of the spleen survives a central crop to 128 slices. None of it does. The code runs, the shape is exactly what we asked for, and only the label_present audit fails.`,
  // Central crop
  W2_CentralCrop: `Networks and batching often need a fixed size. ResizeWithPadOrCropd forces one by padding short axes and cropping long ones around the centre. spleen_38 is a long scan, from the pelvis to the top of the liver, 304 by 304 by 248 voxels after resampling to 1.5 by 1.5 by 2 millimetres. A central crop to 224 by 224 by 128 keeps slices 60 to 187, and the spleen sits on slices 192 to 221, above the orange lines. The output has exactly the shape you asked for, nothing raises an error, and no spleen is left. Three other cases in the table lose part of the spleen. Pad to a minimum size with SpatialPadd instead, and crop only around the anatomy, as label-aware patch samplers do.`,
  // Divider: Intensity normalization and foreground cropping
  W2_Divider4: `This section turns to intensity. CT gets a fixed window in Hounsfield units, MR gets a z-score per image, and once air is zero we can crop to the body. Allow about 12 minutes for this section.`,
  // CT window
  W2_CtWindow: `The MONAI spleen tutorial and the Model Zoo spleen bundle both map minus 57 to 164 HU onto 0 to 1 with clipping. That is a soft-tissue window with a centre of about 54 and a width of 221 HU. Air maps to 0, water to 0.26 and a spleen voxel at 108 HU to 0.75. clip defaults to False, which would leave air at minus 4.3, so always pass clip equals True.`,
  // Before and after the window
  W2_HistWindow: `These are the histograms of spleen_19 before and after the window, on a log scale. Everything below minus 57 HU piles up at zero and everything above 164 at one. The soft tissue in between keeps its contrast, which is where the spleen is.`,
  // Crop to the body
  W2_CropFg: `Once air is zero, CropForegroundd keeps the bounding box of the voxels above zero and records it in the dictionary. Here it trims only a little, because the patient nearly fills the field of view and the scanner table counts as foreground too. On scans with more air around the patient it removes much more.`,
  // Predict: nonzero
  W2_PredictNonzero: `This toy has a brain of eight voxels at 100 and 200 surrounded by zeros. Ask whether the background stays zero after NormalizeIntensityd with the default settings. It does not. The background becomes minus 0.36. With nonzero equals True it stays zero and the brain becomes exactly minus 1 and plus 1.`,
  // MR z-score
  W2_MrZscore: `MR has no fixed unit, so a fixed window would clip one scan to all ones and leave another near zero. NormalizeIntensityd instead normalises each image by its own mean and standard deviation, a z-score. With nonzero equals True the statistics come from the non-zero voxels only and zeros stay zero, so empty background doesn't drag the statistics down. On a toy brain of eight voxels at 100 and 200 surrounded by zeros, the default turns the background into minus 0.36, and nonzero keeps it at zero with the brain at exactly minus 1 and plus 1. channel_wise equals True gives each channel its own statistics, which matters for multi-channel MR such as the Decathlon prostate task, which stacks a T2-weighted image and an ADC map. Per-image statistics use nothing from other patients. Statistics over a whole dataset are different, and they must come from the training split only.`,
  // CT pipeline
  W2_CtPipeline: `This is the whole CT pipeline, built by one function so you can change the spacing and the device. With a CUDA device, EnsureTyped moves the tensors to the GPU and Spacingd resamples there. That works when you call the pipeline in your own process. PyTorch can't use CUDA in DataLoader workers started with fork, which is how Linux starts them by default up to Python 3.13, so leave the device as None in workers, or load in threads. labels equals None on Orientationd states the current default, which reads the axis letters in the world convention, and stops a FutureWarning that MONAI 1.6.1 prints otherwise. The window comes before CropForegroundd, which keeps the bounding box of the voxels above zero, so it crops to the body. The final pad guarantees at least 96 voxels per axis, so a 96-cubed patch always fits. None of the 41 spleen cases needs it, but smaller scans would. On spleen_19 the output is RAS at 1.5 by 1.5 by 2 millimetres, with image and label on one grid and label values 0 and 1. Every step is deterministic, so a CacheDataset can compute the output once and keep it.`,
  // Divider: Metadata, inverses and lazy resampling
  W2_Divider5: `This section looks at what MONAI records about every step. Those records make pipelines reversible. Then we look at what lazy resampling changes. Allow about 15 minutes for this section.`,
  // MetaTensor history
  W2_MetaHistory: `A MetaTensor carries the metadata from the file and a list called applied_operations, with one record per spatial step. Each record keeps the size it received and the settings it used, including the nearest mode for the label. The window and EnsureTyped leave no record because they do not change the geometry.`,
  // Inverse
  W2_InverseFlow: `inverse goes through the pipeline's own transforms from the last to the first. Each one takes the newest record off the data, checks that it wrote that record, and undoes its step: it removes the padding, pads back the crop, resamples back with the recorded mode and undoes the orientation. So you must invert with the same pipeline object. A freshly built copy raises an error, and Week 7's Invertd takes the pipeline object for this reason. The window has no record, so inverse skips it, and a real round trip is close but not exact, which Exercise 3 measures.`,
  // Predict: lazy
  W2_PredictLazy: `With lazy equals True, Spacingd does not resample. It adds a pending operation. We call it directly because inside a default Compose, which has lazy equals False, it would run eagerly anyway. Ask what the two prints show. The shape is still 512 by 512 by 51 with one pending operation, and the new shape exists only as a plan.`,
  // Lazy fuse
  W2_LazyFuse: `In eager mode every transform returns a new array. In lazy mode the spatial transforms only add pending operations, and MONAI fuses them into one resample when the pipeline ends or a transform needs the voxels. The MONAI documentation calls the feature experimental.`,
  // Lazy bug
  W2_LazyBug: `Run the same pipeline lazily and the label audit fails. In 1.6.1 the fused resample ignores the mode you asked for, per key or uniform, and interpolates the label, which is MONAI issue 6850. Passing overrides per key fixes it here, but where the pipeline pads, one fused grid cannot mix border and constant padding, so the images still differ near the edge. So the course keeps lazy equals False, and the lesson is to audit after every change, even one that is only meant to save time.`,
};
// </notes>
