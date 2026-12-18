/**
 * Module get-started: Get started and close
 *
 * 1.0 workshop deck, v1.0.0 pages 65-68. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import logoWhite from '@assets/brand/monai-logo-white.svg';
import stats from '@assets/stats.json';

const InfraCell = ({ n, label }: { n: string; label: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 76, padding: '0 22px', borderRadius: 14, background: C.white }}>
    <span style={{ fontFamily: MONO, fontSize: 21, color: C.tealText, fontWeight: 600 }}>{n}</span>
    <span style={{ fontSize: 27, fontWeight: 700 }}>{label}</span>
  </div>
);

const WhyReuse: Page = () => (
  <Frame chapter="07 · Community">
    <Header eyebrow="Why reuse MONAI" title="Spend engineering time on the part that is unique." sub="Reuse MONAI for the common parts and put your effort into what's new." />
    <Box x={120} y={318} w={900}>
      <A k="left" d={100}>
        <div style={{ padding: '26px 28px', borderRadius: 'var(--osd-radius)', background: C.light }}>
          <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText, marginBottom: 18 }}>SHARED INFRASTRUCTURE · MONAI</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <InfraCell n="01" label="Medical I/O" />
            <InfraCell n="02" label="Transforms" />
            <InfraCell n="03" label="Caching" />
            <InfraCell n="04" label="Patch sampling" />
            <InfraCell n="05" label="Metrics" />
            <InfraCell n="06" label="Bundles + packaging" />
            <InfraCell n="07" label="Annotation server" />
            <InfraCell n="08" label="DICOM in / out" />
          </div>
        </div>
      </A>
    </Box>
    <Box x={1080} y={318} w={720}>
      <A k="right" d={300}>
        <div style={{ padding: '26px 32px', borderRadius: 'var(--osd-radius)', border: `2px solid ${C.ink}`, height: 494, boxSizing: 'border-box' }}>
          <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.ink, marginBottom: 18 }}>YOUR WORK</div>
          <Steps>
            <Step>
              <div style={{ fontSize: 32, fontWeight: 700, padding: '12px 0', borderBottom: `1.5px solid ${C.rule}` }}>New architectures</div>
            </Step>
            <Step>
              <div style={{ fontSize: 32, fontWeight: 700, padding: '12px 0', borderBottom: `1.5px solid ${C.rule}` }}>Clinical hypotheses</div>
            </Step>
            <Step>
              <div style={{ fontSize: 32, fontWeight: 700, padding: '12px 0', borderBottom: `1.5px solid ${C.rule}` }}>Domain applications</div>
            </Step>
            <Step>
              <div style={{ fontSize: 32, fontWeight: 700, padding: '12px 0', borderBottom: `1.5px solid ${C.rule}` }}>Evaluation research</div>
            </Step>
            <Step>
              <div style={{ fontSize: 32, fontWeight: 700, padding: '12px 0' }}>Product differentiation</div>
            </Step>
          </Steps>
        </div>
      </A>
    </Box>
    <Box x={120} y={846} w={1680}>
      <A d={500}>
        <div style={{ padding: '22px 32px', borderRadius: 16, background: C.navy, color: C.white, fontSize: 30, fontWeight: 700 }}>
          MONAI exists so teams can share the left column <span style={{ color: C.tealSoft }}>and compete on the right.</span>
        </div>
      </A>
    </Box>
  </Frame>
);

const TutCard = ({ n, title, path, note, d, repo = 'tutorials' }: { n: string; title: string; path: string; note: string; d: number; repo?: string }) => (
  <A k="pop" d={d} dur={500}>
    <div style={{ height: 212, boxSizing: 'border-box', padding: '20px 24px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}` }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
        <span style={{ fontFamily: MONO, fontSize: 20, fontWeight: 600, color: C.tealText }}>{n}</span>
        <span style={{ fontSize: 29, fontWeight: 700 }}>{title}</span>
      </div>
      <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 18, lineHeight: 1.4, color: C.blue }}>
        {repo !== 'tutorials' && (
          <span style={{ color: C.muted }}>
            {repo}/<wbr />
          </span>
        )}
        {path.split('/').map((part, i, all) => (
          <span key={part}>
            {part}
            {i < all.length - 1 && (
              <>
                /<wbr />
              </>
            )}
          </span>
        ))}
      </div>
      <div style={{ marginTop: 8, fontSize: 21, lineHeight: 1.35, color: C.muted }}>{note}</div>
    </div>
  </A>
);

const Tutorials: Page = () => (
  <Frame chapter="07 · Community" tone="tint">
    <Header eyebrow="Learning path" title="Learn by running the tutorials." sub="Each notebook runs in Colab or Jupyter. Paths are in Project-MONAI/tutorials unless noted." />
    <Box x={120} y={300} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
      <TutCard d={100} n="01" title="Start here" path="2d_classification/monai_101.ipynb" note="MedNIST classifier in about 10 minutes" />
      <TutCard d={160} n="02" title="3D segmentation" path="3d_segmentation/spleen_segmentation_3d.ipynb" note="The walkthrough from chapter 03" />
      <TutCard d={220} n="03" title="Bundles" path="bundle/01_bundle_intro.ipynb" note="Then 02 to 05 in the same folder" />
      <TutCard d={280} n="04" title="Auto3DSeg" path="auto3dseg/notebooks/auto3dseg_hello_world.ipynb" note="A two-minute first run on a GPU with 8 GB or more" />
      <TutCard d={340} n="05" title="MONAI Label" path="monailabel/monailabel_HelloWorld_radiology_3dslicer.ipynb" note="The walkthrough from chapter 04" />
      <TutCard d={400} n="06" title="MONAI Deploy" repo="monai-deploy-app-sdk" path="notebooks/tutorials/01_simple_app.ipynb" note="Then 03_segmentation_app and 04_monai_bundle_app" />
    </Box>
    <Box x={120} y={786} w={1680}>
      <A d={520}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', fontSize: 24, color: C.muted }}>
          <span style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText, marginRight: 6 }}>AND MORE</span>
          <Chip>acceleration</Chip>
          <Chip>pathology</Chip>
          <Chip>detection</Chip>
          <Chip>registration</Chip>
          <Chip>generation</Chip>
          <Chip>federated_learning</Chip>
          <Chip>multimodal</Chip>
          <Chip>vista_3d</Chip>
        </div>
      </A>
      <A d={620}>
        <div style={{ marginTop: 22, fontSize: 23, lineHeight: 1.45, color: C.muted }}>
          NV-Generate is in <span style={{ fontFamily: MONO, color: C.ink }}>NVIDIA-Medtech/NV-Generate-CTMR</span> (inference_tutorial.ipynb). The old generation/maisi folder is deprecated.
        </div>
      </A>
    </Box>
  </Frame>
);

const Channel = ({ name, where }: { name: string; where: string }) => (
  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, padding: '12px 0', borderBottom: `1.5px solid ${C.rule}` }}>
    <span style={{ width: 210, flex: 'none', fontSize: 27, fontWeight: 700 }}>{name}</span>
    <span style={{ fontFamily: MONO, fontSize: 21, color: C.muted }}>{where}</span>
  </div>
);

const PathPill = ({ n, label }: { n: string; label: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 76, padding: '0 20px', borderRadius: 14, background: C.light }}>
    <span style={{ fontFamily: MONO, fontSize: 21, fontWeight: 600, color: C.tealText }}>{n}</span>
    <span style={{ fontSize: 25, fontWeight: 700, whiteSpace: 'nowrap' }}>{label}</span>
  </div>
);

const GetStarted: Page = () => (
  <Frame chapter="07 · Community">
    <Header eyebrow="Get started" title="How to start with MONAI." sub="Install the library and run a tutorial. Then choose how far to take part." />
    <Box x={120} y={318} w={880}>
      <A k="left" d={100}>
        <CodeBlock
          w={880}
          size={22}
          lang="sh"
          title="install"
          code={`
$ pip install monai                 # core library
$ pip install "monai[all]"          # every optional reader
$ conda install -c conda-forge monai
$ docker run --gpus all --rm -ti --ipc=host \\
    projectmonai/monai:latest
`}
        />
      </A>
      <A d={300}>
        <div style={{ marginTop: 26, fontSize: 24, lineHeight: 1.45, color: C.muted }}>
          MONAI {stats.pypi.core.version} needs Python {(stats.pypi.core.requires_python ?? '').replace('>=', '≥ ')} and PyTorch ≥ 2.8.
        </div>
      </A>
    </Box>
    <Box x={1060} y={318} w={740}>
      <A k="right" d={200}>
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText, marginBottom: 4 }}>WHERE THE COMMUNITY IS</div>
        <Channel name="Website" where="project-monai.github.io" />
        <Channel name="Code" where="github.com/Project-MONAI" />
        <Channel name="Models" where="huggingface.co/MONAI" />
        <Channel name="Questions" where="GitHub Discussions · Slack" />
        <Channel name="Videos" where="youtube.com/@projectmonai" />
        <Channel name="Contribute" where="CONTRIBUTING.md · DCO sign-off" />
      </A>
    </Box>
    <Box x={120} y={812} w={1680}>
      <A k="fade" d={400}>
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText, marginBottom: 14 }}>A PATH INTO THE PROJECT</div>
      </A>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <A k="pop" d={500} style={{ flex: 1 }}><PathPill n="01" label="Run a tutorial" /></A>
        <Arrow w={34} color={C.dim} />
        <A k="pop" d={580} style={{ flex: 1 }}><PathPill n="02" label="Try a Bundle" /></A>
        <Arrow w={34} color={C.dim} />
        <A k="pop" d={660} style={{ flex: 1 }}><PathPill n="03" label="Ask a question" /></A>
        <Arrow w={34} color={C.dim} />
        <A k="pop" d={740} style={{ flex: 1 }}><PathPill n="04" label="Join a working group" /></A>
        <Arrow w={34} color={C.dim} />
        <A k="pop" d={820} style={{ flex: 1 }}><PathPill n="05" label="Open a pull request" /></A>
      </div>
    </Box>
  </Frame>
);

const Closing: Page = () => (
  <Frame tone="brand">
    <NetworkField w={1920} h={1080} n={70} seed={2026} opacity={0.5} />
    <Rings size={1100} style={{ left: 410, top: -10 }} />
    <Box x={120} y={170} w={1680} style={{ textAlign: 'center' }}>
      <A k="fade" dur={900}>
        <img src={logoWhite} alt="MONAI" style={{ height: 120 }} />
      </A>
      <A d={200}>
        <h1 style={{ margin: '56px 0 0', fontSize: 148, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.03em' }}>Build together.</h1>
      </A>
      <A d={350}>
        <p style={{ margin: '34px auto 0', fontSize: 36, lineHeight: 1.4, maxWidth: 1200, color: 'rgba(255,255,255,0.85)' }}>
          Use it, read the code, extend it, and contribute back.
        </p>
      </A>
      <A d={500} k="rise-s">
        <div style={{ marginTop: 60, display: 'flex', justifyContent: 'center', gap: 16 }}>
          <Tag tone="ghost">Data</Tag>
          <Tag tone="ghost">Annotate</Tag>
          <Tag tone="ghost">Train</Tag>
          <Tag tone="ghost">Generate</Tag>
          <Tag tone="ghost">Evaluate</Tag>
          <Tag tone="ghost">Deploy</Tag>
          <Tag tone="ghost">Learn</Tag>
        </div>
      </A>
      <A d={650}>
        <div style={{ marginTop: 90, display: 'flex', justifyContent: 'center', gap: 70, fontFamily: MONO, fontSize: 28, color: C.tealSoft }}>
          <span>project-monai.github.io</span>
          <span>github.com/Project-MONAI</span>
          <span>huggingface.co/MONAI</span>
        </div>
      </A>
    </Box>
  </Frame>
);

Closing.transition = settle;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Why reuse
  WhyReuse: `The left column is the shared infrastructure every team needs. The right column is the work that's specific to your team: new architectures, clinical questions, applications, evaluation, and products.

MONAI lets teams share the left column so they can focus their effort on the right one.`,
  // Tutorials
  Tutorials: `The tutorials repo is the best place to go next. Each notebook opens in Colab or Jupyter and installs its own requirements.

A suggested order: monai_101 for a 10-minute start, then the spleen segmentation notebook from our walkthrough, the Bundle series, the Auto3DSeg hello world, the MONAI Label 3D Slicer notebook, and the Deploy App SDK notebooks.

For NV-Generate, use the NVIDIA-Medtech NV-Generate-CTMR repo instead of the old MAISI folder, which is deprecated.`,
  // Get started
  GetStarted: `There are four ways to install: pip, pip with all extras, conda-forge, or the projectmonai/monai Docker image. MONAI 1.6 needs Python 3.10 or later and PyTorch 2.8 or later.

To get help, use GitHub Discussions or the MONAI Slack. The YouTube channel has talks and demos. To contribute, read CONTRIBUTING.md; every commit needs a DCO sign-off.`,
  // Closing
  Closing: `Thank you. MONAI's code is open source, and model weights carry their own licences. Please use it, read the code, extend it, and contribute back.

Let's take questions.`,
};
// </notes>
