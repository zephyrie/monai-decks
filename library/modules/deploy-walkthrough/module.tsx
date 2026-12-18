/**
 * Module deploy-walkthrough: Deploy walkthrough: App SDK and MAP
 *
 * 1.0 workshop deck, v1.0.0 pages 56-57. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
const DEPLOY_STEPS = ['Compose the app', 'Run + package'];

const DagNode = ({ y, title, sub, d, strong = false }: { y: number; title: string; sub: string; d: number; strong?: boolean }) => (
  <Box x={1300} y={y} w={380} h={92}>
    <A k="pop" d={d} dur={500}>
      <div style={{ height: 92, boxSizing: 'border-box', padding: '14px 22px', borderRadius: 14, background: strong ? C.deep : C.white, color: strong ? C.white : C.ink, border: strong ? 'none' : `2px solid ${C.rule}` }}>
        <div style={{ fontSize: 26, fontWeight: 700 }}>{title}</div>
        <div style={{ marginTop: 2, fontFamily: MONO, fontSize: 18, color: strong ? C.tealSoft : C.muted }}>{sub}</div>
      </div>
    </A>
  </Box>
);

const DAG_Y = [270, 400, 530, 660, 790];

const AppGraph = () => (
  <>
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
      <defs>
        <marker id="dag-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={C.blue} />
        </marker>
      </defs>
      {DAG_Y.slice(0, 4).map((y) => (
        <line key={y} x1={1490} y1={y + 92} x2={1490} y2={y + 126} stroke={C.blue} strokeWidth={3} markerEnd="url(#dag-arrow)" />
      ))}
      <path d={`M 1680 ${DAG_Y[1] + 46} C 1760 ${DAG_Y[1] + 46}, 1760 ${DAG_Y[4] + 46}, 1688 ${DAG_Y[4] + 46}`} fill="none" stroke={C.blue} strokeWidth={3} strokeDasharray="8 8" markerEnd="url(#dag-arrow)" />
      <text x={1772} y={(DAG_Y[1] + DAG_Y[4]) / 2 + 52} fontSize={17} fill={C.muted} transform={`rotate(90 1772 ${(DAG_Y[1] + DAG_Y[4]) / 2 + 52})`} textAnchor="middle">
        series metadata
      </text>
    </svg>
    <Traveller path={`M 1490 ${DAG_Y[0] + 92} L 1490 ${DAG_Y[4]}`} dur={3000} delay={900} size={12} />
    <DagNode d={200} y={DAG_Y[0]} title="DICOM Data Loader" sub="study folder in" />
    <DagNode d={280} y={DAG_Y[1]} title="Series Selector" sub="rules pick the CT series" />
    <DagNode d={360} y={DAG_Y[2]} title="Series to Volume" sub="3D image + metadata" />
    <DagNode d={440} y={DAG_Y[3]} title="Bundle Inference" sub="spleen_ct_segmentation" strong />
    <DagNode d={520} y={DAG_Y[4]} title="DICOM SEG Writer" sub="result out as DICOM" />
  </>
);

const WalkDeploy1: Page = () => (
  <Frame chapter="06 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Deploy" title="Step 1 · Compose operators into an application." />
    <Box x={120} y={262} w={1100}>
      <CodeBlock
        w={1100}
        size={20}
        title="app.py (from examples/apps/ai_spleen_seg_app)"
        hl={[8, 9, 10, 12, 13, 14, 15, 16]}
        code={`
class AISpleenSegApp(Application):
    def compose(self):
        ctx = Application.init_app_context(self.argv)
        loader = DICOMDataLoaderOperator(self, CountCondition(self, 1),
            input_folder=Path(ctx.input_path), name="study_loader_op")
        selector = DICOMSeriesSelectorOperator(self, rules=RULES, ...)
        to_vol = DICOMSeriesToVolumeOperator(self, ...)
        seg = MonaiBundleInferenceOperator(self, app_context=ctx,
            input_mapping=[IOMapping("image", Image, IOType.IN_MEMORY)],
            output_mapping=[IOMapping("pred", Image, IOType.IN_MEMORY)])
        writer = DICOMSegmentationWriterOperator(self, ...)
        L, S = "dicom_study_list", "study_selected_series_list"
        self.add_flow(loader, selector, {(L, L)})
        self.add_flow(selector, to_vol, {(S, S)})
        self.add_flow(to_vol, seg, {("image", "image")})
        self.add_flow(seg, writer, {("pred", "seg_image")})
`}
      />
    </Box>
    <AppGraph />
    <WalkRail id="deploy" steps={DEPLOY_STEPS} at={0} />
  </Frame>
);

WalkDeploy1.transition = morph;

const WalkDeploy2: Page = () => (
  <Frame chapter="06 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Deploy" title="Step 2 · Run it locally, then package a MAP." />
    <Box x={120} y={270} w={1100}>
      <CodeBlock
        w={1100}
        size={21}
        lang="sh"
        title="bash"
        code={`
$ pip install monai-deploy-app-sdk \\
    "holoscan-cu13==4.2.0" "holoscan-cli==4.2.0"

$ python app.py -i dcm/ -o output/ -m spleen_model/model.ts

$ monai-deploy package ai_spleen_seg_app \\
    -c ai_spleen_seg_app/app.yaml -m spleen_model/model.ts \\
    -t seg_app:latest --platform x86_64

$ monai-deploy run seg_app-x64-workstation-dgpu-linux-amd64:latest \\
    -i dcm/ -o output/
`}
      />
    </Box>
    <Box x={1270} y={270} w={530}>
      <A k="right" d={250}>
        <div style={{ padding: '28px 30px', borderRadius: 'var(--osd-radius)', background: '#FDF1DE', borderLeft: `8px solid ${C.amber}` }}>
          <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: '#9A5B00' }}>PIN HOLOSCAN ≤ 4.2</div>
          <div style={{ marginTop: 10, fontSize: 25, lineHeight: 1.45, color: C.soft }}>
            holoscan-cli 4.3 deprecated MAP packaging and dropped the <code style={{ fontFamily: MONO }}>monai-deploy</code> command. App SDK 4.0 is tested with 4.2, and its wheel doesn't pin that version.
          </div>
        </div>
      </A>
      <A k="right" d={400}>
        <div style={{ marginTop: 26, fontSize: 24, lineHeight: 1.45, color: C.muted }}>
          <code style={{ fontFamily: MONO, color: C.ink }}>-i/-o/-m</code> map to <code style={{ fontFamily: MONO, color: C.ink }}>HOLOSCAN_INPUT_PATH</code>, <code style={{ fontFamily: MONO, color: C.ink }}>…OUTPUT_PATH</code>, <code style={{ fontFamily: MONO, color: C.ink }}>…MODEL_PATH</code> inside the container.
        </div>
      </A>
    </Box>
    <WalkRail id="deploy" steps={DEPLOY_STEPS} at={1} />
  </Frame>
);

WalkDeploy2.transition = morph;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Deploy step 1
  WalkDeploy1: `This is the spleen example from App SDK 4.0, shortened. The operators are a DICOM loader, a series selector, series-to-volume, Bundle inference, and a DICOM SEG writer. The add_flow calls connect them into the graph on the right.

The inference step runs the same spleen Bundle we used in chapter three.`,
  // Deploy step 2
  WalkDeploy2: `Run the app locally with the -i, -o, and -m options, then package it as a MAP container and run that.

Pin the Holoscan version. holoscan-cli 4.3 deprecated MAP packaging and removed the monai-deploy command. App SDK 4.0 is tested with Holoscan 4.2, and the wheel doesn't pin that version, so pin both packages yourself as shown.`,
};
// </notes>
