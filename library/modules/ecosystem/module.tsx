/**
 * Module ecosystem: Ecosystem and status board
 *
 * 1.0 workshop deck, v1.0.0 pages 13-17. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import stats from '@assets/stats.json';

const DividerEcosystem: Page = () => (
  <Divider
    num="02"
    title="The ecosystem"
    sub="Annotate in Label, train in Core, deploy with Deploy. They share one bundle format and data conventions, so each works alone or together."
    items={['Three projects', 'The workflow', 'The MONAI stack', 'Status board']}
  />
);

DividerEcosystem.transition = bloom;

// Morphing card backgrounds: only the coloured shape travels (text fades in
// after the morph), so nothing is stretched mid-flight.
const ECO = {
  label: { fill: '#D9F3F1', ink: C.tealText },
  core: { fill: '#DCEAF4', ink: C.blue },
  deploy: { fill: C.deep, ink: C.white },
} as const;

const EcoShape = ({ id, x, y, w, h }: { id: keyof typeof ECO; x: number; y: number; w: number; h: number }) => (
  <MorphElement id={`eco-${id}`}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, background: ECO[id].fill }} />
  </MorphElement>
);

const EcoText = ({ x, id, kicker, name, body, version }: { x: number; id: keyof typeof ECO; kicker: string; name: string; body: string; version: string }) => (
  <Box x={x + 36} y={352} w={468}>
    <div className="mw-a" style={{ animationName: 'mw-fade', animationDuration: '500ms', animationDelay: '250ms', color: ECO[id].ink }}>
      <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em' }}>{kicker}</div>
      <div style={{ marginTop: 10, fontSize: 44, fontWeight: 700, color: id === 'deploy' ? C.white : C.ink }}>{name}</div>
      <div style={{ marginTop: 12, fontSize: 26, lineHeight: 1.42, color: id === 'deploy' ? 'rgba(255,255,255,0.8)' : C.soft }}>{body}</div>
      <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 22, color: id === 'deploy' ? C.tealSoft : ECO[id].ink }}>{version}</div>
    </div>
  </Box>
);

const Ecosystem: Page = () => (
  <Frame chapter="02 · Ecosystem">
    <Header eyebrow="Three projects" title="MONAI is three projects that work together." />
    <EcoShape id="label" x={120} y={316} w={540} h={330} />
    <EcoShape id="core" x={690} y={316} w={540} h={330} />
    <EcoShape id="deploy" x={1260} y={316} w={540} h={330} />
    <EcoText x={120} id="label" kicker="ANNOTATE + CURATE" name="MONAI Label" body="AI-assisted annotation server for the viewers clinicians already use." version={`monailabel ${stats.pypi.label.version}`} />
    <EcoText x={690} id="core" kicker="BUILD + TRAIN" name="MONAI Core" body="Transforms, networks, losses, metrics, and Bundles for PyTorch." version={`monai ${stats.pypi.core.version}`} />
    <EcoText x={1260} id="deploy" kicker="PACKAGE + RUN" name="MONAI Deploy" body="App SDK to turn models into DICOM‑native clinical applications." version={`monai-deploy-app-sdk ${stats.pypi.deploy.version}`} />
    <Box x={120} y={676} w={1680}>
      <A d={450} k="rise-s">
        <div style={{ display: 'flex', alignItems: 'center', gap: 36, height: 112, padding: '0 40px', borderRadius: 22, background: C.navy, color: C.white }}>
          <span style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.18em', color: C.teal, width: 250 }}>SHARED FOUNDATION</span>
          <span style={{ fontSize: 30, fontWeight: 700 }}>MONAI Bundles</span>
          <span style={{ color: C.dim }}>·</span>
          <span style={{ fontSize: 30, fontWeight: 700 }}>Model Zoo on Hugging Face</span>
          <span style={{ color: C.dim }}>·</span>
          <span style={{ fontSize: 30, fontWeight: 700 }}>PyTorch</span>
          <span style={{ color: C.dim }}>·</span>
          <span style={{ fontSize: 30, fontWeight: 700 }}>Medical imaging I/O</span>
        </div>
      </A>
    </Box>
    <Box x={120} y={812} w={1680}>
      <A d={600} k="rise-s">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 104, padding: '0 40px', borderRadius: 22, border: `2px dashed ${C.teal}`, background: '#F2FBFA' }}>
          <span style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.18em', color: C.tealText, width: 250 }}>BUILT ON MONAI</span>
          <Tag tone="blue">NV-Segment</Tag>
          <Tag tone="blue">NV-Generate</Tag>
          <Tag tone="blue">NV-Reason</Tag>
          <Tag>Auto3DSeg</Tag>
          <Tag>VISTA-2D</Tag>
          <Tag>Model Zoo bundles</Tag>
        </div>
      </A>
    </Box>
  </Frame>
);

Ecosystem.transition = morph;

const Stage = ({ x, n, title, sub, d }: { x: number; n: string; title: string; sub: string; d: number }) => (
  <Box x={x} y={380} w={336}>
    <A k="pop" d={d} dur={600}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: C.white, border: `5px solid ${C.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 600, color: C.blue }}>
          {n}
        </div>
        <div style={{ marginTop: 22, fontSize: 36, fontWeight: 700 }}>{title}</div>
        <div style={{ marginTop: 8, fontSize: 23, lineHeight: 1.4, color: C.muted, width: 300 }}>{sub}</div>
      </div>
    </A>
  </Box>
);

const BandText = ({ x, w, id, name, tag }: { x: number; w: number; id: keyof typeof ECO; name: string; tag: string }) => (
  <Box x={x} y={720} w={w} h={120}>
    <div
      className="mw-a"
      style={{
        animationName: 'mw-fade',
        animationDuration: '450ms',
        animationDelay: `${MORPH_MS}ms`,
        height: 120,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        color: id === 'deploy' ? C.white : C.ink,
      }}
    >
      <div style={{ fontSize: 32, fontWeight: 700 }}>{name}</div>
      <div style={{ marginTop: 4, fontSize: 20, fontWeight: 700, letterSpacing: '0.14em', color: id === 'deploy' ? C.tealSoft : ECO[id].ink }}>{tag}</div>
    </div>
  </Box>
);

const Workflow: Page = () => {
  const cx = [288, 624, 960, 1296, 1632];
  return (
    <Frame chapter="02 · Ecosystem">
      <Header eyebrow="The workflow" title="Five stages turn data into a running application." sub="Label, Core, and Deploy cover these stages, and the PyTorch underneath stays visible." />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        <line x1={cx[0]} y1={426} x2={cx[4]} y2={426} stroke={C.rule} strokeWidth={6} strokeLinecap="round" />
        <line
          className="mw-a"
          x1={cx[0]}
          y1={426}
          x2={cx[4]}
          y2={426}
          stroke={C.teal}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={1344}
          style={{ ['--mw-len' as string]: 1344, animationName: 'mw-draw', animationDuration: '1600ms', animationDelay: '300ms' } as CSSProperties}
        />
      </svg>
      <Traveller path={`M ${cx[0]} 426 L ${cx[4]} 426`} dur={4200} delay={1800} />
      <Stage x={cx[0] - 168} d={100} n="01" title="Data" sub="DICOM · NIfTI · whole-slide · video" />
      <Stage x={cx[1] - 168} d={250} n="02" title="Annotate" sub="AI-assisted labeling and curation" />
      <Stage x={cx[2] - 168} d={400} n="03" title="Train" sub="Transforms · networks · losses · multi-GPU" />
      <Stage x={cx[3] - 168} d={550} n="04" title="Evaluate" sub="Metrics · benchmarks · reproducibility" />
      <Stage x={cx[4] - 168} d={700} n="05" title="Deploy" sub="MAPs · DICOM in, DICOM out" />
      <EcoShape id="label" x={464} y={720} w={320} h={120} />
      <EcoShape id="core" x={800} y={720} w={656} h={120} />
      <EcoShape id="deploy" x={1472} y={720} w={320} h={120} />
      <BandText x={464} w={320} id="label" name="MONAI Label" tag="ANNOTATE" />
      <BandText x={800} w={656} id="core" name="MONAI Core" tag="TRAIN + EVALUATE" />
      <BandText x={1472} w={320} id="deploy" name="MONAI Deploy" tag="PACKAGE + RUN" />
      <Box x={120} y={884} w={1680} style={{ fontSize: 24, color: C.muted, textAlign: 'center' }}>
        <div className="mw-a" style={{ animationName: 'mw-fade', animationDuration: '450ms', animationDelay: `${MORPH_MS + 200}ms` }}>
          A <strong style={{ color: C.ink }}>MONAI Bundle</strong> with weights, config, and metadata moves between all three projects.
        </div>
      </Box>
    </Frame>
  );
};

Workflow.transition = morph;

const Layer = ({ label, children, d, tone }: { label: string; children: ReactNode; d: number; tone: 'navy' | 'blue' | 'teal' | 'tint' | 'white' }) => {
  const bg = { navy: C.navy, blue: C.blue, teal: '#0A9C98', tint: C.light, white: C.white }[tone];
  const dark = tone === 'navy' || tone === 'blue' || tone === 'teal';
  return (
    <A k="rise-s" d={d} dur={600}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: 112, padding: '0 32px', borderRadius: 18, background: bg, border: tone === 'white' ? `1.5px solid ${C.rule}` : 'none', color: dark ? C.white : C.ink }}>
        <span style={{ width: 220, flex: 'none', fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: dark ? C.tealSoft : C.tealText }}>{label}</span>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 25, fontWeight: 700 }}>{children}</div>
      </div>
    </A>
  );
};

const Stack: Page = () => (
  <Frame chapter="02 · Ecosystem">
    <Header eyebrow="The MONAI stack" title="Five layers, from hardware up to models and apps." />
    <Box x={120} y={262} w={1680} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Layer d={640} tone="teal" label="Models + apps">
        <Chip dark>NV-Segment</Chip>
        <Chip dark>NV-Generate</Chip>
        <Chip dark>NV-Reason</Chip>
        <Chip dark>Auto3DSeg</Chip>
        <Chip dark>Model Zoo bundles</Chip>
        <Chip dark>Agent skills</Chip>
      </Layer>
      <Layer d={480} tone="blue" label="Frameworks">
        <Chip dark>MONAI Label</Chip>
        <Chip dark>MONAI Core</Chip>
        <Chip dark>MONAI Deploy App SDK</Chip>
        <Chip dark>Tutorials</Chip>
      </Layer>
      <Layer d={320} tone="tint" label="Core components">
        <Chip>Transforms</Chip>
        <Chip>Data + caching</Chip>
        <Chip>Networks + inferers</Chip>
        <Chip>Losses + metrics</Chip>
        <Chip>Bundles</Chip>
        <Chip>Generative</Chip>
      </Layer>
      <Layer d={160} tone="white" label="System software">
        <Chip>PyTorch ≥ 2.8</Chip>
        <Chip>NumPy 2</Chip>
        <Chip>CUDA</Chip>
        <Chip>TensorRT</Chip>
        <Chip>Holoscan SDK</Chip>
        <Chip>Docker · Kubernetes</Chip>
      </Layer>
      <Layer d={0} tone="navy" label="Where it runs">
        <Chip dark>Laptop + workstation</Chip>
        <Chip dark>DGX + HPC</Chip>
        <Chip dark>AWS · Azure · Google Cloud</Chip>
        <Chip dark>Edge (IGX / Holoscan)</Chip>
      </Layer>
    </Box>
  </Frame>
);

const StatusRow = ({ name, pkg, version, date, status, note, d }: { name: string; pkg: string; version: string; date: string; status: 'Active' | 'Maintained'; note: string; d: number }) => {
  const tone = { Active: 'teal', Maintained: 'blue' } as const;
  const icon = { Active: '●', Maintained: '◐' }[status];
  return (
    <A k="left" d={d} dur={550}>
      <div style={{ display: 'grid', gridTemplateColumns: '360px 250px 250px 240px 1fr', alignItems: 'center', height: 104, borderBottom: `1.5px solid ${C.rule}`, fontSize: 27 }}>
        <div>
          <div style={{ fontWeight: 700 }}>{name}</div>
          <div style={{ fontFamily: MONO, fontSize: 19, color: C.muted }}>{pkg}</div>
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 600, color: C.blue }}>{version}</div>
        <div style={{ color: C.soft, fontSize: 24 }}>{date}</div>
        <div>
          <Tag tone={tone[status]}>
            {icon}&nbsp;{status}
          </Tag>
        </div>
        <div style={{ color: C.muted, fontSize: 23, lineHeight: 1.35 }}>{note}</div>
      </div>
    </A>
  );
};

const Status2026: Page = () => {
  const p = stats.pypi;
  const g = stats.github;
  return (
    <Frame chapter="02 · Ecosystem">
      <Header eyebrow="Status board" title={`Where each project stands, ${fmtMonthYear(stats.generated)}.`} />
      <Box x={120} y={250} w={1680}>
        <div style={{ display: 'grid', gridTemplateColumns: '360px 250px 250px 240px 1fr', fontSize: 20, fontWeight: 700, letterSpacing: '0.14em', color: C.muted, paddingBottom: 12, borderBottom: `2px solid ${C.ink}` }}>
          <span>PROJECT</span>
          <span>LATEST</span>
          <span>RELEASED</span>
          <span>STATUS</span>
          <span>NOTES</span>
        </div>
        <StatusRow d={100} name="MONAI Core" pkg={p.core.package} version={p.core.version} date={fmtDate(p.core.released)} status="Active" note={`Python ${(p.core.requires_python ?? '').replace('>=', '≥ ')} · PyTorch ≥ 2.8 · ${fmtInt(g.MONAI.commits)} commits`} />
        <StatusRow d={180} name="MONAI Label" pkg={p.label.package} version={p.label.version} date={fmtDate(p.label.released)} status="Maintained" note={`SAM2 and OHIF v3 support · last commit ${fmtDate(g.MONAILabel.pushed_at)}`} />
        <StatusRow d={260} name="MONAI Deploy App SDK" pkg={p.deploy.package} version={p.deploy.version} date={fmtDate(p.deploy.released)} status="Active" note="Built on NVIDIA Holoscan SDK · CUDA 13" />
        <StatusRow d={340} name="Model Zoo" pkg="huggingface.co/MONAI" version={`${stats.models.model_zoo} bundles`} date="Hosted on HF" status="Active" note={`On Hugging Face since MONAI 1.5 · ${g['model-zoo'].contributors} contributors`} />
        <StatusRow d={420} name="Tutorials" pkg="Project-MONAI/tutorials" version="main" date={`Updated ${fmtDate(g.tutorials.pushed_at)}`} status="Active" note={`${fmtInt(g.tutorials.commits)} commits · ${g.tutorials.contributors} contributors`} />
      </Box>
      <Source>Versions and dates from the PyPI JSON API, activity from the GitHub API, retrieved {fmtDate(stats.retrieved.pypi)}.</Source>
    </Frame>
  );
};

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Ecosystem
  DividerEcosystem: `Chapter two covers the ecosystem. It has three projects that share one bundle format.`,
  // Ecosystem
  Ecosystem: `MONAI Label handles annotation, MONAI Core handles training and research, and MONAI Deploy turns models into clinical applications. The version numbers on the cards come from PyPI.

Underneath them is a shared foundation: Bundles, the Model Zoo on Hugging Face, PyTorch, and medical imaging I/O.

The bottom row lists models built on MONAI, including NV-Segment, NV-Generate, and NV-Reason. Chapter five covers those.`,
  // Workflow
  Workflow: `The three cards from the last slide move into place under the five stages.

Label covers annotation, Core covers training and evaluation, and Deploy covers packaging and running.

The Bundle connects them. The same weights, config, and metadata move from the annotation server to the training job and then to the clinical app.`,
  // Stack
  Stack: `Read it from the bottom up. MONAI runs on laptops, workstations, DGX systems, the cloud, and edge devices. Above that is system software such as PyTorch 2.8 or later, CUDA, TensorRT, and Holoscan. Then come MONAI's core components, the three frameworks, and the models and apps on top.

You can start at whichever layer fits your work.`,
  // Status
  Status2026: `Current status, generated from PyPI and GitHub.
- **Core** is active, and 1.6.1 shipped at the end of September 2026.
- **Label** is maintained. The last release was 0.8.5, and maintenance commits continue.
- **Deploy App SDK** 4.0 moved to Holoscan with CUDA 13.
- Hugging Face hosts the **Model Zoo** bundles.
- Contributors update the **Tutorials** often, and we'll come back to them at the end.`,
};
// </notes>
