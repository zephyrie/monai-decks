/**
 * Module why-monai: Why MONAI
 *
 * 1.0 workshop deck, v1.0.0 pages 3-12. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import logoWhite from '@assets/brand/monai-logo-white.svg';
import stats from '@assets/stats.json';
import imgXray from '@assets/img/mod-xray-hand.jpg';
import imgEndo from '@assets/img/mod-endoscopy.jpg';
import imgPatho from '@assets/img/mod-pathology.jpg';
import imgCtBrain from '@assets/img/mod-ct-brain.jpg';
import imgMri from '@assets/img/mod-mri-sagittal.jpg';
import imgCtHeart from '@assets/img/mod-ct-heart-3d.jpg';
import imgUltrasound from '@assets/img/mod-ultrasound-3d.jpg';
import imgSpine from '@assets/img/mod-spine-guided.jpg';

const DividerWhy: Page = () => (
  <Divider
    num="01"
    title="Why MONAI"
    sub="Medical imaging AI has its own data, physics, and workflow. MONAI exists so teams stop rebuilding the same infrastructure."
    items={['Imaging in care', 'Domain requirements', 'Fragmented tooling', 'What MONAI is', 'By the numbers', 'Since 2022']}
  />
);

DividerWhy.transition = bloom;

const ModTile = ({ src, label, sub, d, position = 'center' }: { src: string; label: string; sub: string; d: number; position?: string }) => (
  <A k="pop" d={d} dur={650}>
    <div style={{ position: 'relative', width: 399, height: 300, borderRadius: 18, overflow: 'hidden', background: '#000' }}>
      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: position, opacity: 0.92 }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(3,30,45,0.9) 100%)' }} />
      <div style={{ position: 'absolute', left: 24, bottom: 20, color: C.white }}>
        <div style={{ fontSize: 30, fontWeight: 700 }}>{label}</div>
        <div style={{ fontSize: 21, color: C.tealSoft, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  </A>
);

const Instrument: Page = () => (
  <Frame chapter="01 · Why MONAI">
    <Header
      eyebrow="Imaging in care"
      title="Almost every step of care relies on medical imaging."
      sub="Each modality has its own data, physics, and clinical workflow."
    />
    <Box x={120} y={318} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 399px)', gap: 28 }}>
      <ModTile d={100} src={imgXray} label="X-ray" sub="Screening" />
      <ModTile d={160} src={imgCtBrain} label="CT" sub="Detect · diagnose" position="left center" />
      <ModTile d={220} src={imgMri} label="MRI" sub="Soft tissue · 3D/4D" />
      <ModTile d={280} src={imgUltrasound} label="Ultrasound" sub="Real-time · 3D/4D" />
      <ModTile d={340} src={imgPatho} label="Digital pathology" sub="Gigapixel slides" />
      <ModTile d={400} src={imgEndo} label="Endoscopy" sub="Video · surgery" />
      <ModTile d={460} src={imgCtHeart} label="3D reconstruction" sub="Planning" />
      <ModTile d={520} src={imgSpine} label="Image-guided therapy" sub="Navigate · treat" />
    </Box>
  </Frame>
);

const ReqCard = ({ kicker, title, items, d, accent }: { kicker: string; title: string; items: string[]; d: number; accent: string }) => (
  <A d={d}>
    <Card kicker={kicker} title={title} accent={accent} h={600}>
      <ul style={{ margin: '22px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((it) => (
          <li key={it} style={{ display: 'flex', gap: 14, fontSize: 25, lineHeight: 1.4, color: C.soft }}>
            <span style={{ marginTop: 13, width: 8, height: 8, borderRadius: 4, background: accent, flex: 'none' }} />
            {it}
          </li>
        ))}
      </ul>
    </Card>
  </A>
);

const Requirements: Page = () => (
  <Frame chapter="01 · Why MONAI">
    <Header
      eyebrow="Domain requirements"
      title="Medical imaging AI has domain-specific requirements."
      sub="General-purpose ML frameworks assume 2D RGB images. Clinical imaging data rarely fits that assumption."
    />
    <Box x={120} y={330} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28 }}>
      <ReqCard
        d={100}
        accent={C.teal}
        kicker="Data"
        title="Volumes with metadata"
        items={['3D and 4D volumes, hundreds of MB each', 'Anisotropic spacing, orientation, affines', 'DICOM, NIfTI, whole-slide images', 'Metadata kept through every step']}
      />
      <ReqCard
        d={180}
        accent={C.blue}
        kicker="Labels"
        title="Expert time is scarce"
        items={['Annotation needs clinical viewers', 'Radiologists do the labeling', 'Inter-reader variability', 'Active learning to label less']}
      />
      <ReqCard
        d={260}
        accent={C.indigo}
        kicker="Models"
        title="Built for 3D anatomy"
        items={['Patch-based training on volumes', 'Sliding-window inference', 'Extreme class imbalance', 'Dice, Hausdorff, surface distance']}
      />
      <ReqCard
        d={340}
        accent={C.deep}
        kicker="Integration"
        title="Fits clinical systems"
        items={['PACS, DICOM SEG / SR, FHIR', 'Data stays on-premises', 'Versioned, auditable models', 'Regulated environments']}
      />
    </Box>
  </Frame>
);

const PipeBox = ({ x, n, title, sub, d }: { x: number; n: string; title: string; sub: string; d: number }) => (
  <Box x={x} y={352} w={214} h={176}>
    <A k="pop" d={d} dur={600}>
      <div style={{ height: 176, boxSizing: 'border-box', padding: '20px 20px', borderRadius: 16, background: C.white, border: `2px solid ${C.rule}`, boxShadow: '0 16px 30px -22px rgba(14,23,38,0.4)' }}>
        <div style={{ fontFamily: MONO, fontSize: 20, color: C.tealText, fontWeight: 600 }}>{n}</div>
        <div style={{ marginTop: 8, fontSize: 28, fontWeight: 700, lineHeight: 1.15 }}>{title}</div>
        <div style={{ marginTop: 8, fontSize: 20, color: C.muted, lineHeight: 1.3 }}>{sub}</div>
      </div>
    </A>
  </Box>
);

const GlueChip = ({ x, label, d }: { x: number; label: string; d: number }) => (
  <Box x={x} y={566} w={214}>
    <A k="rise-s" d={d} dur={500}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <svg width="20" height="36" aria-hidden>
          <line x1="10" y1="0" x2="10" y2="36" stroke={C.coral} strokeWidth="2.5" strokeDasharray="5 5" />
        </svg>
        <span style={{ padding: '6px 14px', borderRadius: 999, background: '#FDE8E8', color: '#B42318', fontSize: 20, fontWeight: 700, whiteSpace: 'nowrap' }}>{label}</span>
      </div>
    </A>
  </Box>
);

const Fragmented: Page = () => {
  const xs = [120, 364, 608, 852, 1096, 1340, 1584];
  return (
    <Frame chapter="01 · Why MONAI">
      <Header
        eyebrow="The developer problem"
        title="Without shared code, every team writes its own pipeline."
        sub="Teams rebuild the same infrastructure before they get to their own research or product."
      />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        <line x1={227} y1={440} x2={1691} y2={440} stroke={C.rule} strokeWidth={3} strokeDasharray="10 10" className="mw-loop" style={{ animation: 'mw-march 1.4s linear infinite' }} />
      </svg>
      <PipeBox x={xs[0]} d={100} n="01" title="Load data" sub="DICOM · NIfTI · WSI" />
      <PipeBox x={xs[1]} d={160} n="02" title="Preprocess" sub="Spacing · orientation" />
      <PipeBox x={xs[2]} d={220} n="03" title="Label" sub="Viewer · annotation" />
      <PipeBox x={xs[3]} d={280} n="04" title="Train" sub="Patches · GPUs" />
      <PipeBox x={xs[4]} d={340} n="05" title="Evaluate" sub="Dice · surfaces" />
      <PipeBox x={xs[5]} d={400} n="06" title="Package" sub="Model · config" />
      <PipeBox x={xs[6]} d={460} n="07" title="Integrate" sub="PACS · runtime" />
      <GlueChip x={xs[0]} d={700} label="custom loader" />
      <GlueChip x={xs[1]} d={780} label="custom transforms" />
      <GlueChip x={xs[2]} d={860} label="custom UI glue" />
      <GlueChip x={xs[3]} d={940} label="custom loop" />
      <GlueChip x={xs[4]} d={1020} label="custom metrics" />
      <GlueChip x={xs[5]} d={1100} label="custom format" />
      <GlueChip x={xs[6]} d={1180} label="custom adapter" />
      <Box x={120} y={740} w={1680}>
        <A d={1300}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 40, padding: '34px 44px', borderRadius: 'var(--osd-radius)', background: C.navy, color: C.white }}>
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.2em', color: C.coral, whiteSpace: 'nowrap' }}>THE REPEATED COST</span>
            <span style={{ fontSize: 34, lineHeight: 1.35 }}>
              Each team writes its own loaders, transforms, annotation loops, <span style={{ color: C.tealSoft }}>and glue code between stages.</span>
            </span>
          </div>
        </A>
      </Box>
    </Frame>
  );
};

const NotAHammer: Page = () => (
  <Frame chapter="01 · Why MONAI">
    <Box x={120} y={150} w={760}>
      <A k="left">
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: C.tealText }}>Collaboration</div>
      </A>
      <A d={100}>
        <h2 style={{ margin: '20px 0 0', fontSize: 112, fontWeight: 700, lineHeight: 1.0, letterSpacing: '-0.03em' }}>
          AI is not
          <br />a hammer.
        </h2>
      </A>
      <A d={220}>
        <p style={{ marginTop: 44, fontSize: 32, lineHeight: 1.5, color: C.soft }}>
          Clinical AI needs the people who understand the anatomy and the people who understand the models, working in{' '}
          <strong style={{ color: C.blue }}>one shared, reproducible workflow</strong>.
        </p>
      </A>
      <A d={320}>
        <p style={{ marginTop: 24, fontSize: 28, lineHeight: 1.5, color: C.muted }}>
          MONAI provides that shared workflow.
        </p>
      </A>
    </Box>
    <svg width={900} height={720} viewBox="0 0 900 720" style={{ position: 'absolute', left: 940, top: 170 }} aria-hidden>
      <g className="mw-a" style={{ animationName: 'mw-left', animationDuration: '1100ms', animationDelay: '250ms' }}>
        <circle cx={320} cy={360} r={270} fill={C.teal} fillOpacity={0.14} stroke={C.teal} strokeWidth={3} />
        <text x={200} y={250} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.tealText}>Clinicians</text>
        <text x={200} y={316} textAnchor="middle" fontSize={24} fill={C.soft}>Expert annotation</text>
        <text x={200} y={356} textAnchor="middle" fontSize={24} fill={C.soft}>Clinical guidance</text>
        <text x={200} y={396} textAnchor="middle" fontSize={24} fill={C.soft}>Evaluation</text>
        <text x={200} y={436} textAnchor="middle" fontSize={24} fill={C.soft}>Feedback loops</text>
      </g>
      <g className="mw-a" style={{ animationName: 'mw-right', animationDuration: '1100ms', animationDelay: '250ms' }}>
        <circle cx={580} cy={360} r={270} fill={C.blue} fillOpacity={0.12} stroke={C.blue} strokeWidth={3} />
        <text x={700} y={250} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.blue}>Researchers</text>
        <text x={700} y={316} textAnchor="middle" fontSize={24} fill={C.soft}>Architectures</text>
        <text x={700} y={356} textAnchor="middle" fontSize={24} fill={C.soft}>Losses · metrics</text>
        <text x={700} y={396} textAnchor="middle" fontSize={24} fill={C.soft}>Training at scale</text>
        <text x={700} y={436} textAnchor="middle" fontSize={24} fill={C.soft}>Optimization</text>
      </g>
      <defs>
        <clipPath id="hammer-lens">
          <circle cx={580} cy={360} r={270} />
        </clipPath>
        <linearGradient id="hammer-lens-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.blue} />
          <stop offset="100%" stopColor={C.deep} />
        </linearGradient>
      </defs>
      <g className="mw-a" style={{ animationName: 'mw-fade', animationDuration: '700ms', animationDelay: '1100ms' }}>
        <circle cx={320} cy={360} r={270} fill="url(#hammer-lens-fill)" clipPath="url(#hammer-lens)" />
      </g>
    </svg>
    <Box x={1390 - 120} y={530 - 92} w={240} h={184} style={{ textAlign: 'center', color: C.white }}>
      <A k="pop" d={1250} dur={600}>
        <img src={logoWhite} alt="MONAI" style={{ width: 170, display: 'block', margin: '0 auto' }} />
        <div style={{ marginTop: 18, fontSize: 24, fontWeight: 700, lineHeight: 1.3 }}>
          Shared,
          <br />
          reproducible
          <br />
          workflow
        </div>
      </A>
    </Box>
  </Frame>
);

const WhatIs: Page = () => (
  <Frame chapter="01 · Why MONAI" tone="tint">
    <Header eyebrow="What is MONAI?" title="" />
    <Box x={120} y={150} w={1620}>
      <A d={80}>
        <p style={{ margin: 0, fontSize: 64, fontWeight: 700, lineHeight: 1.18, letterSpacing: '-0.015em', color: C.ink }}>
          Project MONAI is a <span style={{ color: C.blue }}>collaborative, open-source</span> initiative, built by{' '}
          <span style={{ color: C.blue }}>academic and industry groups</span>, for deep learning in{' '}
          <span style={{ color: C.tealText }}>healthcare imaging</span>.
        </p>
      </A>
    </Box>
    <Box x={120} y={560} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
      <A d={300}>
        <Card kicker="Mission" h={330} title="Validated, open tools" body="Increase AI adoption in healthcare imaging with tools the community reviews and merges in public." />
      </A>
      <A d={380}>
        <Card
          kicker="Origins"
          accent={C.blue}
          h={330}
          title="NVIDIA + King's College London"
          body="NVIDIA and KCL started it, building on NiftyNet, DLTK, and DeepNeuro."
        />
      </A>
      <A d={460}>
        <Card
          kicker="Today"
          accent={C.indigo}
          h={330}
          title="30+ institutions"
          body="People at NVIDIA, NIH, KCL, Mayo Clinic, MSKCC, Stanford, DKFZ, and others maintain it. Apache 2.0."
        />
      </A>
    </Box>
  </Frame>
);

const Numbers: Page = () => {
  const gh = stats.github.MONAI;
  const total = Number.parseFloat(stats.downloads.cumulative_label ?? '12') * 1e6;
  const others = stats.github;
  return (
    <Frame chapter="01 · Why MONAI">
      <Header eyebrow="By the numbers" title="A widely used, actively maintained project." sub={`Figures from GitHub, PyPI, and Semantic Scholar, retrieved ${fmtDate(stats.retrieved.github)}.`} />
      <Box x={120} y={330} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', rowGap: 64, columnGap: 40 }}>
        <A d={100}>
          <Stat value={total} label="pip installs, all time" sub={`pepy.tech · website: ${stats.site_claims?.['pip installs'] ?? '11.5M+'}`} />
        </A>
        <A d={180}>
          <StatExact value={stats.downloads.last_month} label="downloads in the last 30 days" sub="pypistats.org, excluding mirrors" d={100} />
        </A>
        <A d={260}>
          <StatExact value={gh.stars} label="GitHub stars" sub={`Project-MONAI/MONAI · ${fmtInt(gh.forks)} forks`} d={200} />
        </A>
        <A d={340}>
          <StatExact value={gh.contributors} label="MONAI Core contributors" sub={`+ ${others.tutorials.contributors} tutorials · ${others.MONAILabel.contributors} Label · ${others['model-zoo'].contributors} Model Zoo`} d={300} />
        </A>
        <A d={420}>
          <StatExact value={stats.models.model_zoo} label="Model Zoo bundles" sub="On Hugging Face since MONAI 1.5" d={400} />
        </A>
        <A d={500}>
          <StatExact
            value={stats.citations?.count ?? 1098}
            label="citations of the MONAI paper"
            sub={`Semantic Scholar · site: ${stats.site_claims?.['publications citing MONAI'] ?? '5K+'} publications`}
            d={500}
          />
        </A>
      </Box>
      <Source>Numbers refresh with `uv run tools/refresh_stats.py`. Citation count: arXiv 2211.02701, retrieved {fmtDate(stats.retrieved.citations ?? stats.generated)}.</Source>
    </Frame>
  );
};

const StatExact = ({ value, label, sub, d = 0 }: { value: number; label: string; sub?: string; d?: number }) => {
  const v = useCountUp(value, 1500, d);
  return (
    <div>
      <div style={{ fontFamily: 'var(--osd-font-display)', fontSize: 104, fontWeight: 700, lineHeight: 1, color: C.blue, letterSpacing: '-0.02em' }}>
        {value >= 1e5 ? fmtCompact(v) : fmtInt(v)}
      </div>
      <div style={{ marginTop: 14, fontSize: 30, fontWeight: 700, color: C.ink }}>{label}</div>
      {sub && <div style={{ marginTop: 6, fontSize: 22, color: C.muted, lineHeight: 1.35 }}>{sub}</div>}
    </div>
  );
};

const Growth: Page = () => {
  const rows = stats.downloads.monthly;
  const first = rows[0];
  const last = rows[rows.length - 1];
  const ratio = (last.downloads / first.downloads).toFixed(1);
  // Chart geometry (canvas px)
  const X0 = 210;
  const W = 1000;
  const Y0 = 880; // baseline
  const H = 500;
  const max = 1_000_000;
  const ticks = [0, 250_000, 500_000, 750_000, 1_000_000];
  const slot = W / rows.length;
  const bw = 64;
  return (
    <Frame chapter="01 · Why MONAI">
      <Header
        eyebrow="Momentum"
        title={`Monthly downloads grew ${ratio}× in ${rows.length - 1} months.`}
        sub={`pip downloads of monai per month, ${fmtMonth(first.month)} to ${fmtMonth(last.month)} ${last.month.slice(0, 4)} (pypistats.org, excluding mirrors).`}
      />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} role="img" aria-label="Monthly monai downloads">
        {ticks.map((t) => {
          const y = Y0 - (t / max) * H;
          return (
            <g key={t}>
              <line x1={X0} x2={X0 + W} y1={y} y2={y} stroke={t === 0 ? C.dim : '#E4EBF0'} strokeWidth={t === 0 ? 2 : 1} />
              <text x={X0 - 18} y={y + 8} textAnchor="end" fontSize={22} fill={C.muted} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {t === 0 ? '0' : t >= 1e6 ? `${t / 1e6}M` : `${t / 1000}K`}
              </text>
            </g>
          );
        })}
        {rows.map((r, i) => {
          const h = (r.downloads / max) * H;
          const x = X0 + slot * i + (slot - bw) / 2;
          const labelled = i === 0 || i === rows.length - 1;
          return (
            <g key={r.month}>
              <g className="mw-a" style={{ animationName: 'mw-grow-y', animationDuration: '900ms', animationDelay: `${200 + i * 120}ms`, transformOrigin: `${x}px ${Y0}px` }}>
                <path d={`M${x} ${Y0} V${Y0 - h + 8} Q${x} ${Y0 - h} ${x + 8} ${Y0 - h} H${x + bw - 8} Q${x + bw} ${Y0 - h} ${x + bw} ${Y0 - h + 8} V${Y0} Z`} fill={i === rows.length - 1 ? C.blue : '#5AA7C1'}>
                  <title>{`${fmtMonth(r.month)} ${r.month.slice(0, 4)}: ${fmtInt(r.downloads)} downloads`}</title>
                </path>
              </g>
              {labelled && (
                <text className="mw-a" x={x + bw / 2} y={Y0 - h - 18} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.ink} style={{ animationName: 'mw-fade', animationDuration: '500ms', animationDelay: `${900 + i * 120}ms` }}>
                  {fmtCompact(r.downloads)}
                </text>
              )}
              <text x={x + bw / 2} y={Y0 + 40} textAnchor="middle" fontSize={24} fill={C.muted}>
                {fmtMonth(r.month)}
                {i === rows.length - 1 ? '*' : ''}
              </text>
            </g>
          );
        })}
      </svg>
      <Box x={1330} y={380} w={470}>
        <A d={600} k="right">
          <Card kicker="Last 30 days" title={`${fmtInt(stats.downloads.last_month)} downloads`} body={`${fmtInt(stats.downloads.last_week)} in the last 7 days.`} />
        </A>
        <div style={{ height: 28 }} />
        <A d={760} k="right">
          <Card kicker="All time" accent={C.blue} title={`${stats.downloads.cumulative_label ?? '12M'}+ pip installs`} body="Cumulative, per pepy.tech. Mirrors and CI inflate raw counts, so read these as trends." />
        </A>
      </Box>
      <Source>* {fmtMonth(last.month)} is month-to-date as of {fmtDate(stats.retrieved.downloads)}. pypistats keeps about 180 days of history.</Source>
    </Frame>
  );
};

const Principle = ({ n, title, body, d }: { n: string; title: string; body: string; d: number }) => (
  <A d={d}>
    <div style={{ height: 250, boxSizing: 'border-box', padding: '30px 32px', borderRadius: 'var(--osd-radius)', background: C.white, border: `1.5px solid ${C.rule}` }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <span style={{ fontFamily: MONO, fontSize: 24, color: C.tealText, fontWeight: 600 }}>{n}</span>
        <span style={{ fontSize: 33, fontWeight: 700 }}>{title}</span>
      </div>
      <p style={{ margin: '14px 0 0', fontSize: 25, lineHeight: 1.45, color: C.muted }}>{body}</p>
    </div>
  </A>
);

const Principles: Page = () => (
  <Frame chapter="01 · Why MONAI" tone="tint">
    <Header eyebrow="Design principles" title="Built for medical imaging from the start." sub="Six principles behind every MONAI component." />
    <Box x={120} y={318} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
      <Principle d={100} n="01" title="PyTorch native" body="nn.Module, DataLoader, AMP, and DDP work as you expect. There is no new framework to learn." />
      <Principle d={170} n="02" title="Domain-specific" body="DICOM and NIfTI I/O, 3D spatial transforms, and metrics for segmenting anatomy." />
      <Principle d={240} n="03" title="Reproducible Bundles" body="One format holds the weights, configs, metadata, and inference logic." />
      <Principle d={310} n="04" title="Composable" body="Adopt one transform, one network, or the whole workflow. Each piece works on its own." />
      <Principle d={380} n="05" title="State of the art" body="UNETR, SwinUNETR, Auto3DSeg, and the networks behind NV-Segment and NV-Generate." />
      <Principle d={450} n="06" title="Apache 2.0" body="Usable in research, commercial products, and clinical pipelines, with public governance." />
    </Box>
  </Frame>
);

const Release = ({ x, v, date, lines, d, up }: { x: number; v: string; date: string; lines: string[]; d: number; up: boolean }) => (
  <>
    <Box x={x - 13} y={587} w={26} h={26}>
      <A k="pop" d={d} dur={500}>
        <div style={{ width: 26, height: 26, borderRadius: 13, background: C.white, border: `6px solid ${v.startsWith('1.6') ? C.teal : C.blue}`, boxSizing: 'border-box' }} />
      </A>
    </Box>
    <Box x={x - 12} y={up ? 318 : 640} w={400} h={250} style={{ display: 'flex', flexDirection: 'column', justifyContent: up ? 'flex-end' : 'flex-start' }}>
      <A k={up ? 'rise-s' : 'rise-s'} d={d + 80} dur={600}>
        <div style={{ borderLeft: `3px solid ${C.rule}`, paddingLeft: 18 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <span style={{ fontSize: 40, fontWeight: 700, color: C.ink }}>v{v}</span>
            <span style={{ fontSize: 21, color: C.muted, fontFamily: MONO }}>{date}</span>
          </div>
          {lines.map((l) => (
            <div key={l} style={{ fontSize: 23, lineHeight: 1.4, color: C.soft }}>
              {l}
            </div>
          ))}
        </div>
      </A>
    </Box>
  </>
);

const SinceV1: Page = () => {
  const rel = Object.fromEntries(stats.pypi.core.minor_releases.map((r) => [r.version, fmtMonthYear(r.date)]));
  const x0 = 150;
  const step = 214;
  return (
    <Frame chapter="01 · Why MONAI">
      <Header eyebrow="What changed since 2022" title="Four years of releases since MONAI 1.0." sub={`MONAI 1.0 was the first stable API. ${stats.pypi.core.version} shipped on ${fmtDate(stats.pypi.core.released)}.`} />
      <Box x={120} y={594} w={1680} h={12}>
        <A k="grow-x" d={100} dur={1400} style={{ transformOrigin: 'left center' }}>
          <div style={{ height: 12, borderRadius: 6, background: `linear-gradient(90deg, ${C.blue}, ${C.teal})` }} />
        </A>
      </Box>
      <Release up x={x0 + step * 0} d={200} v="1.0" date={rel['1.0.0'] ?? 'Sep 2022'} lines={['Model Zoo + Bundles', 'Auto3DSeg', 'Federated learning client']} />
      <Release up={false} x={x0 + step * 1} d={320} v="1.1" date={rel['1.1.0'] ?? 'Dec 2022'} lines={['Pathology (HoVerNet)', 'Bundle experiment management', 'Auto3DSeg multi-modal']} />
      <Release up x={x0 + step * 2} d={440} v="1.2" date={rel['1.2.0'] ?? 'Jun 2023'} lines={['nnU-Net integration', 'Lazy resampling', 'TensorRT networks']} />
      <Release up={false} x={x0 + step * 3} d={560} v="1.3" date={rel['1.3.0'] ?? 'Oct 2023'} lines={['Pythonic Bundle APIs', 'Bundle usability', 'MONAI Generative merge']} />
      <Release up x={x0 + step * 4} d={680} v="1.4" date={rel['1.4.0'] ?? 'Oct 2024'} lines={['VISTA-3D (now NV-Segment)', 'MAISI (now NV-Generate)', 'VISTA-2D · trt_compile']} />
      <Release up={false} x={x0 + step * 5} d={800} v="1.5" date={rel['1.5.0'] ?? 'Jun 2025'} lines={['Bundles on Hugging Face', 'NumPy 2 · PyTorch 2.6+', 'rflow sampling, ~33× faster']} />
      <Release up x={x0 + step * 6} d={920} v="1.6" date={rel['1.6.0'] ?? 'Jun 2026'} lines={['AUC-Margin + MCC losses', 'WSI reads by µm/pixel', 'Security hardening']} />
    </Frame>
  );
};

// Variant of DividerWhy for decks without the walkthroughs: its topic list matches what they include.
const DividerWhyTour: Page = () => (
  <Divider
    num="01"
    title="Why MONAI"
    sub="Medical imaging AI has its own data, physics, and workflow. MONAI exists so teams stop rebuilding the same infrastructure."
    items={['Imaging in care', 'Domain requirements', 'Fragmented tooling', 'What MONAI is', 'By the numbers']}
  />
);

DividerWhyTour.transition = bloom;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Why MONAI
  DividerWhy: `First, why the project exists. Medical images are different from everyday photos, and teams kept rebuilding the same infrastructure to handle them.`,
  // Instrument
  Instrument: `Imaging is part of almost every stage of care: screening, diagnosis, treatment planning, and image-guided procedures.

The formats differ a lot. A chest X-ray is a 2D projection. CT and MRI are 3D volumes, sometimes 4D, with physical voxel spacing. Pathology slides are gigapixel images. Endoscopy is video.

Each one has its own physics, file formats, and clinical workflow, and a framework has to handle all of them.`,
  // Requirements
  Requirements: `Four areas where general-purpose ML assumptions stop working.

The data are volumes. Spacing and orientation matter, and every processing step has to keep the affine.
The people who can label are clinicians, and their time is limited.
For models, you train on patches, infer on whole volumes, and the target is often tiny compared with the background.
For integration, results have to go back into PACS and clinical systems, usually on-premises.

Each of these has known solutions. Before MONAI, most teams wrote their own.`,
  // Fragmented
  Fragmented: `A typical pipeline has seven stages: load, preprocess, label, train, evaluate, package, and integrate.

The red labels show where teams usually write their own code: loaders, transforms, viewer integration, training loops, metrics, model formats, and hospital adapters.

None of that code is the research question or the product. MONAI exists so teams can share it.`,
  // Not a hammer
  NotAHammer: `The other half of the problem is people.

Clinicians bring expert annotation, clinical guidance, and evaluation. Researchers bring architectures, losses, training, and optimization.

They need a shared, reproducible workflow to work in, and MONAI provides that workflow.`,
  // What is MONAI
  WhatIs: `MONAI is a collaborative, open-source project, built by academic and industry groups, for deep learning in healthcare imaging.

NVIDIA and King's College London started it, building on earlier open frameworks such as NiftyNet, DLTK, and DeepNeuro.

Today people at NVIDIA, NIH, KCL, Mayo Clinic, MSKCC, Stanford, DKFZ, and other institutions maintain it, more than 30 in all. It's released under the Apache 2.0 licence.`,
  // Numbers
  Numbers: `A script in the repo pulls these figures from GitHub, PyPI, and Semantic Scholar, so they're current as of the date on the slide.

Go through them: total pip installs, the last 30 days, GitHub stars, Core contributors, Model Zoo bundles, and citations of the MONAI paper.

Two caveats. Download counts include CI systems, so treat them as a trend rather than a user count. Semantic Scholar only counts citations of the paper; the website's 5K+ figure counts publications that use MONAI.`,
  // Growth
  Growth: `Monthly downloads roughly doubled between April and September 2026. The multiplier in the title updates with the data.

September is month-to-date, and pypistats only keeps about six months of history, which is why the chart starts in April.

If it comes up, most recent downloads come from Python 3.13 environments, which fits with MONAI 1.6 dropping Python 3.9.`,
  // Principles
  Principles: `These six principles show up in every component.

It's built on PyTorch, so there's no new framework to learn. It handles medical data formats, 3D transforms, and clinical metrics. Bundles keep a model together with its training and inference configs. You can adopt one piece or all of them. It includes reference implementations of the architectures people publish with. And it's Apache 2.0 with public governance.`,
  // Since 1.0
  SinceV1: `Four years of releases, left to right:
- **1.0** (Sep 2022): Model Zoo, Bundles, Auto3DSeg, and the federated learning client.
- **1.1**: pathology workflows (HoVerNet) and Bundle experiment management.
- **1.2**: nnU-Net integration, lazy resampling, and TensorRT.
- **1.3**: Pythonic Bundle APIs, and MONAI Generative starts moving into Core.
- **1.4** (Oct 2024): VISTA-3D and MAISI, today's NV-Segment and NV-Generate, plus VISTA-2D.
- **1.5** (Jun 2025): Bundles move to Hugging Face, NumPy 2 support, and rflow sampling.
- **1.6** (Jun 2026): new losses, whole-slide reading by microns per pixel, and security hardening.

1.6.1 arrived at the end of September with NaViT, a Hyena-based UNETR, and GPU DICOM decoding.`,
  // Divider: Why MONAI (without the release history)
  DividerWhyTour: `First, why the project exists. Medical images are different from everyday photos, and teams kept rebuilding the same infrastructure to handle them.`,
};
// </notes>
