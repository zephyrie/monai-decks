/**
 * Module loading-metatensor: LoadImage, readers and MetaTensor
 *
 * Copied from the MONAI Core course, week 1 section 3 (pages 19-27), commit 9083afd by tools/import_course.py. Week names carry the `W1_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W1_S3 = sectionChrome(W1_LESSON.week, 3, W1_SECTIONS[2]);

const W1_WALK = ['Load spleen_19', 'Inspect the MetaTensor', 'Still a PyTorch tensor'];

/** File type to reader to MetaTensor (1680 x 470). */
const W1_LoadImageFlow = () => (
  <svg width={1680} height={470} viewBox="0 0 1680 470" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '150ms' }}>
      <SvgNode x={0} y={20} w={400} h={100} title="spleen_19.nii.gz" tone="tint" mono />
      <SvgNode x={0} y={190} w={400} h={100} title="CT_small.dcm" tone="tint" mono />
      <SvgNode x={0} y={360} w={400} h={100} title="a series folder/" tone="tint" mono />
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '450ms' }}>
      <SvgArrow x1={400} y1={70} x2={596} y2={70} />
      <SvgArrow x1={400} y1={240} x2={596} y2={316} />
      <SvgArrow x1={400} y1={410} x2={596} y2={344} />
      <W1_Lbl x={498} y={160} size={21}>
        by file type
      </W1_Lbl>
      <SvgNode x={600} y={15} w={420} h={110} title="NibabelReader" sub="reads .nii and .nii.gz" tone="teal" mono />
      <SvgNode x={600} y={275} w={420} h={110} title="PydicomReader" sub="ITKReader first, if installed" tone="teal" mono />
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '750ms' }}>
      <SvgArrow x1={1020} y1={70} x2={1176} y2={190} color={C.tealText} />
      <SvgArrow x1={1020} y1={330} x2={1176} y2={250} color={C.tealText} />
      <SvgNode x={1180} y={140} w={500} h={160} title="MetaTensor" sub="voxels, affine and metadata" tone="navy" />
      <W1_Lbl x={1430} y={360} mono size={22} color={C.ink}>
        ensure_channel_first=True
      </W1_Lbl>
      <W1_Lbl x={1430} y={396} size={22} color={C.soft}>
        gives shape (1, H, W, D)
      </W1_Lbl>
    </g>
  </svg>
);

const W1_Divider3: Page = () => (
  <SectionDividerPage
    week={W1_LESSON.week}
    n={3}
    total={W1_SECTIONS.length}
    title={W1_SECTIONS[2]}
    sub="The MONAI ecosystem, then loading files into tensors that keep their geometry."
    items={['MONAI ecosystem', 'LoadImage', 'NibabelReader', 'PydicomReader', 'MetaTensor']}
  />
);

W1_Divider3.transition = bloom;

const W1_Ecosystem: Page = () => (
  <ConceptPage {...W1_S3} eyebrow="The MONAI ecosystem" title="MONAI Core is one of four projects." sub="This course teaches MONAI Core. The other three build on it.">
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32 }}>
      <CkCard kicker="This course" title="MONAI Core" body="A PyTorch library for training: transforms, datasets, networks, losses, metrics, engines." h={330} />
      <CkCard kicker="Annotation" title="MONAI Label" body="AI-assisted labelling, connected to viewers such as 3D Slicer and OHIF." h={330} accent={C.blue} />
      <CkCard kicker="Deployment" title="MONAI Deploy" body="The App SDK packages a trained model as an application for clinical workflows." h={330} accent={C.blue} />
      <CkCard kicker="Models" title="Model Zoo" body="Pretrained medical imaging models in the MONAI Bundle format (Week 8)." h={330} accent={C.blue} />
    </div>
    <Callout kicker="MONAI Core builds on PyTorch">
      <Code>MetaTensor</Code> is a <Code>torch.Tensor</Code> subclass, every network is a <Code>torch.nn.Module</Code>, and MONAI's <Code>DataLoader</Code> subclasses PyTorch's. Everything from Week 0 still applies.
    </Callout>
  </ConceptPage>
);

const W1_LoadImageReaders: Page = () => (
  <ConceptPage {...W1_S3} eyebrow="LoadImage" title="LoadImage picks a reader from the file type." sub="PydicomReader accepts any path, so pass reader= when you know the format.">
    <W1_LoadImageFlow />
  </ConceptPage>
);

const W1_Walk1: Page = () => (
  <CodePage
    {...W1_S3}
    eyebrow="Walkthrough · Load and inspect a CT volume"
    title="Step 1 · Load spleen_19 with LoadImage."
    file={`python · MONAI ${COURSE.monai}`}
    hl={[2, 3]}
    steps
    rail={{ id: 'walk', steps: W1_WALK, at: 0 }}
    code={`
path = "Task09_Spleen/imagesTr/spleen_19.nii.gz"
loader = LoadImage(ensure_channel_first=True)
ct = loader(path)
print(type(ct).__name__, tuple(ct.shape), ct.dtype)
print("spacing (mm):", ct.pixdim)
print("affine:\\n", ct.affine)
nib_loader = LoadImage(reader=NibabelReader(),
                       ensure_channel_first=True)
ct_nib = nib_loader(path)
print("same voxels:", torch.equal(ct_nib, ct))
`}
    explain={[
      ['2', <>Create one loader and reuse it for every file. <Code>ensure_channel_first</Code> adds the channel axis; its default is False.</>],
      ['4', 'Prints MetaTensor (1, 512, 512, 51) torch.float32. One channel, and float32 by default.'],
      ['5-6', 'Spacing (0.797, 0.797, 5.0) mm, and the affine from the NIfTI header.'],
      ['7-10', <>Choosing <Code>NibabelReader</Code> yourself gives the same voxels, so line 10 prints True.</>],
    ]}
  />
);

W1_Walk1.transition = morph;

const W1_Walk2: Page = () => (
  <CodePage
    {...W1_S3}
    eyebrow="Walkthrough · Load and inspect a CT volume"
    title="Step 2 · Inspect what the MetaTensor holds."
    file={`python · MONAI ${COURSE.monai}`}
    hl={[6, 7]}
    steps
    rail={{ id: 'walk', steps: W1_WALK, at: 1 }}
    code={`
toy_mt = MetaTensor(torch.zeros(1, 4, 3, 2),
                    affine=torch.as_tensor(toy_affine))
print("toy pixdim:", toy_mt.pixdim, "| space:", toy_mt.meta["space"])
print("is a torch.Tensor:", isinstance(toy_mt, torch.Tensor))
print("file:", ct.meta["filename_or_obj"])
print("NIfTI header field 'pixdim':", ct.meta["pixdim"])
print("MetaTensor.pixdim:          ", ct.pixdim)
print(len(ct.meta), "metadata entries")
`}
    explain={[
      ['1-3', 'Any tensor plus a 4 x 4 affine makes a MetaTensor. space defaults to RAS.'],
      ['4', 'is a torch.Tensor: True.'],
      ['6', <><Code>meta["pixdim"]</Code> is the raw NIfTI field, 8 numbers with qfac first.</>],
      ['7', <><Code>ct.pixdim</Code> comes from the affine and works for every reader. Use it.</>],
    ]}
  />
);

W1_Walk2.transition = morph;

const W1_Walk3: Page = () => (
  <CodePage
    {...W1_S3}
    eyebrow="Walkthrough · Load and inspect a CT volume"
    title="Step 3 · It is still a PyTorch tensor."
    file={`python · MONAI ${COURSE.monai}`}
    hl={[1, 2, 6]}
    steps
    rail={{ id: 'walk', steps: W1_WALK, at: 2 }}
    code={`
ct_on_device = ct.to(device)
doubled = ct_on_device * 2
print(type(doubled).__name__, "on", doubled.device)
print("affine on", doubled.affine.device)
print("affine kept:", torch.equal(doubled.affine, ct.affine))
plain = ct.as_tensor()
print(type(plain).__name__, "has affine:", hasattr(plain, "affine"))

# MetaTensor on cuda:0
# affine on cpu
# affine kept: True
# Tensor has affine: False
`}
    explain={[
      ['1-2', <><Code>.to(device)</Code> and arithmetic work as on any tensor. Without a GPU the device is cpu.</>],
      ['4-5', 'The voxels moved; the affine stays on the CPU, unchanged.'],
      ['6-7', <><Code>.as_tensor()</Code> drops the geometry. Use it only when a function needs a plain tensor.</>],
    ]}
  />
);

W1_Walk3.transition = morph;

const W1_PredictDicomAffine: Page = () => (
  <PredictPage
    {...W1_S3}
    question="What will MONAI's affine for this slice be?"
    file={`python · MONAI ${COURSE.monai}`}
    size={22}
    code={`
ct_slice = LoadImage(reader=PydicomReader())(ct_path)
print(tuple(ct_slice.shape), ct_slice.meta["space"])
print("HU:", float(ct_slice.min()), float(ct_slice.max()))
print(ct_slice.affine)
`}
    context={
      <>
        ImagePositionPatient is (-158.1, -179.0, -75.7) mm in LPS. <Code>PydicomReader</Code> applies the rescale, converts LPS to RAS and swaps the first two axes. What is the last column? What sign do the first two diagonal entries have?
      </>
    }
    answer="last column (158.1, 179.0, -75.7); diagonal -0.66, -0.66"
    why="x and y change sign. Axis 0 runs toward the patient's left, axis 1 toward the back. A 2D slice has 1 in the z column, not the 5 mm thickness."
  />
);

const W1_DicomRoundTrip: Page = () => (
  <CodePage
    {...W1_S3}
    eyebrow="A DICOM series"
    title="A series folder loads as one volume."
    file={`python · MONAI ${COURSE.monai}`}
    hl={[9, 10, 11, 12]}
    code={`
dicom_loader = LoadImage(reader=PydicomReader(),
                         ensure_channel_first=True)
ct_dicom = dicom_loader(series_dir)
print(tuple(ct_dicom.shape), "| spacing (mm):", ct_dicom.pixdim)
first_ipp = np.array(first.ImagePositionPatient, dtype=float)
last_ipp = np.array(last.ImagePositionPatient, dtype=float)
step = np.linalg.norm(last_ipp - first_ipp) / (len(files) - 1)
print("slice step from the positions (mm):", step)
print("axis codes: NIfTI", orientation_from_affine(ct.affine))
print("axis codes: DICOM", orientation_from_affine(ct_dicom.affine))
print("affine space:", ct_dicom.meta["space"])
print("same voxel array:", torch.equal(ct_dicom, ct))
`}
    explain={[
      ['1-3', <>The folder <Code>series_dir</Code> holds spleen_19 as 51 files, generated for teaching.</>],
      ['4-8', 'Same shape and spacing as the NIfTI; the 5 mm step matches the positions.'],
      ['9-11', 'Axis codes RAS and LPS, but both affines are in RAS world space.'],
      ['12', 'False. The arrays differ; each affine matches its own array.'],
    ]}
    note="One folder must hold one series; the next page says why."
  />
);

const W1_OneSeries: Page = () => (
  <ConceptPage
    {...W1_S3}
    eyebrow="A DICOM series"
    title="One folder must hold one series."
    sub="PydicomReader reads every file in the folder and orders the slices by InstanceNumber."
    left={
      <Bullets
        size={30}
        items={[
          'It does not check SeriesInstanceUID.',
          'Two series in one folder load as one volume.',
          'Shuffled InstanceNumbers scramble the volume.',
          'Neither raises an error.',
        ]}
      />
    }
    right={
      <div>
        <KV kw={330} k="series in the folder" v="1" />
        <KV kw={330} k="pixdim[2]" v="5.0 mm" />
        <KV kw={330} k="step between positions" v="5.0 mm" />
        <div style={{ marginTop: 28, fontSize: 26, lineHeight: 1.45, color: C.soft }}>Check both before you trust a series loaded from a folder.</div>
      </div>
    }
    takeaway="A MetaTensor stores where its voxels are. To compare two volumes, compare their affines as well as their arrays."
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: MONAI Core
  W1_Divider3: `This section introduces MONAI Core. We place it in the MONAI ecosystem, then load files with LoadImage and look at the MetaTensor it returns. About 15 minutes for this section.`,
  // The MONAI ecosystem
  W1_Ecosystem: `MONAI is a family of open-source projects for medical imaging AI. MONAI Core, this course, is the PyTorch library for training. MONAI Label speeds up annotation inside viewers such as 3D Slicer and OHIF, MONAI Deploy packages trained models for clinical workflows, and the Model Zoo shares pretrained models as MONAI Bundles, which we meet in Week 8. Core builds on PyTorch and does not replace it, so everything from Week 0 still applies.`,
  // LoadImage picks a reader
  W1_LoadImageReaders: `LoadImage takes a path and picks a reader from the file type. NIfTI files go to NibabelReader; DICOM files and series folders go to PydicomReader in our environment, or to ITKReader when the ITK package is installed. Strictly, only some readers check the file type. PydicomReader accepts any path, so an unknown format ends up there and fails with a DICOM error, which is why passing reader= yourself is the safer habit. Whatever the reader, LoadImage returns a MetaTensor, which holds the voxels and their geometry. Set ensure_channel_first to True for 3D work, because its default is False.`,
  // Walkthrough step 1
  W1_Walk1: `LoadImage takes a path and picks a reader. NIfTI files go to NibabelReader. DICOM goes to ITKReader if the itk package is installed, otherwise to PydicomReader. Those two accept any path, so a file in an unexpected format can reach a DICOM reader and fail there. When you know the format, pass reader= yourself. The path here points at spleen_19 in the spleen task of the Medical Segmentation Decathlon. The code creates one loader and reuses it for every file. spleen_19 comes back as a MetaTensor of shape 1 by 512 by 512 by 51 in float32, which is LoadImage's default dtype. ensure_channel_first adds the channel axis in front. Its default is False, so set it for 3D work. Choosing NibabelReader yourself gives the same voxels as the automatic choice.`,
  // Walkthrough step 2
  W1_Walk2: `A MetaTensor is a tensor with an affine, a metadata dictionary and a record of the operations applied to it. Lines 1 and 2 build one by hand from the toy affine, and line 4 confirms it is a real torch.Tensor. Its space defaults to RAS. Line 5 shows that the metadata also records the file it came from. The name pixdim is easy to confuse. meta["pixdim"] is the raw NIfTI header field, with 8 numbers. MONAI computes the pixdim attribute from the affine, so it works for every reader. Use the attribute.`,
  // Walkthrough step 3
  W1_Walk3: `Because a MetaTensor is a tensor, the usual PyTorch operations work and keep the metadata. Moving it to the GPU moves the voxels. The affine stays on the CPU, where MONAI always keeps it. as_tensor gives a plain tensor without the geometry, so use it only when a function requires one. On a machine without a GPU, device is the CPU and the first line of output says cpu.`,
  // Predict: PydicomReader affine
  W1_PredictDicomAffine: `PydicomReader does three things by default: it applies the rescale, converts LPS to RAS and swaps the first two array axes. Ask learners for the last column of the affine and the signs on the diagonal. The answer is (158.1, 179.0, -75.7), with -0.66 on both diagonal entries, because the first array axis runs toward the patient's left and the second toward the back. One slice is a 2D image with no slice spacing, so the reader puts 1 in the z column even though SliceThickness is 5 millimetres.`,
  // A series folder loads as one volume
  W1_DicomRoundTrip: `We wrote spleen_19 as a 51-file DICOM series with the course helper write_dicom_series. Every file says it was generated for teaching. Loading the folder gives the same shape and spacing as the NIfTI, and the 5 millimetre spacing matches the step between ImagePositionPatient values. The axis codes are LPS instead of RAS and the voxel array is different, yet both affines are in RAS world coordinates and each correctly describes its own array. The first file starts at (0, 0, 0) because the LPS-ordered series begins at NIfTI voxel (511, 511, 0).`,
  // One folder must hold one series
  W1_OneSeries: `PydicomReader reads every file in the folder you give it. It does not check that they share one SeriesInstanceUID, and it orders the slices by InstanceNumber alone. So two series in one folder load as a single volume, and shuffled numbers give a scrambled one, with no error. Keep one series per folder, and check that pixdim along the slice axis matches the step between positions, as the notebook does. The takeaway for the section is that a MetaTensor stores where its voxels are, so compare affines as well as arrays.`,
};
// </notes>
