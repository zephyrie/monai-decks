/**
 * Module orientation-windows: Orientation and intensity windows
 *
 * Copied from the MONAI Core course, week 1 sections 4-5 (pages 28-41, without the audit exercise), commit 9083afd by tools/import_course.py. Week names carry the `W1_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W1_imgLrRl from '@assets/course/w01/lr_rl_raw.png';
import W1_imgRadio from '@assets/course/w01/lr_axial_radio.png';
import W1_imgNeuro from '@assets/course/w01/lr_axial_neuro.png';
import W1_imgFlipped from '@assets/course/w01/flipped_label.png';
import W1_imgWindows from '@assets/course/w01/windows.png';
import W1_imgSpleenPlanes from '@assets/course/w01/spleen_planes.png';
import W1_imgTiles from '@assets/course/w01/matshow3d_hippocampus.png';

const W1_S4 = sectionChrome(W1_LESSON.week, 4, W1_SECTIONS[3]);

const W1_S5 = sectionChrome(W1_LESSON.week, 5, W1_SECTIONS[4]);

/** One axis-code panel: an axial outline (radiological view) with the i and j arrows (540 x 440). */
const W1_AxisPanel = ({ ox, code, example, iRight, jDown, caption }: { ox: number; code: string; example: string; iRight: boolean; jDown: boolean; caption: string }) => {
  const cx = ox + 270;
  const cy = 240;
  return (
    <g>
      <W1_Lbl x={cx} y={36} mono size={32} color={C.ink} weight={700}>
        {code}
      </W1_Lbl>
      <W1_Lbl x={cx} y={70} size={21}>
        {example}
      </W1_Lbl>
      <ellipse cx={cx} cy={cy} rx={170} ry={115} fill={C.panel} stroke={C.rule} strokeWidth={2} />
      <W1_Lbl x={ox + 70} y={cy + 8}>R</W1_Lbl>
      <W1_Lbl x={ox + 470} y={cy + 8}>L</W1_Lbl>
      <W1_Lbl x={cx} y={cy - 128}>A</W1_Lbl>
      <W1_Lbl x={cx} y={cy + 150}>P</W1_Lbl>
      <SvgArrow x1={cx} y1={cy} x2={iRight ? cx + 130 : cx - 130} y2={cy} color={C.blue} width={4} />
      <SvgArrow x1={cx} y1={cy} x2={cx} y2={jDown ? cy + 90 : cy - 90} color={C.tealText} width={4} />
      <W1_Lbl x={iRight ? cx + 112 : cx - 112} y={cy - 16} mono color={C.blue} weight={700} size={26}>
        i
      </W1_Lbl>
      <W1_Lbl x={cx + 24} y={jDown ? cy + 80 : cy - 66} anchor="start" mono color={C.tealText} weight={700} size={26}>
        j
      </W1_Lbl>
      <W1_Lbl x={cx} y={428} color={C.soft}>
        {caption}
      </W1_Lbl>
    </g>
  );
};

const W1_AxisCodesDiagram = () => (
  <svg width={1680} height={440} viewBox="0 0 1680 440" aria-hidden style={{ display: 'block' }}>
    <W1_AxisPanel ox={0} code="RAS" example="spleen_19.nii.gz, RL file" iRight={false} jDown={false} caption="i toward R, j toward A" />
    <W1_AxisPanel ox={570} code="LAS" example="LR file" iRight jDown={false} caption="i toward L, j toward A" />
    <W1_AxisPanel ox={1140} code="LPS" example="the DICOM series" iRight jDown caption="i toward L, j toward P" />
  </svg>
);

/** Five array cells along the patient's left-right axis (patient's right on the left). */
const W1_Strip = ({ ox, labels, toLeft, arrowText }: { ox: number; labels: string[]; toLeft: boolean; arrowText: string }) => (
  <g>
    <W1_Lbl x={ox + 40} y={96} color={C.muted}>
      R
    </W1_Lbl>
    <W1_Lbl x={ox + 600} y={96} color={C.muted}>
      L
    </W1_Lbl>
    <rect x={ox + 60} y={110} width={104} height={70} fill={C.light} stroke={C.blue} strokeWidth={2} />
    <rect x={ox + 164} y={110} width={104} height={70} fill={C.light} stroke={C.blue} strokeWidth={2} />
    <rect x={ox + 268} y={110} width={104} height={70} fill={C.white} stroke={C.blue} strokeWidth={2} />
    <rect x={ox + 372} y={110} width={104} height={70} fill={C.light} stroke={C.blue} strokeWidth={2} />
    <rect x={ox + 476} y={110} width={104} height={70} fill={C.light} stroke={C.blue} strokeWidth={2} />
    <W1_Lbl x={ox + 112} y={154} mono color={C.ink} weight={700}>
      {labels[0]}
    </W1_Lbl>
    <W1_Lbl x={ox + 216} y={154} mono color={C.ink} weight={700}>
      {labels[1]}
    </W1_Lbl>
    <W1_Lbl x={ox + 320} y={154} mono color={C.ink} weight={700}>
      ...
    </W1_Lbl>
    <W1_Lbl x={ox + 424} y={154} mono color={C.ink} weight={700}>
      {labels[2]}
    </W1_Lbl>
    <W1_Lbl x={ox + 528} y={154} mono color={C.ink} weight={700}>
      {labels[3]}
    </W1_Lbl>
    <SvgArrow x1={toLeft ? ox + 580 : ox + 60} y1={212} x2={toLeft ? ox + 60 : ox + 580} y2={212} color={C.blue} width={4} />
    <W1_Lbl x={ox + 320} y={250} color={C.blue} weight={700}>
      {arrowText}
    </W1_Lbl>
  </g>
);

/** The LR template before and after Orientation("RAS") (1680 x 420). */
const W1_OrientationDiagram = () => (
  <svg width={1680} height={420} viewBox="0 0 1680 420" aria-hidden style={{ display: 'block' }}>
    <W1_Lbl x={320} y={36} color={C.ink} weight={700} size={26}>
      LR file as stored: LAS
    </W1_Lbl>
    <W1_Strip ox={0} labels={['0', '1', '89', '90']} toLeft={false} arrowText="index i grows toward L" />
    <W1_Lbl x={320} y={320} mono color={C.ink} size={24}>
      first affine row [-2, 0, 0, 90]
    </W1_Lbl>
    <W1_Lbl x={320} y={360} color={C.soft}>
      voxel 0 at x = +90 mm (patient's right)
    </W1_Lbl>
    <SvgArrow x1={700} y1={145} x2={960} y2={145} color={C.tealText} width={4} />
    <W1_Lbl x={830} y={110} mono color={C.tealText} weight={700} size={22}>
      Orientation
    </W1_Lbl>
    <W1_Lbl x={830} y={190} mono color={C.tealText} size={21}>
      axcodes="RAS"
    </W1_Lbl>
    <W1_Lbl x={1340} y={36} color={C.ink} weight={700} size={26}>
      After Orientation: RAS
    </W1_Lbl>
    <W1_Strip ox={1020} labels={['90', '89', '1', '0']} toLeft arrowText="index i grows toward R" />
    <W1_Lbl x={1340} y={320} mono color={C.ink} size={24}>
      first affine row [2, 0, 0, -90]
    </W1_Lbl>
    <W1_Lbl x={1340} y={360} color={C.soft}>
      voxel 0 at x = -90 mm (patient's left)
    </W1_Lbl>
  </svg>
);

/** HU axis with the soft-tissue and lung windows (820 x 420). */
const W1_hx = (h: number) => 40 + ((h + 1400) * 740) / 3000;

const W1_WindowBar = ({ y, lo, hi, id, label }: { y: number; lo: number; hi: number; id: string; label: string }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#000000" />
        <stop offset="1" stopColor="#FFFFFF" />
      </linearGradient>
    </defs>
    <W1_Lbl x={40} y={y - 16} anchor="start" color={C.ink} weight={700}>
      {label}
    </W1_Lbl>
    <rect x={W1_hx(-1400)} y={y} width={W1_hx(lo) - W1_hx(-1400)} height={56} fill="#000000" />
    <rect x={W1_hx(lo)} y={y} width={W1_hx(hi) - W1_hx(lo)} height={56} fill={`url(#${id})`} />
    <rect x={W1_hx(hi)} y={y} width={W1_hx(1600) - W1_hx(hi)} height={56} fill="#FFFFFF" stroke={C.rule} strokeWidth={2} />
    <W1_Lbl x={W1_hx(lo)} y={y + 88} mono size={21} color={C.soft}>
      {String(lo)}
    </W1_Lbl>
    <W1_Lbl x={W1_hx(hi)} y={y + 88} mono size={21} color={C.soft}>
      {String(hi)}
    </W1_Lbl>
  </g>
);

const W1_WindowDiagram = () => (
  <svg width={820} height={430} viewBox="0 0 820 430" aria-hidden style={{ display: 'block' }}>
    <W1_WindowBar y={50} lo={-160} hi={240} id="win-soft" label="soft tissue: level 40, width 400" />
    <W1_WindowBar y={210} lo={-1350} hi={150} id="win-lung" label="lung: level -600, width 1500" />
    <line x1={W1_hx(-1400)} y1={370} x2={W1_hx(1600)} y2={370} stroke={C.ink} strokeWidth={2} />
    <line x1={W1_hx(-1000)} y1={362} x2={W1_hx(-1000)} y2={378} stroke={C.ink} strokeWidth={2} />
    <line x1={W1_hx(0)} y1={362} x2={W1_hx(0)} y2={378} stroke={C.ink} strokeWidth={2} />
    <line x1={W1_hx(1000)} y1={362} x2={W1_hx(1000)} y2={378} stroke={C.ink} strokeWidth={2} />
    <W1_Lbl x={W1_hx(-1000)} y={406} mono size={21}>
      -1000 air
    </W1_Lbl>
    <W1_Lbl x={W1_hx(0)} y={406} mono size={21}>
      0 water
    </W1_Lbl>
    <W1_Lbl x={W1_hx(1000)} y={406} mono size={21}>
      +1000 HU
    </W1_Lbl>
  </svg>
);

const W1_Divider4: Page = () => (
  <SectionDividerPage
    week={W1_LESSON.week}
    n={4}
    total={W1_SECTIONS.length}
    title={W1_SECTIONS[3]}
    sub="The same anatomy in different array orders, and the silent error of flipping by hand."
    items={['Axis codes', 'Orientation', 'Radiological view']}
  />
);

W1_Divider4.transition = bloom;

const W1_AxisCodes: Page = () => (
  <ConceptPage
    {...W1_S4}
    eyebrow="Axis codes"
    title="Axis codes say where each array axis points."
    sub="Axial outlines seen from the feet, so the patient's right is on the left. k points to the head in all three."
  >
    <W1_AxisCodesDiagram />
  </ConceptPage>
);

const W1_TwoTemplates: Page = () => (
  <ConceptPage
    {...W1_S4}
    eyebrow="Same brain, two files"
    title="Two files store one brain in opposite orders."
    sub="Slice k = 45 of the raw arrays of the NIfTI test images avg152T1 LR and RL."
    split={940}
    left={<CkShot src={W1_imgLrRl} w={940} h={543} fit="contain" dark alt="Axial slice 45 of the LR and RL templates, raw arrays, with mirrored letters" />}
    right={
      <div>
        <KV kw={230} k="LR file" v="LAS, [-2, 0, 0, 90]" />
        <KV kw={230} k="RL file" v="RAS, [2, 0, 0, -90]" />
        <div style={{ marginTop: 32 }}>
          <Callout kicker="NIfTI test data">"Any nifti-1 compliant viewing software should display these images identically."</Callout>
        </div>
        <div style={{ marginTop: 28, fontSize: 26, lineHeight: 1.45, color: C.soft }}>A raw plot shows the storage order. A viewer has to use the affine to show anatomy. "LR" and "RL" are file names. Above are each file's axis codes and the first row of its affine.</div>
      </div>
    }
  />
);

const W1_PredictOrientation: Page = () => (
  <PredictPage
    {...W1_S4}
    question="Equal as stored? Equal after Orientation?"
    file={`python · MONAI ${COURSE.monai}`}
    size={22}
    code={`
print("equal as stored:", torch.equal(lr, rl))
# labels=None is the default; passing it silences a warning
to_ras = Orientation(axcodes="RAS", labels=None)
lr_ras, rl_ras = to_ras(lr), to_ras(rl)
print("equal after RAS:", torch.equal(lr_ras, rl_ras))
same_affine = torch.allclose(lr_ras.affine, rl_ras.affine)
print("affines equal after RAS:", same_affine)
print("LR affine, first row:", lr_ras.affine[0].tolist())
`}
    context="lr and rl are the two template files, loaded with LoadImage(ensure_channel_first=True)."
    answer="False, then True and True"
    why="As stored, one array mirrors the other. Orientation flips the LR array and its affine, so the affine's first row goes from [-2, 0, 0, 90] to [2, 0, 0, -90]."
  />
);

const W1_OrientationMoves: Page = () => (
  <ConceptPage
    {...W1_S4}
    eyebrow="Orientation"
    title="Orientation moves the affine with the voxels."
    sub="It permutes and flips array axes and updates the affine to match. It does not interpolate."
  >
    <W1_OrientationDiagram />
    <Callout kicker="Same world position">Voxel i of the LR file sits where voxel 90 - i of the result sits. Only the storage order changed.</Callout>
  </ConceptPage>
);

const W1_DisplayViews: Page = () => (
  <ConceptPage
    {...W1_S4}
    eyebrow="Display conventions"
    title="Radiological and neurological views."
    sub="show_planes reorients with the affine and labels every edge. Its default is radiological."
    split={872}
    left={
      <div style={{ display: 'flex', gap: 40 }}>
        <CkShot src={W1_imgRadio} w={416} h={520} fit="contain" dark alt="LR template, axial, radiological view" caption="Radiological (default): the R reads correctly." />
        <CkShot src={W1_imgNeuro} w={416} h={520} fit="contain" dark alt="LR template, axial, neurological view" caption="Neurological (radiological=False): mirrored." />
      </div>
    }
    right={
      <div>
        <Bullets size={28} gap={18} items={["Radiological puts the patient's right on screen left.", 'Most clinical viewers use it.', 'Neurological is the mirror image.']} />
        <div style={{ marginTop: 36 }}>
          <Callout kicker="Both are correct">Both views use the affine, so both show the anatomy correctly. A plot of the raw array is neither, because it shows storage order.</Callout>
        </div>
      </div>
    }
  />
);

const W1_FlipFigure: Page = () => (
  <ConceptPage
    {...W1_S4}
    eyebrow="A silent failure"
    title="Flip only the array and the label changes sides."
    sub="torch.flip on the spleen label of spleen_19. The code runs; the label lies over the liver."
  >
    <CkShot src={W1_imgFlipped} w={1680} h={590} fit="contain" dark alt="spleen_19 with the spleen label mirrored onto the liver" />
  </ConceptPage>
);

const W1_Divider5: Page = () => (
  <SectionDividerPage
    week={W1_LESSON.week}
    n={5}
    total={W1_SECTIONS.length}
    title={W1_SECTIONS[4]}
    sub="CT windows for the screen and for the network, and views that use the affine."
    items={['Level and width', 'ScaleIntensityRange', 'show_planes', 'matshow3d']}
  />
);

W1_Divider5.transition = bloom;

const W1_WindowsConcept: Page = () => (
  <ConceptPage
    {...W1_S5}
    eyebrow="CT windows"
    title="A window picks which HU fill the grey scale."
    sub="Level is the centre, width the range. Below the window is black, above it white."
    left={<W1_WindowDiagram />}
    right={
      <DataTable
        columns={['Preset', 'L', 'W', 'Shows (HU)']}
        widths={['200px', '90px', '100px', '1fr']}
        mono={[1, 2, 3]}
        rows={[
          ['soft tissue', '40', '400', '-160 to 240'],
          ['abdomen', '60', '400', '-140 to 260'],
          ['lung', '-600', '1500', '-1350 to 150'],
          ['bone', '400', '1800', '-500 to 1300'],
          ['brain', '40', '80', '0 to 80'],
        ]}
      />
    }
  />
);

const W1_FourWindows: Page = () => (
  <ConceptPage
    {...W1_S5}
    eyebrow="CT windows"
    title="Same slice, four windows."
    sub="spleen_19 slice k = 33 shows the lung bases and the top of the spleen."
  >
    <CkShot src={W1_imgWindows} w={1680} h={400} fit="contain" dark alt="One CT slice in soft tissue, lung, bone and brain windows" />
    <Bullets size={28} gap={14} items={['The window changes only the picture, not the data.', 'Pick the window for the question you are asking.']} />
  </ConceptPage>
);

const W1_PredictWindow: Page = () => (
  <PredictPage
    {...W1_S5}
    question="What do air, water, 40 HU and bone become?"
    file={`python · MONAI ${COURSE.monai}`}
    size={22}
    code={`
lo, hi = window_limits(*WINDOWS["soft_tissue"])
window = ScaleIntensityRange(a_min=lo, a_max=hi, b_min=0.0,
                             b_max=1.0, clip=True)
no_clip = ScaleIntensityRange(a_min=lo, a_max=hi, b_min=0.0,
                              b_max=1.0)
values = torch.tensor([-1000.0, 0.0, 40.0, 1000.0])
print("a_min, a_max:", lo, hi)
print("clip=True: ", window(values))
print("clip=False:", no_clip(values))
`}
    context="Soft-tissue window: level 40, width 400. What are a_min and a_max?"
    answer={
      <>
        a_min, a_max: -160 240
        <br />
        clip=True: [0.0, 0.4, 0.5, 1.0]
        <br />
        clip=False: [-2.1, 0.4, 0.5, 2.9]
      </>
    }
    why="a_min = 40 - 200 and a_max = 40 + 200. clip defaults to False, so without it air becomes -2.1 and bone 2.9, outside the 0 to 1 range."
  />
);

const W1_ThreePlanes: Page = () => (
  <ConceptPage
    {...W1_S5}
    eyebrow="Three planes"
    title="show_planes labels every edge of three planes."
    takeaway="Pick the window for the question you are asking, clip when you scale data for a network, and judge anatomy only in a view that uses the affine."
    takeawayAt="bottom"
    split={1147}
    gap={60}
    left={<CkShot src={W1_imgSpleenPlanes} w={1147} h={410} fit="contain" dark alt="spleen_19 in axial, coronal and sagittal planes with the spleen label" caption={'show_planes(ct, spleen_label, window="abdomen")'} />}
    right={<Bullets size={28} gap={18} items={['Reoriented with the affine', 'Aspect from the spacing', 'Letters on every edge', 'Radiological by default']} />}
  />
);

const W1_QuickLook: Page = () => (
  <ConceptPage {...W1_S5} eyebrow="matshow3d" title="matshow3d gives a quick look at the raw array.">
    <CkCodeBlock
      w={1300}
      title={`python · MONAI ${COURSE.monai}`}
      code={`
mr = loader(hippo[0]["image"])
title = f"{case_id(hippo[0]['image'])}: every 4th slice, raw order"
fig, _ = matshow3d(mr[0], frame_dim=-1, every_n=4, frames_per_row=5,
                   cmap="gray", figsize=(10, 4), title=title)
plt.show()
`}
    />
    <CkShot src={W1_imgTiles} w={1305} h={360} fit="contain" dark alt="Every fourth axial slice of a hippocampus MR crop tiled by matshow3d" />
  </ConceptPage>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Orientation
  W1_Divider4: `This section is about left and right. We read axis codes, reorder arrays with Orientation, compare display conventions, and see the silent error of flipping an array by hand. About 15 minutes for this section.`,
  // Axis codes
  W1_AxisCodes: `Axis codes give one letter per array axis, naming the direction its index grows toward in the patient. RAS means i grows toward the right, j toward the front and k toward the head. The LR template is stored LAS, and the DICOM series loaded earlier is LPS. We view the outlines from the feet, as a radiological viewer does, so the patient's right is on the screen's left.`,
  // Same brain, two storage orders
  W1_TwoTemplates: `These two files from the NIfTI test data hold the same average brain, stored in opposite left-right order, each with a correct header. Plot the raw arrays at the same slice index and the letters drawn into the image are mirrored in one of them. The NIfTI authors' test is that compliant software shows the two files identically, which only works if the software uses the affine. LR and RL are the names the authors gave the files. On the right are the axis codes and the first row of each affine. The LR file is stored LAS, with minus 2 and 90 in that row, and the RL file RAS, with 2 and minus 90.`,
  // Predict: equal before and after
  W1_PredictOrientation: `Ask whether the two arrays are equal as stored, and after reorienting both to RAS, and give people a moment to write an answer. As stored they differ, because one is the mirror image of the other along the first axis. After Orientation, the arrays and the affines are identical. The LR file's first affine row changed from minus 2 and 90 to 2 and minus 90, so its flipped array still sits in the same place. The code passes labels=None, which is already the default in MONAI 1.6.1, only to silence a deprecation warning.`,
  // Orientation moves the affine with the voxels
  W1_OrientationMoves: `Orientation permutes and flips array axes, then updates the affine by the same permutation and flips. It does not interpolate. In the LR file, index 0 is at the patient's right, 90 millimetres from the midline. After reorienting, index 0 is at the patient's left. Voxel i of the original sits where voxel 90 minus i of the result sits. Only the storage order changed, and every voxel keeps its world position.`,
  // Radiological and neurological views
  W1_DisplayViews: `show_planes from course_utils reorients with the affine, sets the aspect ratio from the spacing and labels every edge. Its default is the radiological view used by most clinical viewers, with the patient's right on the left of the screen, where the letter R reads correctly. The neurological view is the mirror image. Both use the affine, so both show the anatomy correctly.`,
  // Flip the array, keep the affine
  W1_FlipFigure: `Now a common mistake. Suppose you mirror the spleen label with torch.flip, for example to match another image, and leave the affine alone. The code runs, and the label keeps its shape and its values, but a view that uses the affine draws it over the liver, on the patient's right. The spleen is on the patient's left. A few labels like this in a training set give the model examples of a spleen on the wrong side. Reorder arrays with Orientation, which changes the affine together with the voxels.`,
  // Divider: Looking at volumes
  W1_Divider5: `This section is about looking at volumes. We cover CT windows for the screen and for the network, then two ways to view a volume: show_planes, which uses the affine, and matshow3d for a quick look. About 10 minutes for this section.`,
  // A window picks which HU fill the grey scale
  W1_WindowsConcept: `CT values run from about -1000 to well over +1000 HU, but a screen shows about 256 shades of grey. A window has a level, its centre, and a width. Values below the window are black and values above it white. The presets in the table come from course_utils.viz.WINDOWS, and the diagram on the left draws the soft-tissue and lung windows on the HU axis.`,
  // Same slice, four windows
  W1_FourWindows: `This is one slice of spleen_19 near the lung bases in four windows. The soft-tissue window separates the organs, the lung window shows the airways and vessels in the lung while the organs turn uniform grey, the bone window shows the inside of the vertebra, and the narrow brain window, only 80 HU wide, turns most of the slice black or white. The data are the same in all four; only the picture changes.`,
  // Predict: ScaleIntensityRange
  W1_PredictWindow: `For a network we apply the same idea with ScaleIntensityRange, which maps a_min and a_max to b_min and b_max. Ask for a_min and a_max of the soft-tissue window and the four outputs before revealing them. The window runs from -160 to 240, so water maps to 0.4 and the level to 0.5, while clipping sets air to 0 and bone to 1. Without clip=True, which is not the default, air becomes -2.1 and bone 2.9.`,
  // show_planes
  W1_ThreePlanes: `show_planes is the view to use for anatomy. It reorients to RAS with the affine, uses the spacing for the aspect ratio so 5 millimetre slices do not look squashed, and labels every edge with R, L, A, P, S and I. Here the spleen is on the patient's left, the right of the screen, as it should be. The takeaway for the section is to pick the window for your question, clip when you scale for a network, and judge anatomy only in a view that uses the affine.`,
  // matshow3d
  W1_QuickLook: `matshow3d from monai.visualize tiles many slices of a volume into one grid. Here it shows every fourth axial slice of a hippocampus crop, which is a quick way to check that a volume loaded and is not empty or scrambled. It shows the raw array order with square pixels and no letters, so do not use it to judge left and right.`,
};
// </notes>
