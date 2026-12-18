/**
 * Module transforms-fundamentals: Why preprocess; array and dictionary transforms
 *
 * Copied from the MONAI Core course, week 2 sections 1-2 (pages 3-15), commit 9083afd by tools/import_course.py. Week names carry the `W2_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W2_imgMr from '@assets/course/w02/mr_percentiles.png';
import W2_imgScatter from '@assets/course/w02/spacing_scatter.png';
import W2_imgThinThick from '@assets/course/w02/thin_thick.png';
import W2_imgToy from '@assets/course/w02/toy_interp.png';

const W2_S1 = sectionChrome(W2_LESSON.week, 1, W2_SECTIONS[0]);

const W2_S2 = sectionChrome(W2_LESSON.week, 2, W2_SECTIONS[1]);

/** One panel of the kernel diagram: slices (to scale, 4 px per mm) across a 10 cm organ. */
const W2_SliceStack = ({ x0, mm, slices, label }: { x0: number; mm: number; slices: number; label: string }) => {
  const px = mm * 4;
  const top = 70;
  const lines = Array.from({ length: Math.floor(440 / px) + 1 }, (_, i) => top + i * px);
  const kTop = 290 - 1.5 * px;
  return (
    <g>
      <W2_SvgText x={x0 + 220} y={36} size={27} weight={700} color={C.ink}>
        {label}
      </W2_SvgText>
      <ellipse cx={x0 + 220} cy={290} rx={130} ry={200} fill={C.tealSoft} opacity={0.55} />
      {lines.map((y) => (
        <line key={y} x1={x0 + 40} y1={y} x2={x0 + 400} y2={y} stroke={C.soft} strokeWidth={1.2} opacity={0.5} />
      ))}
      <rect x={x0 + 40} y={kTop} width={360} height={3 * px} fill={C.teal} opacity={0.35} stroke={C.tealText} strokeWidth={3} />
      <line x1={x0 + 418} y1={kTop} x2={x0 + 418} y2={kTop + 3 * px} stroke={C.tealText} strokeWidth={3} />
      <W2_SvgText x={x0 + 440} y={300} size={30} weight={700} color={C.tealText} anchor="start">
        {`3 voxels = ${(3 * mm).toString()} mm`}
      </W2_SvgText>
      <W2_SvgText x={x0 + 440} y={346} size={25} anchor="start">
        {`spleen on ${slices} slices`}
      </W2_SvgText>
    </g>
  );
};

const W2_KernelDiagram = () => (
  <svg width={1680} height={540} viewBox="0 0 1680 540" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '150ms' }}>
      <W2_SliceStack x0={0} mm={1.5} slices={69} label="spleen_22 · 1.5 mm slices" />
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '450ms' }}>
      <W2_SliceStack x0={900} mm={8} slices={11} label="spleen_16 · 8 mm slices" />
    </g>
    <W2_SvgText x={840} y={530} size={21}>
      Drawn to scale at 4 px per mm, head to foot. The teal band is what a 3 x 3 x 3 kernel sees along this axis.
    </W2_SvgText>
  </svg>
);

/** Dictionary flow: image and label go through every transform, `case` passes through. */
const W2_DictFlowDiagram = () => (
  <svg width={1680} height={400} viewBox="0 0 1680 400" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '100ms' }}>
      <rect x={330} y={50} width={300} height={250} rx={16} fill={C.light} stroke="#B7DCE8" strokeWidth={2} />
      <rect x={690} y={50} width={330} height={250} rx={16} fill={C.light} stroke="#B7DCE8" strokeWidth={2} />
      <rect x={1080} y={50} width={300} height={250} rx={16} fill={C.light} stroke="#B7DCE8" strokeWidth={2} />
      <W2_SvgText x={480} y={34} size={25} weight={700} color={C.ink} mono>
        LoadImaged
      </W2_SvgText>
      <W2_SvgText x={855} y={34} size={25} weight={700} color={C.ink} mono>
        EnsureChannelFirstd
      </W2_SvgText>
      <W2_SvgText x={1230} y={34} size={25} weight={700} color={C.ink} mono>
        Spacingd
      </W2_SvgText>
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '350ms' }}>
      <SvgArrow x1={230} y1={115} x2={1436} y2={115} color={C.blue} />
      <SvgArrow x1={230} y1={235} x2={1436} y2={235} color={C.tealText} />
      <SvgArrow x1={230} y1={360} x2={1436} y2={360} dashed />
      <W2_SvgText x={480} y={150} size={21}>
        file to MetaTensor
      </W2_SvgText>
      <W2_SvgText x={855} y={150} size={21}>
        add channel axis
      </W2_SvgText>
      <W2_SvgText x={1230} y={150} size={23} weight={700} color={C.blue} mono>
        bilinear
      </W2_SvgText>
      <W2_SvgText x={1230} y={270} size={23} weight={700} color={C.tealText} mono>
        nearest
      </W2_SvgText>
      <W2_SvgText x={830} y={392} size={21}>
        not in keys, so left unchanged
      </W2_SvgText>
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '600ms' }}>
      <SvgNode x={0} y={75} w={230} h={80} title='"image"' sub="file path" mono />
      <SvgNode x={0} y={195} w={230} h={80} title='"label"' sub="file path" mono />
      <SvgNode x={0} y={320} w={230} h={80} title='"case"' sub='"spleen_19"' mono tone="tint" />
      <SvgNode x={1440} y={75} w={240} h={80} title='"image"' sub="1 x 137 x 137 x 84" mono tone="blue" />
      <SvgNode x={1440} y={195} w={240} h={80} title='"label"' sub="values 0 and 1" mono tone="teal" />
      <SvgNode x={1440} y={320} w={240} h={80} title='"case"' sub="unchanged" mono tone="tint" />
    </g>
  </svg>
);

const W2_Divider1: Page = () => (
  <SectionDividerPage
    week={W2_LESSON.week}
    n={1}
    total={W2_SECTIONS.length}
    title={W2_SECTIONS[0]}
    sub="Scans differ in voxel spacing, intensity scale and storage order. A network sees only the array."
    items={['Voxel spacing', 'Kernels count voxels', 'HU vs MR units', 'Three things to fix']}
  />
);

W2_Divider1.transition = bloom;

const W2_SpacingSpread: Page = () => (
  <ConceptPage
    {...W2_S1}
    eyebrow="Voxel spacing"
    title="The same organ arrives on different voxel grids."
    sub="Task09 Spleen, 41 labelled CT cases, one point per case. You surveyed them in Week 1."
    split={860}
    left={<CkShot src={W2_imgScatter} w={860} h={540} fit="contain" dark alt="Scatter plot of in-plane spacing against slice spacing for 41 spleen CT cases" caption="NIfTI headers of all 41 cases, read with nibabel." />}
    right={
      <div style={{ paddingTop: 10 }}>
        <KV kw={300} k="In-plane spacing" v="0.61 to 0.98 mm" />
        <KV kw={300} k="Slice spacing" v="1.5 to 8.0 mm" />
        <KV kw={300} k="Field of view" v="314 to 500 mm" />
        <KV kw={300} k="Matrix in-plane" v="always 512 x 512" />
        <div style={{ marginTop: 34, fontSize: 28, lineHeight: 1.45, color: C.soft }}>
          The gap between slices varies more than fivefold. <Em>Voxel spacing</Em> is the distance between neighbouring voxel centres.
        </div>
      </div>
    }
  />
);

const W2_PredictSlices: Page = () => (
  <PredictPage
    {...W2_S1}
    question="How many slices show the spleen in each case?"
    context={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <KV kw={260} k="spleen_22" v="1.5 mm slices" />
        <KV kw={260} k="spleen_16" v="8.0 mm slices" />
        <div style={{ marginTop: 14 }}>Both spleens are of similar length, about 10 cm from head to foot.</div>
      </div>
    }
    answer="69 slices and 11 slices"
    why="That is 104 mm and 88 mm, only as precise as the slice spacing. In voxel space it is a factor of six for organs of similar size."
  />
);

const W2_KernelVoxels: Page = () => (
  <ConceptPage {...W2_S1} eyebrow="Why it matters" title="The same 3 x 3 x 3 kernel spans 4.5 mm or 24 mm." sub="A convolution learns weights for a fixed block of voxels, whatever size those voxels are.">
    <W2_KernelDiagram />
  </ConceptPage>
);

const W2_ThinThick: Page = () => (
  <ConceptPage
    {...W2_S1}
    eyebrow="Thin and thick slices"
    title="Similar anatomy gives different arrays."
    split={860}
    left={<CkShot src={W2_imgThinThick} w={860} h={614} fit="contain" dark alt="spleen_22 and spleen_16 in three planes, spleen in yellow" />}
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, paddingTop: 10 }}>
        <CkNum n="01" title="Axial views look alike" body="In-plane spacing is similar: 0.97 mm and 0.79 mm." />
        <CkNum n="02" title="8 mm slices look blocky" body="Coronal and sagittal views of spleen_16 come from a few thick slices." />
        <CkNum n="03" title="show_planes keeps true proportions" body="It uses the spacing for the aspect ratio, so the shapes are to scale." />
      </div>
    }
  />
);

const W2_IntensityUnits: Page = () => (
  <ConceptPage
    {...W2_S1}
    eyebrow="Intensity"
    title="CT has units. MR does not."
    sub="Decathlon Task04 Hippocampus, 99th percentile of each of the 260 labelled MR images, from one scanner and sequence."
    left={<CkShot src={W2_imgMr} w={1060} h={386} fit="contain" dark alt="Strip plot of 99th-percentile MR intensity on a log scale, in three groups" caption="Values span 89 to about 500,000. The lowest group is exactly the 55 files stored as 8-bit integers." />}
    split={1060}
    gap={60}
    right={
      <div>
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.14em', color: C.tealText }}>CT, IN HOUNSFIELD UNITS</div>
        <KV kw={250} k="Water" v="0 HU" />
        <KV kw={250} k="Air" v="-1000 HU" />
        <KV kw={250} k="Stored minimum" v="-1024 HU" />
        <KV kw={250} k="Spleen mean, 3 cases" v="49 to 145 HU" />
        <div style={{ marginTop: 18, fontSize: 24, lineHeight: 1.45, color: C.muted }}>Every case was scanned after a contrast injection. Dose and timing change how bright the spleen is.</div>
      </div>
    }
  />
);

const W2_ThreeThings: Page = () => (
  <ConceptPage
    {...W2_S1}
    eyebrow="What to make consistent"
    title="Three things to fix before training."
    takeaway="Make orientation, voxel spacing and intensity scale consistent across cases. Otherwise the network has to learn the scanner as well as the anatomy."
    takeawayAt="bottom"
  >
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40 }}>
      <CkCard kicker="Orientation" title="One axis order" body="Every case in RAS, so index directions mean the same thing." accent={C.blue} h={300} />
      <CkCard kicker="Spacing" title="One voxel size" body="Resample to a target spacing, with the right mode per key." accent={C.teal} h={300} />
      <CkCard kicker="Intensity" title="One value range" body="A fixed HU window for CT, a per-image z-score for MR." accent={C.amber} h={300} />
    </div>
  </ConceptPage>
);

const W2_Divider2: Page = () => (
  <SectionDividerPage
    week={W2_LESSON.week}
    n={2}
    total={W2_SECTIONS.length}
    title={W2_SECTIONS[1]}
    sub="You configure a transform once and call it many times. Dictionaries keep image and label in step."
    items={['Spacing', 'Interpolation mode', 'Compose', 'LoadImaged', 'Spacingd']}
  />
);

W2_Divider2.transition = bloom;

const W2_PredictToy: Page = () => (
  <PredictPage
    {...W2_S2}
    question="What values will the resampled toy label hold?"
    file={W2_NB(2)}
    size={21}
    code={`
toy_label = torch.zeros(1, 6, 6, 6)
toy_label[:, 2:4, 2:4, 2:4] = 1         # a 2 x 2 x 2 cube
# 2 mm voxels: affine diag(2, 2, 2, 1), as a MetaTensor

for mode in ["bilinear", "nearest"]:
    resample = Spacing(pixdim=(1.0, 1.0, 1.0), mode=mode)
    out = resample(toy_label)
    print(mode, torch.unique(out.round(decimals=3)).tolist())
`}
    context="The label holds only 0 and 1 before the call."
    answer={
      <>
        bilinear: 0, 0.125, 0.25, 0.5, 1
        <br />
        nearest: 0, 1
      </>
    }
    why="Bilinear blends neighbours, weighting each by how close it is. At the cube's edge that creates fractions. Nearest copies one neighbour's value."
  />
);

const W2_BlendOrCopy: Page = () => (
  <ConceptPage
    {...W2_S2}
    eyebrow="Interpolation mode"
    title="Blend for images, copy for labels."
    split={860}
    left={<CkShot src={W2_imgToy} w={860} h={462} fit="contain" dark alt="Toy label resampled with bilinear and nearest. Bilinear shows 0.25 and 0.5 at the edges" caption="A 2 x 2 x 2 cube label resampled from 2 mm to 1 mm, middle slice. Fractions appear only with bilinear." />}
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36, paddingTop: 10 }}>
        <CkNum n="01" title="You configure a transform once" body={<><Code>Spacing(pixdim=..., mode=...)</Code>, then call it on any volume.</>} />
        <CkNum n="02" title="bilinear suits intensities" body="It gives a smooth estimate between voxels, trilinear in 3D." />
        <CkNum n="03" title="nearest is right for labels" body={<>A voxel is spleen or not spleen. The default <Code>mode</Code> is bilinear.</>} />
      </div>
    }
  />
);

const W2_ArrayPipelines: Page = () => (
  <CodePage
    {...W2_S2}
    eyebrow="Array transforms"
    title="Array transforms take and return one array."
    file={W2_NB(2)}
    hl={[3, 7]}
    code={`
image_pipeline = Compose([
    LoadImage(image_only=True), EnsureChannelFirst(),
    Spacing(pixdim=(3.0, 3.0, 3.0), mode="bilinear"),
])
label_pipeline = Compose([
    LoadImage(image_only=True), EnsureChannelFirst(),
    Spacing(pixdim=(3.0, 3.0, 3.0), mode="nearest"),
])
image = image_pipeline(spleen["spleen_19"]["image"])
label = label_pipeline(spleen["spleen_19"]["label"])
print(tuple(image.shape), tuple(label.shape))
# (1, 137, 137, 84) (1, 137, 137, 84)
`}
    explain={[
      ['1', <><Code>Compose</Code> calls each transform on the output of the previous one.</>],
      ['2', <><Code>EnsureChannelFirst</Code> adds the channel axis: (C, x, y, z).</>],
      ['3, 7', 'Same geometry, different modes. You keep both in step by hand.'],
      ['9-12', 'The shapes match now. Change pixdim in one and not the other, and nothing fails until much later.'],
    ]}
  />
);

const W2_DictFlow: Page = () => (
  <ConceptPage
    {...W2_S2}
    eyebrow="Dictionary transforms"
    title="Dictionaries keep image and label together."
    sub={<>Names end in <Code>d</Code>. They act on every entry in <Code>keys</Code> and pass the rest through.</>}
  >
    <W2_DictFlowDiagram />
  </ConceptPage>
);

const W2_DictCode: Page = () => (
  <ConceptPage
    {...W2_S2}
    eyebrow="Compose with dictionary transforms"
    title="One pipeline sets a mode for each key."
    sub={<>Transforms ending in <Code>d</Code> act on every entry in <Code>keys</Code>, so image and label get the same geometry.</>}
    split={1000}
    gap={60}
    left={
      <CkCodeBlock
        w={1000}
        size={21}
        title={W2_NB(2)}
        hl={[5, 6]}
        code={`
KEYS = ["image", "label"]
pair_pipeline = Compose([
    LoadImaged(keys=KEYS),
    EnsureChannelFirstd(keys=KEYS),
    Spacingd(keys=KEYS, pixdim=(3.0, 3.0, 3.0),
             mode=("bilinear", "nearest")),
])
data = {"image": "imagesTr/spleen_19.nii.gz",
        "label": "labelsTr/spleen_19.nii.gz",
        "case": "spleen_19"}
pair = pair_pipeline(data)
print(pair["case"], torch.unique(pair["label"]).tolist())
# spleen_19 [0.0, 1.0]
part = pair_pipeline(data, end=2)  # the first 2 steps only
`}
      />
    }
    right={
      <div>
        <CkExplainItem line="5-6" text="One mode per key, in the same order as KEYS." />
        <CkExplainItem line="8-13" text={<>A dict of file paths, laid out as in the Decathlon download. <Code>"case"</Code> is not in <Code>keys</Code>, so it passes through.</>} />
        <CkExplainItem line="14" text={<><Code>end=k</Code> runs only the first k transforms, to find the step where output goes wrong.</>} />
      </div>
    }
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Why preprocess medical images
  W2_Divider1: `This section is the motivation. Scans from one public dataset already differ in voxel spacing, intensity scale and, across sources, storage order. Allow about 10 minutes for this section.`,
  // Spacing spread
  W2_SpacingSpread: `You surveyed these 41 spleen CTs in Week 1. Here is the same data as a plot. Every case has a 512 by 512 matrix in-plane, but it covers anything from 31 to 50 centimetres. The gap between slices runs from 1.5 to 8 millimetres. Voxel spacing is the distance between neighbouring voxel centres, and it is the first thing a preprocessing pipeline has to make consistent.`,
  // Predict: slices
  W2_PredictSlices: `Ask learners to write down a number for each case before you reveal it. Both spleens are about 10 centimetres long, so the question is how many slices fit into 10 centimetres at 1.5 and at 8 millimetres. The answer is 69 against 11, a factor of six in voxel space for organs of similar size.`,
  // Kernel counts voxels
  W2_KernelVoxels: `The CT examples in this talk come from Task09 of the Medical Segmentation Decathlon, 41 labelled spleen CT scans. Every scan has a 512 by 512 matrix in-plane, but the gap between slices runs from 1.5 to 8 millimetres. Both spleens in the diagram are about 10 centimetres long, so spleen_22 shows it on 69 slices and spleen_16 on 11. A 3 by 3 by 3 kernel covers three voxels along each axis whatever their size, so head to foot it sees 4.5 millimetres in one scan and 24 in the other. Without resampling, the same filter sees the same anatomy at scales more than five times apart. The diagram is drawn to scale.`,
  // Thin and thick
  W2_ThinThick: `The axial views look alike because in-plane spacing is similar. The coronal and sagittal views of spleen_16 are built from only a few thick slices, so the spleen looks blocky. show_planes uses the spacing for the aspect ratio, so these shapes are to scale.`,
  // Intensity units
  W2_IntensityUnits: `CT values are in Hounsfield units. By definition water is 0 and air is minus 1000, and these files store empty space as minus 1024. Every case was scanned after a contrast injection, and dose and timing change how bright the spleen is. In three sample cases its mean runs from about 50 to 145 HU. MR has no fixed unit at all. The plot shows the 99th percentile of each of the 260 labelled hippocampus images in the Decathlon, all from one scanner and sequence. They run from 89 to about 500,000, and the lowest group is exactly the files stored as 8-bit integers.`,
  // Three things
  W2_ThreeThings: `So before training you make three things consistent across cases. Every case goes to one axis order, RAS, so an index direction means the same thing in every scan. Every case is resampled to one voxel size, with the right interpolation mode for each key. And every case gets one value range, with a fixed window for CT and a z-score per image for MR. Otherwise the network has to learn the scanner as well as the anatomy.`,
  // Divider: Array and dictionary transforms
  W2_Divider2: `This section introduces transforms and Compose. We start with a toy label, then move to the dictionary transforms that the rest of the course uses. Allow about 12 minutes for this section.`,
  // Predict: toy values
  W2_PredictToy: `This toy label is a 2 by 2 by 2 cube of ones in a 6 by 6 by 6 volume with 2 millimetre voxels. Ask what values it holds after resampling to 1 millimetre with each mode. Bilinear gives fractions such as 0.125, 0.25 and 0.5 at the edge. Nearest keeps only 0 and 1.`,
  // Blend or copy
  W2_BlendOrCopy: `A transform is an object you configure once and call many times, such as Spacing with its pixdim and mode. The picture is a toy label, a 2 by 2 by 2 cube of ones in a 6 by 6 by 6 volume with 2 millimetre voxels, resampled to 1 millimetre. Bilinear blends neighbours, weighting each one by how close it is, which suits intensities. On a label it creates fractions such as 0.25 and 0.5 that mean nothing, so labels need nearest. The default mode is bilinear, so you have to ask for nearest.`,
  // Array pipelines
  W2_ArrayPipelines: `Array transforms take one array and return one. To resample an image and its label this way we need two pipelines with the same geometry and different modes, highlighted on lines 3 and 7. That works, but you have to keep the two in step by hand, and a mismatch fails silently.`,
  // Dictionary flow
  W2_DictFlow: `Dictionary transforms, with names ending in d, solve this. They act on every entry listed in keys and pass everything else through, so the image and the label always get the same geometry. You give settings that must differ, such as the interpolation mode, per key.`,
  // Dictionary code
  W2_DictCode: `Dictionary transforms have names ending in d. They act on every entry listed in keys and pass everything else through, so the image and the label always get the same geometry. Settings that must differ, such as the interpolation mode, take one value per key in the order of KEYS, as on lines 5 and 6. The input is a dictionary of file paths, laid out as in the Decathlon download, plus a case name that passes through untouched. Calling the pipeline with end equals k runs only the first k transforms, which is how you find the step where something goes wrong.`,
};
// </notes>
