/**
 * Module audit-saliency: Systematic audit and saliency maps
 *
 * Copied from the MONAI Core course, week 9 sections 1 and 3 (pages 3-10, 16-27), commit 9083afd by tools/import_course.py. Week names carry the `W9_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W9_imgFlip from '@assets/course/w09/example_flip.png';
import W9_imgToy from '@assets/course/w09/toy_defaults.png';
import W9_imgResolution from '@assets/course/w09/cam_resolution.png';
import W9_imgMethods from '@assets/course/w09/cam_vs_occlusion.png';
import W9_imgRandom from '@assets/course/w09/cam_random.png';
import W9_imgShortcut from '@assets/course/w09/cam_shortcut.png';
import W9_imgIntervention from '@assets/course/w09/cam_intervention.png';
import W9_stats from '@assets/course/w09/stats.json';

const W9_S1 = sectionChrome(W9_LESSON.week, 1, W9_SECTIONS[0]);

const W9_S3 = sectionChrome(W9_LESSON.week, 3, 'Grad-CAM and occlusion');

const W9_NB = (_n: number) => `python · MONAI ${COURSE.monai}`;

type SaliencyRow = { class: string; cam_on_body: number; null_on_body: [number, number]; body_share: number; max_logit_drop: number };

const W9_ROWS = W9_stats.saliency.rows as unknown as SaliencyRow[];

const W9_SUM = W9_stats.saliency.summary;

const W9_INT = W9_stats.saliency.intervention;

const W9_first = (c: string) => W9_ROWS.find((r) => r.class === c) as SaliencyRow;

const W9_f2 = (v: number | null) => (v === null ? 'constant' : (v >= 0 ? '+' : '') + v.toFixed(2));

const W9_p2 = (v: number) => v.toFixed(2);

const W9_p3 = (v: number) => v.toFixed(3);

const W9_fadeIn = (d: number) => ({ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: `${d}ms` });

/** The audit ladder: seven rungs from claims to files on disk (1680 x 600). */
const W9_LadderDiagram = () => {
  const rungs: [string, string][] = [
    ['Claims', 'What does the README say, and which script made each number?'],
    ['Provenance', 'Who or what wrote each file, from which instructions?'],
    ['Data and splits', 'Which cases and split? Which cases gave the statistics?'],
    ['Transforms', 'Does geometry travel with the data? Does a label stay a label?'],
    ['Model, loss, metric', 'Which arguments matter? Is background counted? Which units?'],
    ['Evaluation', 'The same split as training? The same path as the deliverable?'],
    ['Outputs', 'What is in the files on disk: grid, dtype, labels?'],
  ];
  return (
    <svg width={1680} height={600} viewBox="0 0 1680 600" aria-hidden style={{ display: 'block' }}>
      <line x1={70} y1={10} x2={70} y2={590} stroke={C.rule} strokeWidth={6} />
      <line x1={510} y1={10} x2={510} y2={590} stroke={C.rule} strokeWidth={6} />
      {rungs.map(([name, q], i) => (
        <g key={name} className="mc-a" style={W9_fadeIn(100 + i * 120)}>
          <rect x={40} y={i * 84 + 8} width={500} height={68} rx={14} fill={i === 0 || i === 6 ? C.deep : C.white} stroke={C.blue} strokeWidth={2.5} />
          <text x={80} y={i * 84 + 52} fontSize={28} fontWeight={700} fill={i === 0 || i === 6 ? C.white : C.ink}>
            {`${i + 1}. ${name}`}
          </text>
          <text x={580} y={i * 84 + 52} fontSize={26} fill={C.soft}>
            {q}
          </text>
        </g>
      ))}
    </svg>
  );
};

/** Grad-CAM as a pipeline (1680 x 330). */
const W9_GradCamDiagram = () => (
  <svg width={1680} height={330} viewBox="0 0 1680 330" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W9_fadeIn(100)}>
      <SvgNode x={0} y={40} w={250} h={110} title="image" sub="(1, 1, 64, 64)" tone="tint" mono />
      <SvgArrow x1={254} y1={95} x2={316} y2={95} />
      <SvgNode x={320} y={40} w={330} h={110} title="activations A" sub="chosen layer: C x 2 x 2" tone="teal" />
      <SvgArrow x1={654} y1={95} x2={716} y2={95} />
      <SvgNode x={720} y={40} w={330} h={110} title="class score" sub="logit of class_idx" tone="navy" />
    </g>
    <g className="mc-a" style={W9_fadeIn(450)}>
      <path d="M 885 154 V 214 H 485 V 236" fill="none" stroke={C.coral} strokeWidth={3} strokeDasharray="8 8" />
      <text x={685} y={202} textAnchor="middle" fontSize={22} fill={C.coral} fontWeight={700}>
        backward: gradient of the score
      </text>
      <SvgNode x={320} y={240} w={330} h={90} title="weight per channel" sub="mean gradient over the map" tone="white" />
    </g>
    <g className="mc-a" style={W9_fadeIn(800)}>
      <SvgArrow x1={654} y1={285} x2={1116} y2={150} />
      <SvgNode x={1120} y={40} w={250} h={110} title="ReLU(sum w A)" sub="2 x 2 map" tone="blue" />
      <SvgArrow x1={1374} y1={95} x2={1426} y2={95} />
      <SvgNode x={1430} y={40} w={250} h={110} title="upsample" sub="then postprocess" tone="tint" />
    </g>
  </svg>
);

/** Occlusion sensitivity as a loop (1680 x 300). */
const W9_OcclusionDiagram = () => (
  <svg width={1680} height={300} viewBox="0 0 1680 300" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W9_fadeIn(100)}>
      <rect x={20} y={20} width={200} height={200} rx={12} fill={C.panel} stroke={C.rule} strokeWidth={2} />
      <rect x={70} y={70} width={60} height={60} rx={8} fill={C.ink} fillOpacity={0.75} />
      <text x={120} y={258} textAnchor="middle" fontSize={22} fill={C.muted}>
        hide a 16 x 16 patch
      </text>
      <SvgArrow x1={244} y1={120} x2={356} y2={120} />
      <SvgNode x={360} y={65} w={300} h={110} title="the model" sub="one forward pass" tone="teal" />
      <SvgArrow x1={664} y1={120} x2={776} y2={120} />
      <SvgNode x={780} y={65} w={360} h={110} title="activate(logits)" sub="logits, or probabilities" tone="navy" />
      <SvgArrow x1={1144} y1={120} x2={1256} y2={120} />
      <SvgNode x={1260} y={65} w={420} h={110} title="map[class, patch]" sub="low means the patch mattered" tone="blue" />
    </g>
    <g className="mc-a" style={W9_fadeIn(600)}>
      <path d="M 1470 180 V 210 H 360" fill="none" stroke={C.tealText} strokeWidth={3} strokeDasharray="8 8" />
      <SvgArrow x1={366} y1={210} x2={230} y2={150} color={C.tealText} />
      <text x={915} y={252} textAnchor="middle" fontSize={22} fill={C.tealText} fontWeight={700}>
        move the patch and repeat: 81 positions on 64 x 64
      </text>
    </g>
  </svg>
);

const W9_Divider1: Page = () => (
  <SectionDividerPage
    week={W9_LESSON.week}
    n={1}
    total={W9_SECTIONS.length}
    title={W9_SECTIONS[0]}
    sub="Climb from what a project claims to what it wrote on disk, and count a bug as found only with evidence."
    items={['Silent failures', 'The audit ladder', 'Evidence', 'A worked finding', 'Calibration']}
  />
);

W9_Divider1.transition = bloom;

const W9_Silent: Page = () => (
  <ConceptPage
    {...W9_S1}
    eyebrow="Silent failures"
    title="Silent failures raise no error and look plausible."
    sub="Every week of this course showed one. Reading the code shows what the author meant."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkNum n="01" title="The code runs without an error." />
        <CkNum n="02" title="The loss falls." />
        <CkNum n="03" title="The tests pass." />
        <CkNum n="04" title="The number looks plausible." />
      </div>
    }
    right={
      <Callout kicker="Medical AI Skills catalog" title="&quot;A skill can exit successfully and still produce output you cannot trust.&quot;">
        <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.45, color: C.soft }}>It applies to any code, written by a person or an agent. An audit is a plan for finding bugs the four signs miss.</div>
      </Callout>
    }
    takeaway="None of the four is evidence. Only a check that fails on the bug is."
  />
);

const W9_Ladder: Page = () => (
  <ConceptPage {...W9_S1} eyebrow="The audit ladder" title="Climb from the claims to the files on disk." sub="Seven rungs, in order. Answer each question with a check you can run.">
    <W9_LadderDiagram />
  </ConceptPage>
);

const W9_Invariants: Page = () => (
  <ConceptPage {...W9_S1} eyebrow="Invariants and checks" title="Each rung tests an invariant you already know." sub="course_utils.audit has a check for every invariant in the course's AGENTS.md.">
    <DataTable
      columns={['Invariant', 'course_utils.audit check', 'Week']}
      widths={['620px', '760px', '1fr']}
      mono={[1]}
      rows={[
        ['Labels stay labels', 'label_values, resampling_suits', '2, 3'],
        ['Geometry travels with the data', 'same_grid, affine_not_identity, spacing', '1, 2'],
        ['Orientation is explicit', 'orientation, side', '1, 3'],
        ['Split by patient; statistics from training', 'no_patient_overlap', '4'],
        ['The training loop is wired', 'loss_at_init, overfit_one_batch', '5, 6'],
        ['Outputs match the claims', 'same_grid, label_values on files', '7, 8'],
      ]}
    />
  </ConceptPage>
);

const W9_Evidence: Page = () => (
  <ConceptPage
    {...W9_S1}
    eyebrow="What counts as evidence"
    title="A finding needs a check that fails on the bug."
    sub="And passes on the fix, which also shows that the check works."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <CkCard kicker="A finding has six fields" h={500}>
          <div style={{ marginTop: 16 }}>
            <KV kw={260} k="where" v="file and line" />
            <KV kw={260} k="what" v="one sentence" />
            <KV kw={260} k="evidence" v="a check and its output" />
            <KV kw={260} k="impact" v="which number, how much" />
            <KV kw={260} k="fix" v="the smallest change" />
            <KV kw={260} k="earlier check" v="what would have caught it" />
          </div>
        </CkCard>
        <div style={{ fontSize: 28, lineHeight: 1.4, color: C.muted }}>Keep each finding next to the code, in the review or the pull request.</div>
      </div>
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <CkCard kicker="On the shipped code" accent={C.coral} title="The check fails." body="It shows the bug, with numbers." />
        <CkCard kicker="On the fixed code" accent={C.teal} title="The same check passes." body="It shows the fix, and that the check is not broken." />
        <div style={{ fontSize: 28, lineHeight: 1.45, color: C.muted }}>A check that always fails proves nothing; neither does one that always passes.</div>
      </div>
    }
  />
);

const W9_PredictExample: Page = () => (
  <PredictPage
    {...W9_S1}
    question="Which checks fail on the saved masks?"
    file="three checks on each saved mask (shortened)"
    size={21}
    code={`
for name, path in saved.items():
    mask, image = nib.load(path), nib.load(images[name])
    same_grid = (mask.shape == image.shape
                 and np.allclose(mask.affine, image.affine))
    values_ok = set(np.unique(mask.get_fdata())) <= {0, 1, 2}
    is_uint8 = mask.get_data_dtype() == np.uint8
    print(name, same_grid, values_ok, is_uint8)
`}
    context="A hippocampus MR repository built on MSD Task04. Its README promises one uint8 mask per image, labels 0 to 2, in the image's original space."
    answer="None of them."
    why="All three test the file's form. The bug moved the voxels and left the header right, so only a comparison with the reference label shows it (Dice about 0 on disk, 0.87 to 0.89 in memory)."
  />
);

const W9_WorkedFinding: Page = () => (
  <ConceptPage
    {...W9_S1}
    eyebrow="A worked finding"
    title="The mask is right in memory and wrong on disk."
    sub="Bisecting puts the bug between the two, in save_mask. Then write the finding down."
    split={1000}
    gap={60}
    left={
      <CkShot
        src={W9_imgFlip}
        w={1000}
        h={420}
        fit="contain"
        dark
        alt="Reference label, prediction in memory and the mirrored saved file for one hippocampus test case"
        caption="In one held-out MSD Task04 case, the saved file is mirrored in x and y, so anterior (red) now lies behind posterior (yellow)."
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <KV kw={190} k="where" mono={false} v="np.flip in save_mask, predict.py" />
        <KV kw={190} k="what" mono={false} v="flips the mask, keeps the unflipped affine" />
        <KV kw={190} k="evidence" mono={false} v="Dice about 0 on disk; anterior 15 mm behind" />
        <KV kw={190} k="fix" mono={false} v="delete the flip; reorient with Orientation" />
      </div>
    }
  />
);

const W9_Calibration: Page = () => (
  <ConceptPage
    {...W9_S1}
    eyebrow="Calibration"
    title="Not every odd line is a bug."
    sub="Say why a line is fine, and turn the assumption into a test."
    left={
      <CkCodeBlock
        w={820}
        title="predict.py in the audited repository"
        hl={[3]}
        code={`
post = Compose([
    Activationsd(keys="pred", softmax=True),
    Invertd(keys="pred", transform=pre,
            orig_keys="image", nearest_interp=False),
    AsDiscreted(keys="pred", argmax=True),
])
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <CkNum n="01" title="It looks wrong" body="A label must never be interpolated." />
        <CkNum n="02" title="It is fine" body="It inverts probabilities before the argmax, and here only crops padding." />
        <CkNum n="03" title="Test it" body="Run the reference label through pre, one-hot it, and pass it through post. The saved file must equal the reference." />
      </div>
    }
    takeaway="Audit from claims to files on disk, and count something as found only when you have a check that fails on it and passes on the fix."
  />
);

const W9_Divider3: Page = () => (
  <SectionDividerPage
    week={W9_LESSON.week}
    n={3}
    total={W9_SECTIONS.length}
    title={W9_SECTIONS[2]}
    sub="We look inside the Week 5 classifier at what a saliency map shows and which defaults change it."
    items={['GradCAM', 'OcclusionSensitivity', 'Defaults', 'Resolution', 'Randomization', 'Interventions']}
  />
);

W9_Divider3.transition = bloom;

const W9_WhatSaliency: Page = () => (
  <ConceptPage
    {...W9_S3}
    eyebrow="What a saliency map is"
    title="A map of where one output is sensitive."
    sub="Each pixel gets a score for how much it mattered to one class score."
    left={
      <CkCard kicker="It shows" accent={C.teal} h={430}>
        <div style={{ marginTop: 18 }}>
          <Bullets size={28} items={['Where the output changes', 'At one layer or patch size', 'For one class you choose']} />
        </div>
      </CkCard>
    }
    right={
      <CkCard kicker="It does not show" accent={C.coral} h={430}>
        <div style={{ marginTop: 18 }}>
          <Bullets size={28} items={['Why the model decided', 'Whether the model is right', 'Anything finer than its grid', 'Cause, because hiding a patch makes a new image']} />
        </div>
      </CkCard>
    }
  />
);

const W9_GradCamPage: Page = () => (
  <ConceptPage {...W9_S3} eyebrow="GradCAM" title="Grad-CAM weights a layer's maps by gradients." sub="Selvaraju et al. 2017. One forward and one backward pass, at the chosen layer's resolution.">
    <W9_GradCamDiagram />
    <CkA d={900}>
      <CkCodeBlock
        w={1680}
        size={23}
        title={W9_NB(3)}
        code={`
cam_relu = GradCAM(classifier, target_layers="class_layers.relu",
                   postprocessing=ScaleIntensity())
cam_relu(x, class_idx=label).detach()      # (1, 1, 64, 64), high = important
`}
      />
    </CkA>
  </ConceptPage>
);

const W9_OcclusionPage: Page = () => (
  <ConceptPage {...W9_S3} eyebrow="OcclusionSensitivity" title="Occlusion hides a patch and measures the score." sub="Zeiler and Fergus 2014. Model-agnostic, one forward pass per patch position, batch size 1. For a model this confident, use logits.">
    <W9_OcclusionDiagram />
    <CkA d={800}>
      <CkCodeBlock
        w={1680}
        size={23}
        title={W9_NB(3)}
        code={`
occlusion = OcclusionSensitivity(classifier, mask_size=16, n_batch=OCC_BATCH,
                                 verbose=False, activate=False)          # raw logits
occ_logit = occlusion(x)[0][0, label].cpu()   # the score with a patch hidden
importance = logits[label] - occ_logit        # high = the region mattered
`}
      />
    </CkA>
  </ConceptPage>
);

const W9_Defaults: Page = () => (
  <ConceptPage {...W9_S3} eyebrow="Defaults in MONAI 1.6.1" title="Four defaults that change the map." sub="The course read each one in MONAI's source and tested it on a toy model whose evidence is known.">
    <DataTable
      columns={['Default', 'What it does', 'Use instead']}
      widths={['430px', '640px', '1fr']}
      mono={[0, 2]}
      rows={[
        ['postprocessing', 'maps the minimum to 1, the maximum to 0', 'ScaleIntensity(), .detach()'],
        ['activate=True', 'sigmoid when the input has 1 channel', 'a softmax callable, or False'],
        ['class_idx=None', 'explains the predicted class', 'class_idx=label'],
        ['"class_layers.relu"', 'a 2 x 2 map on 64 x 64 input', 'print feature_map_size'],
      ]}
    />
    <CkA d={500}>
      <div style={{ fontSize: 28, lineHeight: 1.45, color: C.muted }}>Grad-CAM also needs gradients, so under torch.no_grad() it raises "element 0 of tensors does not require grad".</div>
    </CkA>
  </ConceptPage>
);

const W9_PredictNormalizer: Page = () => (
  <PredictPage
    {...W9_S3}
    question="With the default, is the evidence near 1 or 0?"
    file={W9_NB(3)}
    code={`
# toy model: class 0 depends only on the
# top-left quadrant of the image
cam = GradCAM(toy_net, target_layers="class_layers.relu")
m = cam(x_toy, class_idx=0)[0, 0]
m[TOP_LEFT].mean(), m[~TOP_LEFT].mean()
`}
    answer="Near 0: 0.23 there, 0.92 elsewhere."
    why="default_normalizer maps the minimum to 1 and the maximum to 0; its docstring says it will flip magnitudes. With ScaleIntensity() the same map gives 0.77 and 0.08."
  />
);

const W9_ToyPage: Page = () => (
  <ConceptPage {...W9_S3} eyebrow="A toy with known evidence" title="The default normalizer inverts the map." sub="QuadrantNet has DenseNet121's layer names, so the same code runs on both.">
    <CkShot
      src={W9_imgToy}
      w={1680}
      h={560}
      fit="contain"
      dark
      alt="Toy image with evidence in the top-left quadrant, Grad-CAM with the default postprocessing and with ScaleIntensity"
      caption="Class 0 depends only on the top-left quadrant. It is darkest with the default postprocessing, brightest with ScaleIntensity()."
    />
  </ConceptPage>
);

const W9_Resolution: Page = () => (
  <ConceptPage {...W9_S3} eyebrow="Resolution" title="A 2 x 2 map, upsampled to look smooth." sub="At class_layers.relu a 64 x 64 MedNIST image gives a 2 x 2 map: four numbers, upsampled.">
    <CkShot
      src={W9_imgResolution}
      w={1680}
      h={470}
      fit="contain"
      dark
      alt="A Hand image, its raw 2 x 2 Grad-CAM cells, the upsampled map and the 4 x 4 map at denseblock3"
      caption="The MedNIST classifier, held-out Hand image. denseblock3 gives 4 x 4, sixteen values, and a different map."
    />
  </ConceptPage>
);

const W9_Methods: Page = () => (
  <ConceptPage {...W9_S3} eyebrow="Two methods" title="Grad-CAM and occlusion often disagree." sub="Same model, same images, same class. Maps that disagree cannot both be the reason.">
    <CkShot
      src={W9_imgMethods}
      w={1680}
      h={560}
      fit="contain"
      dark
      alt="One held-out image per MedNIST class with its Grad-CAM and occlusion maps"
      caption={`One held-out image per class, for its true class. Bottom: occlusion as a logit drop (largest per image ${W9_p2(W9_SUM.max_logit_drop[0])} to ${W9_p2(W9_SUM.max_logit_drop[1])}); as a probability, every drop is under 0.01.`}
    />
  </ConceptPage>
);

const W9_Randomization: Page = () => (
  <ConceptPage
    {...W9_S3}
    eyebrow="The randomization check"
    title="Five random draws are too noisy to pass or fail."
    sub="Adebayo et al. 2018: randomize the weights, and a map that explains the model must change."
  >
    <CkShot
      src={W9_imgRandom}
      w={1680}
      h={460}
      fit="contain"
      dark
      alt="Grad-CAM at 2 x 2 of the trained DenseNet121 and of five random-weight copies, for a BreastMRI and a HeadCT image"
      caption={`Trained Grad-CAM (left) and five random-weight copies, seeds 0 to 4. Over ${W9_SUM.n_images} images: rho ${W9_f2(W9_SUM.rho_2x2[0])} to ${W9_f2(W9_SUM.rho_2x2[1])}; ${W9_SUM.constant_2x2} of ${W9_SUM.n_images * W9_SUM.draws} random maps constant.`}
    />
    <CkA d={500}>
      <div style={{ fontSize: 28, lineHeight: 1.45, color: C.muted }}>
        Four values allow few orderings, so unrelated maps agree or disagree by chance; at 4 x 4 the medians still run from {W9_f2(W9_SUM.median_4x4[0])} to {W9_f2(W9_SUM.median_4x4[1])}. In the paper, Grad-CAM passes. Repeat a check over several draws and report the spread.
      </div>
    </CkA>
  </ConceptPage>
);

const W9_Shortcuts: Page = () => (
  <ConceptPage
    {...W9_S3}
    eyebrow="Shortcuts"
    title="Is evidence off the body a shortcut?"
    sub="MedNIST's classes come from different collections, so borders or background could give them away."
  >
    <CkShot
      src={W9_imgShortcut}
      w={1680}
      h={330}
      fit="contain"
      dark
      alt="BreastMRI and Hand images with the top 10 percent of the trained Grad-CAM and of a random 2 x 2 map marked over the body mask"
      caption="Grey: the body (image > 0.05). Red: top 10% of the trained Grad-CAM. Blue: top 10% of one random 2 x 2 map."
    />
    <CkA d={500}>
      <Callout kicker="What a map with no information gives">
        {`BreastMRI: ${W9_p2(W9_first('BreastMRI').cam_on_body)} of the trained map's top 10% lies on the body, and 200 random 2 x 2 maps give ${W9_p2(W9_first('BreastMRI').null_on_body[0])} to ${W9_p2(W9_first('BreastMRI').null_on_body[1])}. The top 10% is one corner block, so where it lands is chance and the map cannot answer.`}
      </Callout>
    </CkA>
  </ConceptPage>
);

const W9_Intervention: Page = () => (
  <ConceptPage
    {...W9_S3}
    eyebrow="An intervention"
    title="Change the image and check the prediction."
    sub={`${W9_INT.per_class} held-out images per class: set the background to 0, or remove the body and keep the background.`}
    split={560}
    gap={60}
    left={
      <CkShot
        src={W9_imgIntervention}
        w={560}
        h={540}
        fit="contain"
        dark
        alt="A BreastMRI, a ChestCT and a Hand image as is, with the background set to 0 and with the body removed, with the class the model gives each"
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <DataTable
          columns={['Images', 'Accuracy', 'Of note']}
          widths={['290px', '170px', '1fr']}
          rows={[
            ['original', W9_p3(W9_INT.accuracy.original), 'all six classes'],
            ['background 0', W9_p3(W9_INT.accuracy['background set to 0']), `ChestCT ${W9_p2(W9_INT.by_class['background set to 0'].ChestCT)}`],
            ['body removed', W9_p3(W9_INT.accuracy['body removed']), `nearly all ${W9_INT.black_image}, like a black image`],
          ]}
        />
        <CkA d={520}>
          <Takeaway>A saliency map is a measurement with settings and failure modes. Check its normalization, activation, resolution and range, repeat a sanity check over several draws, test what it suggests with an intervention, and never read it as a reason.</Takeaway>
        </CkA>
      </div>
    }
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: A systematic audit
  W9_Divider1: `This section turns eight weeks of audits into one method. We climb a ladder from claims to files on disk, and we practise it on a small example repository. About 12 minutes for this section.`,
  // Silent failures
  W9_Silent: `A silent bug runs without an error. The four signs on the left are what people usually take as proof that code works, and none of them is. The quote is from the Medical AI Skills catalog, and it applies to any code, whoever wrote it.`,
  // The audit ladder
  W9_Ladder: `The ladder is the order of an audit. Start with what the project claims and how each number was produced, then who or what wrote each file, then data and splits, transforms, the model, loss and metric, the evaluation, and last the files on disk. Answer each question with a check you can run, and treat what you read in the code as a lead for a check.`,
  // Invariants and checks
  W9_Invariants: `Every rung tests one of the invariants in the course's AGENTS.md, and course_utils.audit has a check for each. You have used all of them: label values since Week 2, same grid since Week 1, patient overlap since Week 4, the training sanity checks since Week 5. The audit is these checks, run in order on someone else's code.`,
  // What counts as evidence
  W9_Evidence: `A finding has six fields, which are where, what, the evidence, the impact, the smallest fix, and the check that would have caught it earlier. The evidence is a check that fails on the bug and passes on the fix. A check that always fails proves nothing, and neither does one that always passes. Keep the finding next to the code, in the review or the pull request, so the next reader sees it.`,
  // Predict: which checks fail
  W9_PredictExample: `Ask people to commit to an answer before you reveal it. The repository segments the hippocampus on MR, from the Decathlon's Task04, and its README promises one uint8 mask per image in the image's original space. The code runs three checks on each saved file with nibabel and NumPy. Most people expect the same-grid check to fail. None of the three fails, because all three test the form of the file, and the bug moved the voxels while the header stayed right. Only a comparison with the reference label shows it.`,
  // A worked finding
  W9_WorkedFinding: `Bisecting finds the step. The prediction in memory has a Dice of about 0.87 to 0.89, and the file on disk about 0, so the bug is in the save step. There, save_mask flips the mask in x and y and writes it with the unflipped affine, and the world centroids show anterior and posterior swapped. The slide shows four fields of the finding. Its impact is the Dice drop, and the check that would have caught it earlier is a comparison of the saved file with the reference label.`,
  // Calibration
  W9_Calibration: `Calibration matters as much as finding bugs. This Invertd line sets nearest_interp to False, which looks like it breaks the rule that labels are never interpolated. Here it is fine. It inverts probabilities before the argmax, so the saved mask is still integer, and the inversion only crops padding. Say why, and keep a test that would fail if that changed. Run the reference label through the pre transforms, one-hot it, pass it through post as the prediction, and check that the saved file equals the reference. A label-values check alone passes either way, because argmax always returns integers.`,
  // Divider: Grad-CAM and occlusion
  W9_Divider3: `This section looks inside the Week 5 MedNIST classifier. We meet two saliency methods, four defaults that change their output, a sanity check that turns out to be too noisy here, and an intervention that answers the question a map cannot. About 22 minutes for this section.`,
  // What a saliency map is
  W9_WhatSaliency: `A saliency map scores each pixel for how much it mattered to one class score. That is all it shows. It does not say why the model decided, whether the model is right, or anything finer than its own grid, and hiding a patch creates an image the model never saw.`,
  // Grad-CAM
  W9_GradCamPage: `Grad-CAM takes the activations of one layer and the gradient of the class score with respect to them. It weights each channel by its mean gradient, sums the weighted channels and cuts off the negative part. MONAI then upsamples the map to the image size and post-processes it. The code line sets the layer and the postprocessing explicitly.`,
  // Occlusion sensitivity
  W9_OcclusionPage: `Occlusion sensitivity is model-agnostic: hide a patch, run the model, record the class scores, move the patch and repeat. On a 64 by 64 image that is 81 forward passes, one image at a time. Low values in the map mean the patch mattered, so importance is the unoccluded score minus the map. This classifier is so confident that its probabilities barely move, so the code reads the logits, with activate=False.`,
  // Four defaults
  W9_Defaults: `Four defaults in MONAI 1.6.1 change the map without a warning. The default postprocessing inverts the map. activate=True picks a sigmoid from the number of input channels, so a one-channel image gets per-class sigmoids that do not sum to one; pass a softmax, or False for raw logits. class_idx=None explains the predicted class, and the docstring's layer gives a 2 by 2 map on MedNIST.`,
  // Predict: default normalizer
  W9_PredictNormalizer: `The toy model's class 0 depends only on the top-left quadrant, so a correct map is high there. Ask for a prediction before revealing. With the default postprocessing the region comes out near 0: MONAI's docstring says the normalizer will flip magnitudes.`,
  // The toy, as a figure
  W9_ToyPage: `Here is the same result as a picture. In the middle panel the important quadrant is the darkest one; on a real image nothing would tell you. With ScaleIntensity, on the right, it is the brightest. Use a toy with known evidence whenever you set up a saliency method.`,
  // Resolution
  W9_Resolution: `At class_layers.relu a 64 by 64 image gives a 2 by 2 feature map. The second panel shows those four numbers, the third the same four numbers upsampled, which looks like a detailed map. One layer earlier, denseblock3 gives 4 by 4, and the picture changes. A 3D DenseNet121 is coarser still: a 64 by 64 by 64 volume gives 2 by 2 by 2 at the same layer, eight numbers. Always print the feature map size.`,
  // Two methods disagree
  W9_Methods: `These are the same model, the same images and the same class, explained two ways. Grad-CAM and occlusion often highlight different regions. Read the numbers in the titles, because the colour scale stretches any range, and as probabilities these drops are all under one percent. Occlusion also gives no signal on the black background, because hiding a zero changes nothing.`,
  // Randomization
  W9_Randomization: `Adebayo and colleagues proposed a simple test: compute the map again with random weights, and expect it to change. The course drew five random networks. For one image the correlations run from strongly positive to strongly negative, and many random maps are constant. With four values per map this test is too noisy to pass or fail; in the paper, at full scale, Grad-CAM passes.`,
  // Shortcuts
  W9_Shortcuts: `MedNIST's classes come from different collections, so a model could use borders or background: a shortcut. For the BreastMRI image none of the top 10 percent of Grad-CAM pixels lies on the body, which looks like one. But random 2 by 2 maps give the same answer, because the top 10 percent is one corner block. Ask the audience what would answer the question instead.`,
  // Intervention
  W9_Intervention: `An intervention answers it: change the image and watch the prediction. Setting the background to zero keeps almost every answer, with ChestCT dropping a little. Removing the body loses almost every answer, and the model calls nearly every remaining image BreastMRI, which is what an all-black image gets. So this model needs the body. A map suggests where to look, and a test of how the model behaves decides.`,
};
// </notes>
