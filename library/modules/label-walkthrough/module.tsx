/**
 * Module label-walkthrough: Label walkthrough in 3D Slicer
 *
 * 1.0 workshop deck, v1.0.0 pages 41-46. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import imgLabelSlicer from '@assets/img/label-slicer.jpg';

// ── Walkthrough: label with AI in 3D Slicer ─────────────────────────────────

const LABEL_STEPS = ['Install', 'Start server', 'Annotate', 'Train + learn'];

const WalkLabelIntro: Page = () => (
  <WalkIntro
    product="MONAI Label"
    title="Label with AI in 3D Slicer."
    sub="Serve the radiology sample app on the spleen dataset, annotate with auto-segmentation, and retrain on your corrections."
    steps={LABEL_STEPS}
    needs={['Python ≥ 3.10', 'NVIDIA GPU', '3D Slicer 5.x', 'MONAI Label extension']}
    link="github.com/Project-MONAI/MONAILabel → sample-apps/radiology"
  />
);

WalkLabelIntro.transition = bloom;

const WalkLabel1: Page = () => (
  <Frame chapter="04 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Label" title="Step 1 · Install, then download an app and data." />
    <Box x={120} y={278} w={1060}>
      <CodeBlock
        w={1060}
        size={24}
        lang="sh"
        title="bash"
        code={`
$ pip install -U monailabel

$ monailabel apps --download --name radiology --output apps

$ monailabel datasets --download --name Task09_Spleen \\
    --output datasets
`}
      />
    </Box>
    <Explain>
      <Steps>
        <Step>
          <ExplainItem line="app" text="Sample apps define models, transforms, and strategies in plain Python you can edit." />
        </Step>
        <Step>
          <ExplainItem line="data" text="Any folder of NIfTI files works, or point it at a DICOMweb server." />
        </Step>
        <Step>
          <ExplainItem line="SAM2" text="SAM2 installs by default on Python ≥ 3.10. Turn it off with --conf sam2 false." />
        </Step>
      </Steps>
    </Explain>
    <WalkRail id="label" steps={LABEL_STEPS} at={0} />
  </Frame>
);

WalkLabel1.transition = morph;

const WalkLabel2: Page = () => (
  <Frame chapter="04 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Label" title="Step 2 · Start the server." />
    <Box x={120} y={278} w={1060}>
      <CodeBlock
        w={1060}
        size={23}
        lang="sh"
        title="bash"
        hl={[2, 3]}
        code={`
$ monailabel start_server --app apps/radiology \\
    --studies datasets/Task09_Spleen/imagesTr \\
    --conf models segmentation_spleen

INFO:     Uvicorn running on http://0.0.0.0:8000
`}
      />
    </Box>
    <Explain>
      <Steps>
        <Step>
          <ExplainItem line="--app" text="Choose the app: radiology, pathology, endoscopy, monaibundle, or your own." />
        </Step>
        <Step>
          <ExplainItem line="--conf" text={<>Pick models, such as <code style={{ fontFamily: MONO }}>deepedit</code>, <code style={{ fontFamily: MONO }}>segmentation</code>, or <code style={{ fontFamily: MONO }}>all</code>.</>} />
        </Step>
        <Step>
          <ExplainItem line=":8000" text={<>Swagger UI is at <code style={{ fontFamily: MONO }}>/</code>, ReDoc at <code style={{ fontFamily: MONO }}>/docs</code>, and OHIF at <code style={{ fontFamily: MONO }}>/ohif</code>.</>} />
        </Step>
      </Steps>
    </Explain>
    <WalkRail id="label" steps={LABEL_STEPS} at={1} />
  </Frame>
);

WalkLabel2.transition = morph;

const WalkLabel3: Page = () => (
  <Frame chapter="04 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Label" title="Step 3 · Annotate in 3D Slicer." />
    <Box x={120} y={270} w={1060}>
      <A k="left" d={100}>
        <Shot src={imgLabelSlicer} w={1060} h={560} caption="3D Slicer's MONAI Label module runs auto-segmentation, then interactive refinement." />
      </A>
    </Box>
    <Explain>
      <Steps>
        <Step>
          <ExplainItem line="1" text="Install the MONAI Label extension from Slicer's Extensions Manager." />
        </Step>
        <Step>
          <ExplainItem line="2" text="Connect to http://127.0.0.1:8000 and click Next Sample." />
        </Step>
        <Step>
          <ExplainItem line="3" text="Run auto-segmentation, then refine with clicks, scribbles, or SAM2." />
        </Step>
        <Step>
          <ExplainItem line="4" text="Click Submit Label to save the correction to the datastore." />
        </Step>
      </Steps>
    </Explain>
    <WalkRail id="label" steps={LABEL_STEPS} at={2} />
  </Frame>
);

WalkLabel3.transition = morph;

const WalkLabel4: Page = () => (
  <Frame chapter="04 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Label" title="Step 4 · Retrain and pick the next case, over REST." />
    <Box x={120} y={278} w={1060}>
      <CodeBlock
        w={1060}
        size={21}
        lang="sh"
        title="bash"
        code={`
$ curl http://127.0.0.1:8000/info/
$ curl -X POST "http://127.0.0.1:8000/infer/segmentation_spleen\\
?image=spleen_10&output=image" -o seg.nii.gz
$ curl -X PUT "http://127.0.0.1:8000/datastore/label?image=spleen_10" \\
    -F "label=@seg.nii.gz"
$ curl -X POST http://127.0.0.1:8000/train/segmentation_spleen \\
    -H "Content-Type: application/json" -d '{"max_epochs": 10}'
$ curl -X POST http://127.0.0.1:8000/activelearning/random
`}
      />
    </Box>
    <Explain>
      <Steps>
        <Step>
          <ExplainItem line="infer" text="Every viewer button is one of these calls. Script them for batch work." />
        </Step>
        <Step>
          <ExplainItem line="label" text="Save a corrected mask to the datastore." />
        </Step>
        <Step>
          <ExplainItem line="train" text="Fine-tune in the background while annotation continues." />
        </Step>
        <Step>
          <ExplainItem line="next" text="Ask the active-learning strategy which image to label next." />
        </Step>
      </Steps>
    </Explain>
    <WalkRail id="label" steps={LABEL_STEPS} at={3} />
  </Frame>
);

WalkLabel4.transition = morph;

const Quote = ({ quote, name, role, photo, chapter }: { quote: string; name: string; role: string; photo?: string; chapter: string }) => (
  <Frame chapter={chapter} tone="brand">
    <NetworkField w={1920} h={1080} n={36} seed={quote.length} opacity={0.3} />
    <Box x={160} y={170} w={1600}>
      <A k="fade" dur={900}>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: 220, lineHeight: 0.6, color: C.tealSoft, height: 110 }}>“</div>
      </A>
      <A d={150}>
        <p style={{ margin: '20px 0 0', fontSize: 60, fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.01em' }}>{quote}</p>
      </A>
      <A d={400}>
        <div style={{ marginTop: 60, display: 'flex', alignItems: 'center', gap: 28 }}>
          {photo && <Avatar src={photo} size={110} ring={C.tealSoft} />}
          <div>
            <div style={{ fontSize: 34, fontWeight: 700 }}>{name}</div>
            <div style={{ marginTop: 6, fontSize: 25, color: 'rgba(255,255,255,0.78)', maxWidth: 1300 }}>{role}</div>
          </div>
        </div>
      </A>
    </Box>
  </Frame>
);

const QuoteCooper: Page = () => (
  <Quote
    chapter="04 · MONAI Label"
    quote="MONAI Label will enable pathologists and scientists to build accurate models without knowing anything about AI. This is an important step in making AI a universal tool for pathology research."
    name="Lee A. D. Cooper, PhD"
    role="Director, Computational Pathology · Northwestern University Feinberg School of Medicine · quoted in 2022"
  />
);

QuoteCooper.transition = bloom;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Walkthrough intro: Label
  WalkLabelIntro: `The second technical walkthrough covers labeling with AI in 3D Slicer. Again, we'll step through it rather than run it live.

To try it afterwards you'll need a GPU for the server, 3D Slicer 5.x, and the MONAI Label extension from Slicer's Extensions Manager. The same flow is in the tutorials repo as monailabel_HelloWorld_radiology_3dslicer.

There are four steps.`,
  // Step 1
  WalkLabel1: `Install monailabel, then download the radiology sample app and the spleen dataset.

Sample apps are plain Python that you can copy and edit. monailabel installs SAM2 by default on Python 3.10 and later.`,
  // Step 2
  WalkLabel2: `Start the server with the radiology app, point it at the images, and select the segmentation_spleen model.

Then open http://127.0.0.1:8000. Swagger UI is at the root, ReDoc is at /docs, and a bundled OHIF viewer is at /ohif.`,
  // Step 3
  WalkLabel3: `In Slicer, open the MONAI Label module, connect to the server, and click Next Sample. Run auto-segmentation, refine the result with clicks, scribbles, or SAM2, and then click Submit Label.

Each submitted correction becomes training data.`,
  // Step 4
  WalkLabel4: `Every button in the viewer maps to a REST call, so you can script the whole flow: run inference, save a label, start training, and ask the active-learning strategy for the next image.

That's also how you'd integrate MONAI Label into your own tools.`,
  // Quote: Cooper
  QuoteCooper: `Lee Cooper at Northwestern said this about pathology in 2022. His point is that domain experts can build models themselves without first becoming AI engineers.`,
};
// </notes>
