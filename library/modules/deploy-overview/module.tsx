/**
 * Module deploy-overview: MONAI Deploy: the gap, and production use
 *
 * 1.0 workshop deck, v1.0.0 pages 54-55 and 58. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import stats from '@assets/stats.json';
import imgAide from '@assets/img/aide-viewer.jpg';
import imgMayoMarketplace from '@assets/site/mayo-siemens-marketplace.jpg';
import imgMayoViewer from '@assets/site/mayo-caii-viewer.jpg';

const DividerDeploy: Page = () => (
  <Divider
    num="06"
    title="MONAI Deploy"
    sub="Turn a trained model into an app that takes DICOM in, returns DICOM out, and runs on the hospital's platforms."
    items={['The deployment gap', 'Compose an app', 'Run + package', 'In production']}
  />
);

DividerDeploy.transition = bloom;

const DeployGap: Page = () => (
  <Frame chapter="06 · MONAI Deploy">
    <Header eyebrow="The deployment gap" title="A clinical app needs more than a trained model." sub="You need all of these steps before a radiologist sees a result." />
    <Box x={120} y={318} w={760}>
      <A k="left" d={100}>
        <Card kicker="Why it's hard" accent={C.coral} h={600}>
          <ul style={{ margin: '16px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'Selecting the right DICOM series',
              'Loading and validating DICOM',
              'Pre- and post-processing',
              'Running inference efficiently',
              'Writing results as DICOM SEG / SR',
              'Showing results in the viewer',
              'Monitoring, versioning, audit',
            ].map((t) => (
              <li key={t} style={{ display: 'flex', gap: 14, fontSize: 27, lineHeight: 1.35, color: C.soft }}>
                <span style={{ color: C.coral, fontWeight: 700 }}>✕</span>
                {t}
              </li>
            ))}
          </ul>
        </Card>
      </A>
    </Box>
    <Box x={940} y={318} w={860}>
      <A k="right" d={250}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ padding: '18px 24px', borderRadius: 14, background: C.panel, fontSize: 27, fontWeight: 700 }}>Trained model</div>
          <Arrow w={70} color={C.dim} dashed />
          <div style={{ padding: '18px 24px', borderRadius: 14, background: '#FDE8E8', color: '#B42318', fontSize: 27, fontWeight: 700 }}>???</div>
          <Arrow w={70} color={C.dim} dashed />
          <div style={{ padding: '18px 24px', borderRadius: 14, background: C.deep, color: C.white, fontSize: 27, fontWeight: 700 }}>Clinic</div>
        </div>
      </A>
      <A k="rise" d={450}>
        <div style={{ marginTop: 40, padding: '34px 38px', borderRadius: 'var(--osd-radius)', background: C.navy, color: C.white }}>
          <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.teal }}>MONAI DEPLOY APP SDK {stats.pypi.deploy.version}</div>
          <div style={{ marginTop: 12, fontSize: 36, fontWeight: 700, lineHeight: 1.25 }}>Python operators in a graph, packaged as a MONAI Application Package (MAP).</div>
          <div style={{ marginTop: 16, fontSize: 25, lineHeight: 1.45, color: 'rgba(255,255,255,0.78)' }}>
            Built on NVIDIA Holoscan SDK, with ready-made DICOM loaders, series selectors, Bundle inference, and DICOM SEG / SR writers.
          </div>
        </div>
      </A>
    </Box>
  </Frame>
);

const ProdCard = ({ img, title, who, body, d }: { img?: string; title: string; who: string; body: string; d: number }) => (
  <A d={d}>
    <div style={{ display: 'flex', gap: 24, height: 300, boxSizing: 'border-box', padding: 24, borderRadius: 'var(--osd-radius)', background: C.white, border: `1.5px solid ${C.rule}` }}>
      {img && <img src={img} alt="" style={{ width: 340, height: 252, objectFit: 'cover', borderRadius: 12, flex: 'none', background: '#000' }} />}
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.tealText }}>{who}</div>
        <div style={{ marginTop: 8, fontSize: 31, fontWeight: 700, lineHeight: 1.2 }}>{title}</div>
        <div style={{ marginTop: 10, fontSize: 23, lineHeight: 1.45, color: C.muted }}>{body}</div>
      </div>
    </div>
  </A>
);

const InProduction: Page = () => (
  <Frame chapter="06 · MONAI Deploy" tone="tint">
    <Header eyebrow="In production" title="Hospitals already run MONAI applications." />
    <Box x={120} y={262} w={1680} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
      <ProdCard d={100} img={imgMayoMarketplace} who="Mayo Clinic × Siemens" title="On the Siemens marketplace" body="A Mayo research-use app built with MONAI Core and Deploy. 10,000+ institutions can install it, most in under an hour without code." />
      <ProdCard d={200} img={imgMayoViewer} who="Mayo Clinic Florida · CAII" title="AI inside the radiology workflow" body="MONAI-packaged models run in the clinical pipeline, and their results appear in the CAII viewer." />
      <ProdCard d={300} img={imgAide} who="London AI Centre · NHS" title="AIDE across NHS trusts" body="AIDE deploys models at scale, connects them to patient records, and returns results to clinical systems." />
      <ProdCard d={400} who="Siemens Healthineers · CAI²R mercure · AWS" title="Platforms that run MAPs" body="MONAI Deploy is part of syngo.via and Syngo Carbon. The open-source mercure DICOM orchestrator runs MAPs. AWS HealthImaging has a connector." />
    </Box>
    <Source>Sources: project-monai.github.io success stories and case studies (retrieved Dec 11, 2026); NVIDIA blog (Dec 2024); AWS ML blog (Nov 2023).</Source>
  </Frame>
);

// Variant of DividerDeploy for decks without the walkthroughs: its topic list matches what they include.
const DividerDeployTour: Page = () => (
  <Divider
    num="06"
    title="MONAI Deploy"
    sub="Turn a trained model into an app that takes DICOM in, returns DICOM out, and runs on the hospital's platforms."
    items={['The deployment gap', 'In production']}
  />
);

DividerDeployTour.transition = bloom;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Deploy
  DividerDeploy: `Chapter six is MONAI Deploy. It's short, about 15 minutes.`,
  // Deployment gap
  DeployGap: `A trained checkpoint isn't an application yet. To get from one to the other you need series selection, DICOM loading, pre- and post-processing, efficient inference, writing DICOM SEG or SR, showing results to a clinician, and monitoring and audit.

The App SDK builds the application from Python operators in a graph and packages it as a MONAI Application Package, which takes DICOM in and returns DICOM out.`,
  // In production
  InProduction: `Some production deployments:
- Mayo Clinic Florida's Center for Augmented Intelligence in Imaging (CAII) runs MONAI-packaged models in its radiology workflow.
- A Mayo app built with MONAI is offered on the Siemens Healthineers Digital Marketplace. More than 10,000 institutions have access to it, which is the marketplace's reach, not a count of installs. It's labelled for research use only, and most installs take under an hour without code.
- Siemens Healthineers integrated MONAI Deploy into syngo.via and Syngo Carbon.
- The open-source mercure DICOM orchestrator, from NYU's Center for Advanced Imaging Innovation and Research (CAI²R), runs MAPs.
- The AI Centre's AIDE platform lets NHS trusts deploy models connected to patient records, with results returned to clinical systems.

MONAI provides the tooling. Each app's validation and regulatory clearance belong to whoever ships it.`,
  // Divider: MONAI Deploy (overview only)
  DividerDeployTour: `Chapter six is a short look at MONAI Deploy. We'll cover what it takes to turn a trained model into a clinical application, and where MONAI applications run today.`,
};
// </notes>
