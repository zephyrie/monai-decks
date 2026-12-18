/**
 * Module imaging-basics: Medical images are measurements; DICOM, NIfTI and the affine
 *
 * Copied from the MONAI Core course, week 1 sections 1-2 (pages 3-18), commit 9083afd by tools/import_course.py. Week names carry the `W1_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W1_imgHand from '@assets/course/w01/mednist_hand.png';
import W1_imgCtAxial from '@assets/course/w01/ct_axial.png';
import W1_imgAniso from '@assets/course/w01/anisotropic.png';
import W1_imgCtSmall from '@assets/course/w01/ct_small_regions.png';
import W1_imgMrCrops from '@assets/course/w01/mr_two_crops.png';

const W1_S1 = sectionChrome(W1_LESSON.week, 1, W1_SECTIONS[0]);

const W1_S2 = sectionChrome(W1_LESSON.week, 2, W1_SECTIONS[1]);

/** "The array" vs "what the scanner measured" for the toy 4 x 2 grid (820 x 400). */
const W1_VoxelDiagram = () => {
  const sq = 64;
  const cw = 40; // 0.5 mm at 80 px per mm
  const rh = 160; // 2.0 mm at 80 px per mm
  return (
    <svg width={820} height={400} viewBox="0 0 820 400" aria-hidden style={{ display: 'block' }}>
      <W1_Lbl x={148} y={64} color={C.ink} weight={700}>
        The array: 4 x 2 values
      </W1_Lbl>
      <W1_Lbl x={148} y={94} size={21}>
        (axes 0 and 2 shown)
      </W1_Lbl>
      <g>
        <rect x={20} y={110} width={sq} height={sq} fill={C.light} stroke={C.blue} strokeWidth={2} />
        <rect x={84} y={110} width={sq} height={sq} fill={C.light} stroke={C.blue} strokeWidth={2} />
        <rect x={148} y={110} width={sq} height={sq} fill={C.light} stroke={C.blue} strokeWidth={2} />
        <rect x={212} y={110} width={sq} height={sq} fill={C.light} stroke={C.blue} strokeWidth={2} />
        <rect x={20} y={174} width={sq} height={sq} fill={C.light} stroke={C.blue} strokeWidth={2} />
        <rect x={84} y={174} width={sq} height={sq} fill={C.light} stroke={C.blue} strokeWidth={2} />
        <rect x={148} y={174} width={sq} height={sq} fill={C.light} stroke={C.blue} strokeWidth={2} />
        <rect x={212} y={174} width={sq} height={sq} fill={C.light} stroke={C.blue} strokeWidth={2} />
      </g>
      <W1_Lbl x={148} y={280}>no sizes, no units</W1_Lbl>
      <SvgArrow x1={300} y1={174} x2={420} y2={174} color={C.tealText} />
      <W1_Lbl x={360} y={154} size={21} color={C.tealText} weight={700}>
        + spacing
      </W1_Lbl>
      <W1_Lbl x={520} y={22} color={C.ink} weight={700}>
        What the scanner measured
      </W1_Lbl>
      <g>
        <rect x={440} y={40} width={cw} height={rh} fill={C.white} stroke={C.tealText} strokeWidth={2} />
        <rect x={480} y={40} width={cw} height={rh} fill={C.white} stroke={C.tealText} strokeWidth={2} />
        <rect x={520} y={40} width={cw} height={rh} fill={C.white} stroke={C.tealText} strokeWidth={2} />
        <rect x={560} y={40} width={cw} height={rh} fill={C.white} stroke={C.tealText} strokeWidth={2} />
        <rect x={440} y={200} width={cw} height={rh} fill={C.white} stroke={C.tealText} strokeWidth={2} />
        <rect x={480} y={200} width={cw} height={rh} fill={C.white} stroke={C.tealText} strokeWidth={2} />
        <rect x={520} y={200} width={cw} height={rh} fill={C.white} stroke={C.tealText} strokeWidth={2} />
        <rect x={560} y={200} width={cw} height={rh} fill={C.white} stroke={C.tealText} strokeWidth={2} />
      </g>
      <W1_Lbl x={520} y={392} color={C.soft}>
        axis 0: 4 x 0.5 mm = 2.0 mm
      </W1_Lbl>
      <W1_Lbl x={620} y={190} anchor="start" color={C.soft}>
        axis 2:
      </W1_Lbl>
      <W1_Lbl x={620} y={222} anchor="start" color={C.soft}>
        2 x 2.0 mm
      </W1_Lbl>
      <W1_Lbl x={620} y={254} anchor="start" color={C.soft}>
        = 4.0 mm
      </W1_Lbl>
    </svg>
  );
};

/** A DICOM series folder, one file opened up, and LoadImage stacking it (1680 x 520). */
const W1_DicomSeriesDiagram = () => (
  <svg width={1680} height={520} viewBox="0 0 1680 520" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '150ms' }}>
      <rect x={20} y={40} width={280} height={340} rx={16} fill={C.panel} stroke={C.rule} strokeWidth={2} />
      <rect x={36} y={56} width={280} height={340} rx={16} fill={C.panel} stroke={C.rule} strokeWidth={2} />
      <rect x={52} y={72} width={280} height={340} rx={16} fill={C.white} stroke={C.rule} strokeWidth={2} />
      <rect x={68} y={88} width={280} height={340} rx={16} fill={C.white} stroke={C.tealText} strokeWidth={2} />
      <W1_Lbl x={208} y={130} mono size={22} color={C.ink} weight={700}>
        IM_0001.dcm
      </W1_Lbl>
      <rect x={128} y={160} width={160} height={160} rx={8} fill={C.navy} />
      <W1_Lbl x={208} y={250} size={21} color={C.tealSoft}>
        pixels
      </W1_Lbl>
      <W1_Lbl x={208} y={370} size={21}>
        + tags
      </W1_Lbl>
      <W1_Lbl x={184} y={480} color={C.soft}>
        a series folder: 51 files
      </W1_Lbl>
      <W1_Lbl x={184} y={510} size={21}>
        one per slice
      </W1_Lbl>
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '450ms' }}>
      <SvgArrow x1={380} y1={250} x2={500} y2={250} />
      <rect x={520} y={20} width={700} height={480} rx={18} fill={C.white} stroke={C.rule} strokeWidth={2} />
      <rect x={520} y={20} width={700} height={64} rx={18} fill={C.light} />
      <W1_Lbl x={870} y={62} mono size={24} color={C.ink} weight={700}>
        IM_0001.dcm
      </W1_Lbl>
      <W1_Lbl x={556} y={128} anchor="start" size={21} color={C.tealText} weight={700}>
        TAGS
      </W1_Lbl>
      <W1_Lbl x={556} y={170} anchor="start" color={C.ink}>
        Modality: CT
      </W1_Lbl>
      <W1_Lbl x={556} y={210} anchor="start" color={C.ink}>
        PixelSpacing
      </W1_Lbl>
      <W1_Lbl x={556} y={250} anchor="start" color={C.ink}>
        SliceThickness
      </W1_Lbl>
      <W1_Lbl x={556} y={290} anchor="start" color={C.ink}>
        ImagePositionPatient
      </W1_Lbl>
      <W1_Lbl x={556} y={330} anchor="start" color={C.ink}>
        ImageOrientationPatient
      </W1_Lbl>
      <W1_Lbl x={556} y={370} anchor="start" color={C.ink}>
        RescaleSlope, RescaleIntercept
      </W1_Lbl>
      <W1_Lbl x={556} y={410} anchor="start" color={C.ink}>
        InstanceNumber
      </W1_Lbl>
      <W1_Lbl x={556} y={450} anchor="start">
        PatientID, StudyDate, ...
      </W1_Lbl>
      <W1_Lbl x={936} y={128} anchor="start" size={21} color={C.tealText} weight={700}>
        PIXEL DATA
      </W1_Lbl>
      <rect x={936} y={160} width={240} height={240} rx={10} fill={C.navy} />
      <path d="M936 220 H1176 M936 280 H1176 M936 340 H1176 M996 160 V400 M1056 160 V400 M1116 160 V400" stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
      <W1_Lbl x={1056} y={450} mono size={21} color={C.soft}>
        512 x 512, int16
      </W1_Lbl>
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '750ms' }}>
      <SvgArrow x1={1236} y1={260} x2={1330} y2={260} color={C.tealText} />
      <SvgNode x={1340} y={195} w={340} h={130} title="LoadImage" sub="stacks them into a volume" tone="teal" mono />
    </g>
  </svg>
);

/** A NIfTI file: header, affine and voxels in one file (820 x 520). */
const W1_NiftiDiagram = () => (
  <svg width={820} height={520} viewBox="0 0 820 520" aria-hidden style={{ display: 'block' }}>
    <rect x={1} y={1} width={818} height={518} rx={18} fill={C.white} stroke={C.rule} strokeWidth={2} />
    <rect x={1} y={1} width={818} height={64} rx={18} fill={C.light} />
    <W1_Lbl x={410} y={44} mono size={24} color={C.ink} weight={700}>
      spleen_19.nii.gz
    </W1_Lbl>
    <W1_Lbl x={36} y={108} anchor="start" size={21} color={C.tealText} weight={700}>
      HEADER (348 BYTES)
    </W1_Lbl>
    <W1_Lbl x={36} y={146} anchor="start" mono pre size={22} color={C.ink}>
      dim     512 512 51
    </W1_Lbl>
    <W1_Lbl x={36} y={180} anchor="start" mono pre size={22} color={C.ink}>
      pixdim  0.797 0.797 5.0
    </W1_Lbl>
    <W1_Lbl x={36} y={236} anchor="start" size={21} color={C.tealText} weight={700}>
      AFFINE (VOXEL INDEX TO MM, RAS)
    </W1_Lbl>
    <rect x={36} y={252} width={560} height={160} rx={10} fill={C.navy} />
    <W1_Lbl x={60} y={290} anchor="start" mono pre size={22} color={CODE.text}>
      [ 0.797  0      0     -407.2 ]
    </W1_Lbl>
    <W1_Lbl x={60} y={324} anchor="start" mono pre size={22} color={CODE.text}>
      [ 0      0.797  0     -407.2 ]
    </W1_Lbl>
    <W1_Lbl x={60} y={358} anchor="start" mono pre size={22} color={CODE.text}>
      [ 0      0      5.0      0   ]
    </W1_Lbl>
    <W1_Lbl x={60} y={392} anchor="start" mono pre size={22} color={CODE.text}>
      [ 0      0      0        1   ]
    </W1_Lbl>
    <W1_Lbl x={36} y={460} anchor="start" size={21} color={C.tealText} weight={700}>
      VOXELS
    </W1_Lbl>
    <W1_Lbl x={36} y={494} anchor="start" mono pre size={22} color={C.ink}>
      512 x 512 x 51, float32 (HU)
    </W1_Lbl>
  </svg>
);

/** One axial body outline with two world axes, seen from the feet (400 x 520). */
const W1_WorldAxes = ({ ox, title, xRight, yDown, xText, yText }: { ox: number; title: string; xRight: boolean; yDown: boolean; xText: string; yText: string }) => {
  const cx = ox + 200;
  const cy = 260;
  return (
    <g>
      <W1_Lbl x={cx} y={40} color={C.ink} weight={700} size={26}>
        {title}
      </W1_Lbl>
      <ellipse cx={cx} cy={cy} rx={150} ry={105} fill={C.panel} stroke={C.rule} strokeWidth={2} />
      <W1_Lbl x={ox + 26} y={cy + 8} color={C.muted}>
        R
      </W1_Lbl>
      <W1_Lbl x={ox + 374} y={cy + 8} color={C.muted}>
        L
      </W1_Lbl>
      <W1_Lbl x={cx} y={cy - 120} color={C.muted}>
        A
      </W1_Lbl>
      <W1_Lbl x={cx} y={cy + 138} color={C.muted}>
        P
      </W1_Lbl>
      <SvgArrow x1={cx} y1={cy} x2={xRight ? cx + 120 : cx - 120} y2={cy} color={C.blue} width={4} />
      <SvgArrow x1={cx} y1={cy} x2={cx} y2={yDown ? cy + 85 : cy - 85} color={C.tealText} width={4} />
      <W1_Lbl x={xRight ? cx + 100 : cx - 100} y={cy - 14} color={C.blue} weight={700} mono>
        +x
      </W1_Lbl>
      <W1_Lbl x={cx + 30} y={yDown ? cy + 72 : cy - 62} color={C.tealText} weight={700} mono anchor="start">
        +y
      </W1_Lbl>
      <circle cx={cx} cy={cy} r={10} fill={C.white} stroke={C.ink} strokeWidth={2} />
      <path d={`M${cx - 6} ${cy - 6} L${cx + 6} ${cy + 6} M${cx + 6} ${cy - 6} L${cx - 6} ${cy + 6}`} stroke={C.ink} strokeWidth={2} />
      <W1_Lbl x={cx} y={442} color={C.soft}>
        {xText}
      </W1_Lbl>
      <W1_Lbl x={cx} y={474} color={C.soft}>
        {yText}
      </W1_Lbl>
      <W1_Lbl x={cx} y={506} size={21}>
        +z: into the screen (to the head)
      </W1_Lbl>
    </g>
  );
};

const W1_RasLpsDiagram = () => (
  <svg width={820} height={520} viewBox="0 0 820 520" aria-hidden style={{ display: 'block' }}>
    <W1_WorldAxes ox={0} title="DICOM: LPS" xRight yDown xText="+x to the patient's left" yText="+y to the back" />
    <W1_WorldAxes ox={420} title="NIfTI and MONAI: RAS" xRight={false} yDown={false} xText="+x to the patient's right" yText="+y to the front" />
  </svg>
);

const W1_Divider1: Page = () => (
  <SectionDividerPage
    week={W1_LESSON.week}
    n={1}
    total={W1_SECTIONS.length}
    title={W1_SECTIONS[0]}
    sub="What a voxel measures in CT and MR, and why every image has a size in millimetres."
    items={['Modalities', 'Voxels and spacing', 'Hounsfield units', 'MR intensities']}
  />
);

W1_Divider1.transition = bloom;

const W1_PhotoVsScan: Page = () => (
  <ConceptPage
    {...W1_S1}
    eyebrow="Medical images"
    title="A medical image is a measurement."
    sub="A MedNIST JPEG beside one slice of a CT volume, spleen_19."
    split={820}
    left={
      <div style={{ display: 'flex', gap: 40 }}>
        <CkShot src={W1_imgHand} w={390} h={390} fit="contain" dark alt="A MedNIST hand X-ray" caption="MedNIST hand X-ray: 64 x 64 pixels, values 0 to 255." />
        <CkShot src={W1_imgCtAxial} w={390} h={390} fit="contain" dark alt="One axial slice of the spleen_19 CT" caption="spleen_19: one slice of a 512 x 512 x 51 CT volume." />
      </div>
    }
    right={
      <DataTable
        columns={['', 'MedNIST', 'CT']}
        widths={['170px', '220px', '1fr']}
        rows={[
          ['Shape', '64 x 64', '512 x 512 x 51'],
          ['Values', '0 to 255', '-1024 to 1372 HU'],
          ['Voxel size', 'none', '0.8 x 0.8 x 5 mm'],
          ['Position', 'none', 'an affine, in mm'],
          ['File', 'JPEG', 'NIfTI or DICOM'],
        ]}
      />
    }
  />
);

const W1_Modalities: Page = () => (
  <ConceptPage {...W1_S1} eyebrow="Modalities" title="Each modality measures something different.">
    <DataTable
      columns={['Modality', 'What a voxel measures', 'Units', 'Dimensions']}
      widths={['300px', '1fr', '300px', '300px']}
      rows={[
        ['CT', 'How strongly tissue weakens an X-ray beam', 'Hounsfield units', '3D'],
        ['MR', 'Radio signal from hydrogen nuclei', 'None fixed', '3D, several sequences'],
        ['PET', 'Concentration of an injected tracer', 'Activity per mL (SUV)', '3D, over time'],
        ['X-ray radiograph', 'X-rays through the body, onto a detector', 'Detector values', '2D'],
        ['Ultrasound', 'Echoes of sound at tissue boundaries', 'Brightness', '2D, over time'],
        ['Digital pathology', 'Colour of stained tissue', 'RGB', '2D, very large'],
      ]}
    />
    <Callout kicker="Voxel">A voxel ("volume element") is one value for one small box of tissue. Most of this course works with 3D CT and MR volumes.</Callout>
  </ConceptPage>
);

const W1_VoxelSize: Page = () => (
  <ConceptPage
    {...W1_S1}
    eyebrow="Voxels and spacing"
    title="A voxel is a box with a size."
    sub="Spacing is the distance between voxel centres, in mm, along each axis."
    left={<W1_VoxelDiagram />}
    right={
      <div>
        <KV kw={250} k="shape" v="(4, 3, 2)" />
        <KV kw={250} k="spacing" v="(0.5, 0.5, 2.0) mm" />
        <KV kw={250} k="physical size" v="(2.0, 1.5, 4.0) mm" />
        <div style={{ marginTop: 32 }}>
          <Callout kicker="Anisotropic">Voxels longer on one axis than the others. Common in CT and MR.</Callout>
        </div>
      </div>
    }
    takeaway="A medical image is an array plus a spacing. The array alone does not tell you how big anything is."
  />
);

const W1_Anisotropic: Page = () => (
  <ConceptPage
    {...W1_S1}
    eyebrow="Anisotropic voxels"
    title="Voxels are often not cubes."
    split={700}
    left={<CkShot src={W1_imgAniso} w={694} h={600} fit="contain" dark alt="spleen_19 sagittal slice drawn with square pixels and with the true spacing" caption="spleen_19, sagittal slice through the spleen, abdomen window." />}
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, paddingTop: 20 }}>
        <CkNum n="01" title="0.797 x 0.797 x 5.0 mm" body="Each voxel is more than 6 times taller than it is wide." />
        <CkNum n="02" title="Square pixels squash the body" body="Drawing voxels as cubes shrinks head to foot by a factor of about 6." />
        <CkNum n="03" title="A network sees only the array" body="So in Week 2 we resample every case to one spacing." />
      </div>
    }
  />
);

const W1_CtStored: Page = () => (
  <CodePage
    {...W1_S1}
    eyebrow="CT in DICOM"
    title="CT stores integers; two tags turn them into HU."
    file={`python · MONAI ${COURSE.monai}`}
    hl={[6, 7]}
    code={`
ct_path = dicom_ct_slice()
ds = pydicom.dcmread(ct_path)
stored = ds.pixel_array
print(ct_path.name, ds.Modality, stored.shape, stored.dtype)
print("stored values:", stored.min(), "to", stored.max())
print("RescaleSlope:", ds.RescaleSlope)
print("RescaleIntercept:", ds.RescaleIntercept)

# CT_small.dcm CT (128, 128) int16
# stored values: 128 to 2191
# RescaleSlope: 1
# RescaleIntercept: -1024
`}
    explain={[
      ['1-2', "Read a real, anonymised CT slice from pydicom's test data."],
      ['3', <><Code>pixel_array</Code> holds the stored integers, not HU.</>],
      ['4-5', 'The file name, modality, shape and type, then the stored range.'],
      ['6-7', 'The two tags: HU = stored x slope + intercept (DICOM PS3.3, C.8.2.1).'],
      ['9-12', 'Output: int16 values 128 to 2191, slope 1, intercept -1024.'],
    ]}
    note="Water is 0 HU and air -1000 HU by definition, so a value means roughly the same tissue on every scanner. It shifts a little with tube voltage, kernel and calibration."
  />
);

const W1_PredictHu: Page = () => (
  <PredictPage
    {...W1_S1}
    question="What range of HU will you get?"
    file={`python · MONAI ${COURSE.monai}`}
    size={22}
    code={`
slope = float(ds.RescaleSlope)
intercept = float(ds.RescaleIntercept)
hu = stored.astype(np.float32) * slope + intercept
print("HU:", hu.min(), "to", hu.max())
`}
    context="The stored values run from 128 to 2191. RescaleSlope is 1 and RescaleIntercept is -1024."
    answer="HU: -896.0 to 1167.0"
    why="Every value moves down by 1024. The slice covers only 85 mm around the spine, so the darkest tissue is lung, not air. Forget the intercept and water reads as bone."
  />
);

const W1_HuMeasured: Page = () => (
  <ConceptPage
    {...W1_S1}
    eyebrow="Hounsfield units"
    title="HU values line up with the tissues."
    split={560}
    left={<CkShot src={W1_imgCtSmall} w={560} h={560} fit="contain" dark alt="CT_small.dcm with four numbered boxes" caption="CT_small.dcm (pydicom test data), shown from -160 to 240 HU. The densest bone reaches +1167 HU." />}
    right={
      <div>
        <DataTable
          columns={['Box', 'Tissue', 'Mean HU']}
          widths={['110px', '1fr', '220px']}
          mono={[2]}
          rows={[
            ['', 'Air (by definition)', '-1000'],
            ['1', 'Lung', '-758.5'],
            ['2', 'Fat under the skin', '-97.0'],
            ['', 'Water (by definition)', '0'],
            ['3', 'Aorta, with contrast', '+168.1'],
            ['4', 'Vertebral bone (spongy)', '+217.2'],
          ]}
        />
        <div style={{ marginTop: 32 }}>
          <Takeaway>A DICOM CT file stores integers. HU = stored x RescaleSlope + RescaleIntercept, and MONAI's PydicomReader applies it.</Takeaway>
        </div>
      </div>
    }
  />
);

const W1_MrUnits: Page = () => (
  <ConceptPage
    {...W1_S1}
    eyebrow="MR intensities"
    title="MR values have no fixed unit."
    sub="Two crops from the same dataset, each shown on its own grey scale."
    split={860}
    left={<CkShot src={W1_imgMrCrops} w={860} h={580} fit="contain" dark alt="Two hippocampus MR crops whose value ranges differ about 300 times" />}
    right={
      <div>
        <KV kw={330} k="hippocampus_367" v="0 to 1,932" />
        <KV kw={330} k="hippocampus_304" v="0 to 1,835" />
        <KV kw={330} k="hippocampus_204" v="0 to 581,628" />
        <KV kw={330} k="hippocampus_279" v="0 to 1,375" />
        <div style={{ marginTop: 32 }}>
          <Takeaway>A CT value means roughly the same tissue on every scan. An MR value depends on the scanner and its settings, so normalize each image.</Takeaway>
        </div>
      </div>
    }
  />
);

const W1_Divider2: Page = () => (
  <SectionDividerPage
    week={W1_LESSON.week}
    n={2}
    total={W1_SECTIONS.length}
    title={W1_SECTIONS[1]}
    sub="The tags and the affine that say where every voxel sits in the patient."
    items={['DICOM tags', 'NIfTI header', 'The affine', 'RAS and LPS']}
  />
);

W1_Divider2.transition = bloom;

const W1_DicomSeries: Page = () => (
  <ConceptPage
    {...W1_S2}
    eyebrow="DICOM"
    title="A DICOM series is a folder of slices."
    sub="Each file holds one slice's pixels plus tags about the patient, the scanner and the geometry."
  >
    <W1_DicomSeriesDiagram />
  </ConceptPage>
);

const W1_DicomTags: Page = () => (
  <ConceptPage {...W1_S2} eyebrow="DICOM tags" title="Four tags place a slice; two scale its values." sub="Values from the real CT slice, CT_small.dcm.">
    <DataTable
      columns={['Tag', 'Number', 'What it says', 'CT_small.dcm']}
      widths={['390px', '210px', '1fr', '420px']}
      mono={[1, 3]}
      rows={[
        ['PixelSpacing', '(0028,0030)', 'row spacing, then column spacing, mm', '[0.661, 0.661]'],
        ['SliceThickness', '(0018,0050)', 'how thick the slice is, mm', '5.0'],
        ['ImagePositionPatient', '(0020,0032)', 'centre of the first pixel, mm', '[-158.1, -179.0, -75.7]'],
        ['ImageOrientationPatient', '(0020,0037)', 'row direction, then column direction', '[1, 0, 0, 0, 1, 0]'],
        ['RescaleSlope / Intercept', '(0028,1053) (0028,1052)', 'stored value to HU', '1, -1024'],
      ]}
    />
    <Callout kicker="Slice spacing">The distance between slices comes from the ImagePositionPatient of neighbouring files, not from SliceThickness, because slices can overlap or have gaps.</Callout>
  </ConceptPage>
);

const W1_NiftiFile: Page = () => (
  <ConceptPage
    {...W1_S2}
    eyebrow="NIfTI"
    title="NIfTI stores a header and an affine in one file."
    sub="The course datasets, such as spleen_19.nii.gz, use this research format."
    left={<W1_NiftiDiagram />}
    right={
      <DataTable
        columns={['', 'DICOM', 'NIfTI']}
        widths={['150px', '1fr', '1fr']}
        rows={[
          ['Files', 'one per slice', 'one per volume'],
          ['Geometry', 'tags on every slice', 'one 4 x 4 affine'],
          ['World axes', 'LPS', 'RAS'],
          ['Made by', 'scanners, hospitals', 'research tools'],
        ]}
      />
    }
  />
);

const W1_AffineCode: Page = () => (
  <CodePage
    {...W1_S2}
    eyebrow="The affine"
    title="The affine maps a voxel index to millimetres."
    file={`python · MONAI ${COURSE.monai}`}
    hl={[8, 10]}
    code={`
toy_affine = np.array([
    [0.5, 0.0, 0.0, -10.0],
    [0.0, 0.5, 0.0, 20.0],
    [0.0, 0.0, 2.0, 5.0],
    [0.0, 0.0, 0.0, 1.0],
])
for ijk in [(0, 0, 0), (1, 0, 0), (3, 2, 1)]:
    xyz = toy_affine @ np.array([*ijk, 1.0])
    print(f"voxel {ijk} -> world {xyz[:3]} mm")
print("spacing (mm):", np.linalg.norm(toy_affine[:3, :3], axis=0))

# voxel (0, 0, 0) -> world [-10.  20.   5.] mm
# voxel (1, 0, 0) -> world [-9.5 20.   5. ] mm
# voxel (3, 2, 1) -> world [-8.5 21.   7. ] mm
# spacing (mm): [0.5 0.5 2. ]
`}
    explain={[
      ['2-4', 'Column n of the 3 x 3 block is one step along array axis n, in mm.'],
      ['2-4', 'The last column of the first three rows is where voxel (0, 0, 0) sits.'],
      ['8', <>[x, y, z, 1] = A @ [i, j, k, 1]</>],
      ['10', 'Spacing is the length of each column, so a column (-2, 0, 0) still means 2 mm.'],
    ]}
  />
);

const W1_PredictSize: Page = () => (
  <PredictPage
    {...W1_S2}
    question="How large is spleen_19 in millimetres?"
    file={`python · MONAI ${COURSE.monai}`}
    size={22}
    code={`
zooms = np.array(nii.header.get_zooms())
size_mm = np.array(nii.shape) * zooms
print("physical size (mm):", np.round(size_mm, 1))
`}
    context="spleen_19 has shape (512, 512, 51) and spacing (0.797, 0.797, 5.0) mm."
    answer="physical size (mm): [408. 408. 255.]"
    why="512 x 0.797 mm is about 408 mm across; 51 x 5 mm is 255 mm from head to foot. Each voxel is over 6 times taller than it is wide."
  />
);

const W1_RasLps: Page = () => (
  <ConceptPage
    {...W1_S2}
    eyebrow="World coordinates"
    title="RAS and LPS name the same point differently."
    sub="Both views are from the feet. z is shared; flipping x and y is a half turn about the head-to-foot axis."
    left={<W1_RasLpsDiagram />}
    right={
      <div>
        <Callout kicker="Axis codes describe the array">One letter per array axis, naming the direction its index grows toward. An affine in RAS world coordinates can belong to an array stored in LPS order.</Callout>
        <div style={{ marginTop: 28 }}>
          <Takeaway>MONAI's readers give the affine in RAS world coordinates (meta["space"]); the array can be stored in any order.</Takeaway>
        </div>
      </div>
    }
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Medical images are measurements
  W1_Divider1: `This section is about what a voxel measures. We compare a photo-like image from Week 0 with a CT volume, define spacing and physical size, and see why CT values are calibrated while MR values are not. About 15 minutes for this section.`,
  // A medical image is a measurement
  W1_PhotoVsScan: `On the left is a MedNIST hand X-ray. It has 64 by 64 pixels with values from 0 to 255, and nothing else. On the right is one slice of spleen_19, a CT volume of 512 by 512 by 51 voxels from the spleen task of the Medical Segmentation Decathlon, a public dataset. Each CT voxel is a measurement in Hounsfield units and covers 0.8 by 0.8 by 5 millimetres, and the file records where it sits in the patient, as a 4 by 4 matrix called the affine, which comes later in the talk. The rest of the talk is about those extra facts.`,
  // Modalities
  W1_Modalities: `Each modality measures a different physical quantity, and that decides what the numbers mean. CT measures how strongly tissue weakens an X-ray beam, on the calibrated Hounsfield scale. MR measures a radio signal that depends on tissue and scanner settings, so it has no fixed unit. Most of this course works with 3D CT and MR volumes, and a voxel is one value for one small box of tissue.`,
  // A voxel is a box with a size
  W1_VoxelSize: `The spacing is the distance between voxel centres along each axis, in millimetres. The toy array on the left shows axes 0 and 2 of a 4 by 3 by 2 array. It has 4 values along one axis and 2 along the other, and nothing about size. With spacing 0.5 and 2 millimetres, the 4 voxels cover 2 millimetres and the 2 voxels cover 4. Voxels like these, longer on one axis, are called anisotropic. spleen_19 is an example. Its voxels are 0.8 millimetres across and 5 millimetres tall, more than 6 times taller than they are wide. A network sees only the array, so pipelines usually resample every case to one spacing first.`,
  // Voxels are often not cubes
  W1_Anisotropic: `Here is a real example. spleen_19 has voxels of 0.797 by 0.797 by 5 millimetres, so each is more than 6 times taller than it is wide. If you draw the array as if the voxels were cubes, as in the top panel, the drawing squashes the body head to foot. A network sees only the array, which is why Week 2 resamples every case to one spacing.`,
  // CT stores integers
  W1_CtStored: `This is the first code from the notebook. We read a real, anonymised CT slice that ships with pydicom. The pixel array holds stored integers from 128 to 2191, not Hounsfield units. Two tags, RescaleSlope and RescaleIntercept, convert them, as the DICOM standard defines for CT images. Water is 0 and air -1000 HU by definition, so a value means roughly the same tissue on every scanner. It shifts a little with tube voltage, reconstruction kernel and calibration.`,
  // Predict: HU range
  W1_PredictHu: `Ask learners to write down the HU range before revealing it. With a slope of 1 and an intercept of -1024, every value moves down by 1024, so the range is -896 to 1167. The darkest value is not -1000 because the slice only covers about 85 millimetres around the spine, so there is no air outside the body in view. If you forget the intercept, water reads as 1024, which looks like bone, and nothing crashes.`,
  // HU values line up with tissues
  W1_HuMeasured: `A DICOM CT file stores integers. To get Hounsfield units, multiply the stored value by the RescaleSlope tag and add the RescaleIntercept tag. MONAI's PydicomReader applies both when it loads a file. This slice is CT_small.dcm from pydicom's test data. Its stored values run from 128 to 2191, with a slope of 1 and an intercept of minus 1024. The course measured the mean HU inside four boxes. Lung is about minus 760 and fat about minus 100. The aorta is about plus 170 because iodine contrast was injected, and the spongy bone inside the vertebra is about plus 220. Air at minus 1000 and water at 0 come from the definition of the scale, so a value means roughly the same tissue on every scanner. It shifts a little with tube voltage, reconstruction kernel and calibration.`,
  // MR values have no fixed unit
  W1_MrUnits: `These two MR crops come from the same dataset, the hippocampus task of the Medical Segmentation Decathlon, and each is drawn on its own grey scale, so they look alike. The numbers differ. hippocampus_204 reaches about 581,000, while the other three cases in the list stay below 2,000, roughly 300 times less. An MR value of 1000 means nothing on its own, so MR images are normalized one image at a time, for example with a z-score per image.`,
  // Divider: DICOM and NIfTI
  W1_Divider2: `This section is about geometry, the position of each voxel in the patient. We look at the DICOM tags that place a slice, the NIfTI affine, and the two world conventions, LPS and RAS. About 15 minutes for this section.`,
  // A DICOM series is a folder of slices
  W1_DicomSeries: `DICOM is the format scanners and hospital systems produce. A series, one scan, is usually a folder with one file per slice. Each file carries its pixels plus hundreds of tags about the patient, the scanner and the geometry. A loader such as MONAI's LoadImage reads the folder and stacks the slices into one volume, as the next section shows.`,
  // Four tags place a slice
  W1_DicomTags: `These are the tags that matter for deep learning, with the values of our real slice. The first four place the slice; the rescale pair turns its stored values into HU. PixelSpacing lists the spacing between rows first, then between columns. ImagePositionPatient is the centre of the first pixel in millimetres, and ImageOrientationPatient gives the directions of a row and a column. The distance between slices comes from the positions of neighbouring files, not from SliceThickness, because slices can overlap or have gaps.`,
  // NIfTI: one file, a header and an affine
  W1_NiftiFile: `NIfTI is a research format that stores one volume per file, with a small 348-byte header and a 4 by 4 affine. The course datasets, including spleen_19, are NIfTI files. The table compares the two formats: one file per slice versus one per volume, tags on every slice versus one affine, and LPS versus RAS world axes.`,
  // The affine maps a voxel index to millimetres
  W1_AffineCode: `An affine is a 4 by 4 matrix that turns a voxel index into a world position in millimetres. Column 0 of the 3 by 3 block is one step along array axis 0, and so on. The last column is where voxel 0, 0, 0 sits. In this toy example, one step along the first axis moves 0.5 millimetres in x. Line 8 does the mapping. Append a 1 to the index and multiply by the affine. Line 10 computes the spacing as the length of each column. Because it is a length, a column of minus 2, 0, 0, which flips that axis, still gives 2 millimetres. MONAI computes the spacing the same way, in affine_to_spacing, which a MetaTensor's pixdim uses.`,
  // Predict: physical size
  W1_PredictSize: `Ask for the physical size along each axis before revealing it. 512 voxels of 0.797 millimetres cover about 408 millimetres, a 41 centimetre square in each slice, and 51 slices of 5 millimetres cover 255 millimetres from head to foot. A common mistake is to think of 512 by 512 by 51 as a flat volume. In millimetres it is more than half as tall as it is wide.`,
  // RAS and LPS
  W1_RasLps: `World coordinates need a convention for the direction of each axis. DICOM uses LPS, with x toward the patient's left, y toward the back and z toward the head. NIfTI and MONAI's affines use RAS, where x and y point the opposite way. To convert, flip the signs of x and y. For example, the first pixel of CT_small.dcm is at minus 158.1, minus 179.0, minus 75.7 millimetres in LPS, and at 158.1, 179.0, minus 75.7 in RAS. Mixing them up turns every position half a turn, with no error. The circled cross marks z pointing into the screen, toward the head, because both views are from the feet. Axis codes use the same letters for something else, the direction in which each array index grows. So an affine in RAS world coordinates can belong to an array stored in LPS order.`,
};
// </notes>
