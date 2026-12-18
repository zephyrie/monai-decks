/**
 * Module label-overview: MONAI Label tour
 *
 * 1.0 workshop deck, v1.0.0 pages 35-40. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import imgOhif from '@assets/img/label-ohif.jpg';
import imgSlicerMulti from '@assets/img/label-slicer-multi.jpg';
import imgDsa from '@assets/img/label-dsa.jpg';
import imgQupath from '@assets/img/label-qupath.jpg';
import imgCvat from '@assets/img/label-cvat.jpg';
import imgLabelRadiology from '@assets/site/label-radiology.png';
import imgLabelPathology from '@assets/site/label-pathology.png';
import imgLabelEndoscopy from '@assets/site/label-endoscopy.png';

const DividerLabel: Page = () => (
  <Divider
    num="04"
    title="MONAI Label"
    sub="AI-assisted annotation inside the viewers clinicians already use, with models that retrain on corrections."
    items={['Server architecture', 'Use cases', 'Viewers', 'Active learning', 'Why Label', 'Walkthrough']}
  />
);

DividerLabel.transition = bloom;

const ViewerChip = ({ name, d }: { name: string; d: number }) => (
  <A k="pop" d={d} dur={500}>
    <div style={{ padding: '16px 24px', borderRadius: 14, background: C.white, border: `2px solid ${C.rule}`, fontSize: 27, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 12px 24px -20px rgba(14,23,38,0.5)' }}>{name}</div>
  </A>
);

const LabelOverview: Page = () => (
  <Frame chapter="04 · MONAI Label">
    <Header eyebrow="MONAI Label" title="MONAI Label is a server that viewers connect to." sub="Clinicians annotate where they already work. MONAI Label serves models, retrains on corrections, and picks the next case." />
    <Box x={120} y={316} w={1680} style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
      <ViewerChip d={100} name="3D Slicer" />
      <ViewerChip d={150} name="OHIF v3" />
      <ViewerChip d={200} name="MITK" />
      <ViewerChip d={250} name="QuPath" />
      <ViewerChip d={300} name="Digital Slide Archive" />
      <ViewerChip d={350} name="CVAT" />
      <ViewerChip d={400} name="CellProfiler" />
    </Box>
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
      {[560, 960, 1360].map((x) => (
        <line key={x} x1={x} y1={400} x2={x} y2={478} stroke={C.blue} strokeWidth={3} strokeDasharray="8 8" className="mw-loop" style={{ animation: 'mw-march 1.2s linear infinite' }} />
      ))}
      {[760, 1160].map((x) => (
        <line key={x} x1={x} y1={722} x2={x} y2={790} stroke={C.teal} strokeWidth={3} strokeDasharray="8 8" className="mw-loop" style={{ animation: 'mw-march 1.2s linear infinite' }} />
      ))}
    </svg>
    <Traveller path="M 560 400 L 560 478" dur={1800} delay={600} size={12} />
    <Traveller path="M 1360 478 L 1360 400" dur={1800} delay={1300} size={12} color={C.blue} />
    <Box x={300} y={478} w={1320} h={244}>
      <A k="rise" d={500}>
        <div style={{ height: 244, boxSizing: 'border-box', padding: '28px 40px', borderRadius: 24, background: C.deep, color: C.white }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}>
            <span style={{ fontSize: 40, fontWeight: 700 }}>MONAI Label Server</span>
            <span style={{ fontFamily: MONO, fontSize: 22, color: C.tealSoft }}>REST · infer · train · active learning · scoring · datastore</span>
          </div>
          <div style={{ marginTop: 26, fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.teal }}>SAMPLE APPS</div>
          <div style={{ marginTop: 12, display: 'flex', gap: 12 }}>
            <Tag tone="ghost">radiology</Tag>
            <Tag tone="ghost">pathology</Tag>
            <Tag tone="ghost">endoscopy</Tag>
            <Tag tone="ghost">monaibundle</Tag>
            <Tag tone="ghost">vista2d</Tag>
            <Tag tone="ghost">SAM2 · sam_2d / sam_3d</Tag>
          </div>
        </div>
      </A>
    </Box>
    <Box x={120} y={790} w={1680} style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
      <A k="rise-s" d={800}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 26, color: C.soft }}>
          <span style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText, marginRight: 8 }}>DATASTORE</span>
          <Chip>Local files</Chip>
          <Chip>DICOMweb (Orthanc, PACS)</Chip>
          <Chip>DSA assetstore</Chip>
        </div>
      </A>
    </Box>
  </Frame>
);

const UseCase = ({ src, title, body, d, fit = 'cover' }: { src: string; title: string; body: string; d: number; fit?: 'cover' | 'contain' }) => (
  <A d={d}>
    <div style={{ borderRadius: 'var(--osd-radius)', overflow: 'hidden', background: C.white, border: `1.5px solid ${C.rule}`, height: 640 }}>
      <div style={{ height: 380, background: '#000' }}>
        <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: fit }} />
      </div>
      <div style={{ padding: '26px 30px' }}>
        <div style={{ fontSize: 34, fontWeight: 700 }}>{title}</div>
        <div style={{ marginTop: 10, fontSize: 25, lineHeight: 1.45, color: C.muted }}>{body}</div>
      </div>
    </div>
  </A>
);

const LabelUseCases: Page = () => (
  <Frame chapter="04 · MONAI Label" tone="tint">
    <Header eyebrow="Use cases" title="One server covers three imaging domains." />
    <Box x={120} y={262} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
      <UseCase d={100} src={imgLabelRadiology} title="Radiology" body="CT and MRI with DeepEdit and DeepGrow clicks, auto-segmentation, and SAM2 in 2D and 3D." />
      <UseCase d={200} src={imgLabelPathology} title="Pathology" body="Whole-slide images with NuClick and HoVerNet nuclei segmentation and classification." />
      <UseCase d={300} src={imgLabelEndoscopy} title="Endoscopy + video" body="Surgical tool tracking and in-body and out-of-body detection on video frames." />
    </Box>
  </Frame>
);

const ViewerShot = ({ src, name, w, h, d }: { src: string; name: string; w: number; h: number; d: number }) => (
  <A k="pop" d={d} dur={600}>
    <div style={{ position: 'relative', width: w, height: h, borderRadius: 16, overflow: 'hidden', background: '#000', boxShadow: '0 20px 40px -24px rgba(14,23,38,0.5)' }}>
      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top left' }} />
      <div style={{ position: 'absolute', left: 16, bottom: 16, padding: '6px 14px', borderRadius: 10, background: 'rgba(3,30,45,0.85)', color: C.white, fontSize: 23, fontWeight: 700 }}>{name}</div>
    </div>
  </A>
);

const ViewerGallery: Page = () => (
  <Frame chapter="04 · MONAI Label">
    <Header eyebrow="Viewer integrations" title="These viewers have MONAI Label plugins." />
    <Box x={120} y={262} w={1680} style={{ display: 'grid', gridTemplateColumns: '900px 1fr 1fr', gridTemplateRows: '330px 330px', gap: 24 }}>
      <div style={{ gridRow: 'span 2' }}>
        <ViewerShot d={100} src={imgSlicerMulti} name="3D Slicer · radiology" w={900} h={684} />
      </div>
      <ViewerShot d={220} src={imgOhif} name="OHIF · web" w={366} h={330} />
      <ViewerShot d={300} src={imgQupath} name="QuPath" w={366} h={330} />
      <ViewerShot d={380} src={imgDsa} name="Digital Slide Archive" w={366} h={330} />
      <ViewerShot d={460} src={imgCvat} name="CVAT · video" w={366} h={330} />
    </Box>
  </Frame>
);

const AL_T = 8000; // one lap of the active-learning cycle (ms)

const LoopLabel = ({ x, y, align, n, title, d }: { x: number; y: number; align: 'left' | 'right' | 'center'; n: string; title: string; d: number }) => (
  <div style={{ position: 'absolute', top: y, ...(align === 'right' ? { right: 1920 - x } : { left: align === 'center' ? x - 210 : x }), width: align === 'center' ? 420 : 210, textAlign: align }}>
    <A k="fade" d={d} dur={500}>
      <div style={{ fontFamily: MONO, fontSize: 20, fontWeight: 600, color: C.tealText }}>{n}</div>
      <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.25 }}>{title}</div>
    </A>
  </div>
);

const ActiveLearning: Page = () => {
  const cx = 620;
  const cy = 650;
  const R = 230;
  const ang = [-90, -18, 54, 126, 198];
  const pt = (a: number, r = R) => ({ x: cx + r * Math.cos((a * Math.PI) / 180), y: cy + r * Math.sin((a * Math.PI) / 180) });
  const arc = (a0: number, a1: number) => {
    const p0 = pt(a0);
    const p1 = pt(a1);
    return `M ${p0.x} ${p0.y} A ${R} ${R} 0 0 1 ${p1.x} ${p1.y}`;
  };
  const lap = `M ${cx} ${cy - R} A ${R} ${R} 0 1 1 ${cx} ${cy + R} A ${R} ${R} 0 1 1 ${cx} ${cy - R}`;
  return (
    <Frame chapter="04 · MONAI Label">
      <Header eyebrow="Active learning" title="Send experts the least certain cases first." sub="MONAI Label ranks unlabeled cases by model uncertainty and retrains on the corrections." />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        <defs>
          <marker id="al-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={C.blue} />
          </marker>
        </defs>
        {ang.map((a, i) => (
          <path key={a} d={arc(a + 13, ang[(i + 1) % 5] + (i === 4 ? 360 : 0) - 13)} fill="none" stroke={C.blue} strokeOpacity={0.55} strokeWidth={4} markerEnd="url(#al-arrow)" />
        ))}
        {ang.map((a, i) => {
          const p = pt(a);
          return (
            <g key={a}>
              <circle
                className="mw-loop mw-hide-still"
                cx={p.x}
                cy={p.y}
                r={40}
                fill="none"
                stroke={C.teal}
                strokeWidth={4}
                style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: `mw-ring ${AL_T}ms ease-out ${(i * AL_T) / 5}ms infinite` }}
              />
              <circle cx={p.x} cy={p.y} r={40} fill={C.white} stroke={C.blue} strokeWidth={4} />
              <text x={p.x} y={p.y + 9} textAnchor="middle" fontSize={26} fontWeight={600} fill={C.blue} fontFamily={MONO}>
                {String(i + 1).padStart(2, '0')}
              </text>
            </g>
          );
        })}
        <g className="mw-hide-still">
          <circle r={10} fill={C.teal}>
            <animateMotion dur={`${AL_T}ms`} repeatCount="indefinite" path={lap} />
          </circle>
        </g>
      </svg>
      <Box x={cx - 150} y={cy - 72} w={300} h={150} style={{ textAlign: 'center' }}>
        <A k="fade" d={300}>
          <div style={{ fontSize: 27, fontWeight: 700, lineHeight: 1.3 }}>Human expertise</div>
          <div style={{ fontSize: 27, fontWeight: 700, color: C.teal }}>+</div>
          <div style={{ fontSize: 27, fontWeight: 700, lineHeight: 1.3 }}>model uncertainty</div>
        </A>
      </Box>
      <LoopLabel d={200} n="01" title="Select an uncertain case" align="center" x={pt(-90).x} y={pt(-90).y - 112} />
      <LoopLabel d={300} n="02" title="Expert annotates" align="left" x={pt(-18).x + 60} y={pt(-18).y - 34} />
      <LoopLabel d={400} n="03" title="Add to the training pool" align="left" x={pt(54).x + 58} y={pt(54).y - 20} />
      <LoopLabel d={500} n="04" title="Retrain in the background" align="right" x={pt(126).x - 58} y={pt(126).y - 20} />
      <LoopLabel d={600} n="05" title="Score unlabeled data" align="right" x={pt(198).x - 60} y={pt(198).y - 34} />
      <Box x={1150} y={330} w={650}>
        <A k="right" d={500}>
          <Card kicker="Strategies in 0.8.5" h={290}>
            <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <MonoChip>random</MonoChip>
              <MonoChip>first</MonoChip>
              <MonoChip>last</MonoChip>
              <MonoChip>&lt;model&gt;_epistemic</MonoChip>
            </div>
            <div style={{ marginTop: 18, fontSize: 24, lineHeight: 1.45, color: C.muted }}>Dice, sum, and epistemic scoring methods rank the datastore. A custom strategy is a few lines of Python.</div>
          </Card>
        </A>
        <div style={{ height: 28 }} />
        <A k="right" d={650}>
          <Card kicker="New base models" accent={C.blue} h={230}>
            <div style={{ marginTop: 10, fontSize: 25, lineHeight: 1.45, color: C.soft }}>
              <strong style={{ color: C.ink }}>SAM2</strong> as <code style={{ fontFamily: MONO }}>sam_2d</code> and <code style={{ fontFamily: MONO }}>sam_3d</code> in 0.8.5, and <strong style={{ color: C.ink }}>VISTA-2D</strong> cell segmentation in 0.8.4.
            </div>
          </Card>
        </A>
      </Box>
    </Frame>
  );
};

const WhyItem = ({ title, body, onDark = false }: { title: string; body: string; onDark?: boolean }) => (
  <div style={{ marginTop: 30 }}>
    <div style={{ fontSize: 31, fontWeight: 700, color: onDark ? C.white : C.ink }}>{title}</div>
    <div style={{ marginTop: 6, fontSize: 25, lineHeight: 1.45, color: onDark ? 'rgba(255,255,255,0.78)' : C.muted }}>{body}</div>
  </div>
);

const WhyLabel: Page = () => (
  <Frame chapter="04 · MONAI Label">
    <Header eyebrow="Why MONAI Label" title="MONAI Label has two audiences." />
    <Box x={120} y={262} w={815}>
      <A k="left" d={100}>
        <div style={{ height: 660, boxSizing: 'border-box', padding: '40px 44px', borderRadius: 'var(--osd-radius)', background: C.light }}>
          <Tag>For clinicians</Tag>
          <WhyItem title="No new viewer to learn" body="Plugins for 3D Slicer, OHIF, MITK, QuPath, DSA, and CVAT." />
          <WhyItem title="Many ways to annotate" body="Auto-segmentation, DeepEdit clicks, scribbles, and SAM2 prompts." />
          <WhyItem title="Models retrain on your labels" body="Every submitted correction can retrain the model in the background." />
        </div>
      </A>
    </Box>
    <Box x={985} y={262} w={815}>
      <A k="right" d={200}>
        <div style={{ height: 660, boxSizing: 'border-box', padding: '40px 44px', borderRadius: 'var(--osd-radius)', background: C.navy }}>
          <Tag tone="ghost">For researchers and data scientists</Tag>
          <WhyItem onDark title="Sample apps to start from" body="Radiology, pathology, endoscopy, and VISTA-2D templates." />
          <WhyItem onDark title="Use any Bundle for labeling" body="The monaibundle app serves Model Zoo bundles for annotation." />
          <WhyItem onDark title="Open REST API" body="Integrate your own viewer, workflow, or strategy." />
        </div>
      </A>
    </Box>
  </Frame>
);

// Variant of DividerLabel for decks without the walkthroughs: its topic list matches what they include.
const DividerLabelTour: Page = () => (
  <Divider
    num="04"
    title="MONAI Label"
    sub="AI-assisted annotation inside the viewers clinicians already use, with models that retrain on corrections."
    items={['Server architecture', 'Use cases', 'Viewers', 'Active learning', 'Why Label']}
  />
);

DividerLabelTour.transition = bloom;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Label
  DividerLabel: `Chapter four is MONAI Label, and it takes about 30 minutes.`,
  // Label overview
  LabelOverview: `MONAI Label is a server that viewers connect to.

Clinicians keep working in 3D Slicer, OHIF, MITK, QuPath, Digital Slide Archive, CVAT, or CellProfiler. Each of these viewers connects to the server over REST. The server handles inference, training, active learning, and scoring against a datastore, which can be local files, DICOMweb, or DSA.

Sample apps cover radiology, pathology, endoscopy, bundles, and VISTA-2D. MONAI Label also includes SAM2 as a zero-shot base model.`,
  // Use cases
  LabelUseCases: `One server covers three imaging domains.

In radiology, it handles CT and MRI with DeepEdit and DeepGrow clicks, auto-segmentation, and SAM2.
In pathology, it handles whole-slide images with NuClick and HoVerNet.
In endoscopy, it does surgical tool tracking and in-body detection on video frames.`,
  // Viewers
  ViewerGallery: `Here it is in use. 3D Slicer covers radiology, OHIF runs in the browser, QuPath and Digital Slide Archive cover pathology, and CVAT handles video.

The viewer plugins are small. The models run on the server, so every viewer uses the same ones.`,
  // Active learning
  ActiveLearning: `Follow the dot around the cycle. The server selects an uncertain case, an expert annotates it, the server adds the label to the training pool, the model retrains in the background, and the server scores the unlabeled data again. Then the cycle repeats.

The built-in strategies in 0.8.5 are random, first, and last, plus epistemic uncertainty for each model when it's enabled. Writing your own strategy takes a few lines of Python.`,
  // Why Label
  WhyLabel: `MONAI Label has two audiences. Clinicians don't need to learn a new viewer. They get several ways to annotate, and the models retrain on their corrections.

Researchers get sample apps to fork and an open REST API. Through the monaibundle app, any Model Zoo Bundle can be a labeling model.`,
  // Divider: MONAI Label (tour only)
  DividerLabelTour: `Chapter four is MONAI Label, which adds AI-assisted annotation to the viewers clinicians already use.`,
};
// </notes>
