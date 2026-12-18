/**
 * Module foundation-models: NVIDIA Open Models: Segment, Generate, Reason, licences
 *
 * 1.0 workshop deck, v1.0.0 pages 47-53. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import imgSeg3d from '@assets/gen/nv-segment-ct-3d.png';
import imgSegAxial from '@assets/gen/nv-segment-ct-axial.png';
import imgGenPair from '@assets/gen/nv-generate-ct-pair.png';

const DividerFoundation: Page = () => (
  <Divider
    num="05"
    title="Foundation models"
    sub="The NVIDIA Open Models NV-Segment, NV-Generate, and NV-Reason build on MONAI research. Agent skills let agents call them."
    items={['Lineage', 'NV-Segment', 'NV-Generate', 'NV-Reason', 'Agent skills', 'Licences']}
  />
);

DividerFoundation.transition = bloom;

// Timeline scale: Oct 2024 → Sep 2026.
const T0 = 2024 * 12 + 9; // Oct 2024 (0-based month)

const tx = (y: number, m: number) => 430 + ((y * 12 + (m - 1) - T0) / 23) * 1300;

const LineageChip = ({ x, y, label, sub, kind, d, anchor = 'left' }: { x: number; y: number; label: string; sub: string; kind: 'monai' | 'nv'; d: number; anchor?: 'left' | 'right' }) => (
  <div style={{ position: 'absolute', top: y - 40, ...(anchor === 'left' ? { left: x - 10 } : { right: 1920 - x + 6 }) }}>
    <A k="pop" d={d} dur={500}>
      <div
        style={{
          padding: '10px 18px',
          borderRadius: 14,
          background: kind === 'monai' ? '#D9F3F1' : '#DDE7F7',
          border: `2px solid ${kind === 'monai' ? C.teal : C.indigo}`,
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 700, color: C.ink }}>{label}</div>
        <div style={{ fontSize: 19, color: C.muted, fontFamily: MONO }}>{sub}</div>
      </div>
    </A>
  </div>
);

const Lane = ({ y, label, d }: { y: number; label: string; d: number }) => (
  <>
    <Box x={120} y={y - 20} w={260}>
      <A k="left" d={d}>
        <div style={{ fontSize: 30, fontWeight: 700 }}>{label}</div>
      </A>
    </Box>
    <Box x={420} y={y - 2} w={1380} h={4}>
      <A k="grow-x" d={d} dur={1200} style={{ transformOrigin: 'left center' }}>
        <div style={{ height: 4, borderRadius: 2, background: C.rule }} />
      </A>
    </Box>
  </>
);

const Lineage: Page = () => {
  const ys = [380, 530, 680, 830];
  const years = [
    { x: tx(2025, 1), l: '2025' },
    { x: tx(2026, 1), l: '2026' },
  ];
  return (
    <Frame chapter="05 · Foundation models">
      <Header eyebrow="Lineage" title="How MONAI research led to NVIDIA Open Models." />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        {years.map((yr) => (
          <g key={yr.l}>
            <line x1={yr.x} x2={yr.x} y1={292} y2={900} stroke={C.rule} strokeWidth={2} strokeDasharray="4 8" />
            <text x={yr.x + 10} y={300} fontSize={22} fill={C.muted} fontFamily={MONO}>
              {yr.l}
            </text>
          </g>
        ))}
        <line x1={tx(2026, 9)} x2={tx(2026, 9)} y1={292} y2={900} stroke={C.coral} strokeWidth={2} />
        <text x={tx(2026, 9) - 10} y={300} fontSize={22} fill={C.coral} textAnchor="end" fontFamily={MONO}>
          today
        </text>
      </svg>
      <Lane y={ys[0]} label="Segment" d={100} />
      <Lane y={ys[1]} label="Generate" d={200} />
      <Lane y={ys[2]} label="Reason" d={300} />
      <Lane y={ys[3]} label="Agents" d={400} />
      <LineageChip d={500} kind="monai" x={tx(2024, 10)} y={ys[0]} label="VISTA-3D" sub="MONAI 1.4 · Oct 2024" />
      <LineageChip d={900} kind="nv" x={tx(2025, 10)} y={ys[0]} label="NV-Segment" sub="CT · CTMR · Oct 2025" />
      <LineageChip d={600} kind="monai" x={tx(2024, 10)} y={ys[1]} label="MAISI" sub="MONAI 1.4 · Oct 2024" />
      <LineageChip d={750} kind="monai" x={tx(2025, 3)} y={ys[1]} label="MAISI v2 rflow" sub="Mar 2025 · 33× faster" />
      <LineageChip d={1000} kind="nv" x={tx(2025, 10)} y={ys[1]} label="NV-Generate" sub="CT · MR · Oct 2025" />
      <LineageChip d={1200} kind="nv" x={tx(2026, 3)} y={ys[1]} label="NV-Generate-MR-Brain" sub="GTC · Mar 2026" />
      <LineageChip d={700} kind="monai" x={tx(2024, 10)} y={ys[2]} label="VILA-M3" sub="Oct 2024" />
      <LineageChip d={1100} kind="nv" x={tx(2025, 10)} y={ys[2]} label="NV-Reason-CXR-3B" sub="Oct 2025" />
      <LineageChip d={1300} kind="nv" x={tx(2026, 9)} y={ys[2]} anchor="right" label="NV-Reason-CT" sub="Sep 2026" />
      <LineageChip d={800} kind="monai" x={tx(2024, 10)} y={ys[3]} label="VLM Radiology Agent" sub="Project-MONAI · 2024" />
      <LineageChip d={1400} kind="nv" x={tx(2026, 9)} y={ys[3]} anchor="right" label="Medical AI Skills" sub="12 skills · May–Jul 2026" />
      <Box x={120} y={930} w={1680}>
        <A k="fade" d={1500}>
          <div style={{ display: 'flex', gap: 36, fontSize: 23, color: C.muted, alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: '#D9F3F1', border: `2px solid ${C.teal}` }} /> Project-MONAI · Apache-2.0 code
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: '#DDE7F7', border: `2px solid ${C.indigo}` }} /> NVIDIA Open Models built on MONAI · NVIDIA-Medtech · model licences vary
            </span>
          </div>
        </A>
      </Box>
    </Frame>
  );
};

const Fact = ({ k, v }: { k: string; v: ReactNode }) => (
  <div style={{ display: 'flex', gap: 20, padding: '14px 0', borderBottom: `1.5px solid ${C.rule}` }}>
    <span style={{ width: 170, flex: 'none', fontSize: 21, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.tealText, paddingTop: 4 }}>{k}</span>
    <span style={{ fontSize: 25, lineHeight: 1.42, color: C.soft }}>{v}</span>
  </div>
);

const Segment: Page = () => (
  <Frame chapter="05 · Foundation models">
    <Header eyebrow="NV-Segment" title="Segment automatically, by class, or by click." sub="A promptable 3D segmentation model for CT, now extended to MR." />
    <Box x={120} y={300} w={470} h={640}>
      <A k="left" d={100}>
        <div style={{ width: 470, height: 640, borderRadius: 18, overflow: 'hidden', background: '#000', boxShadow: '0 18px 40px -18px rgba(14,23,38,0.45)' }}>
          <img src={imgSeg3d} alt="3D render of organs segmented by NV-Segment-CT" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 45%' }} />
        </div>
      </A>
    </Box>
    <Box x={610} y={300} w={510}>
      <A k="left" d={220}>
        <div style={{ width: 510, height: 424, borderRadius: 18, overflow: 'hidden', background: C.navy }}>
          <img src={imgSegAxial} alt="Axial CT slice with NV-Segment-CT labels" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
      </A>
      <A k="fade" d={400}>
        <div style={{ marginTop: 16, fontSize: 21, lineHeight: 1.45, color: C.muted }}>{SEG_CAPTION}</div>
      </A>
      <A k="fade" d={500}>
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: 'var(--osd-font-display)', fontSize: 40, fontWeight: 700, color: C.blue }}>0.96</span>
          <span style={{ fontSize: 21, lineHeight: 1.4, color: C.soft }}>mean spleen Dice vs. expert masks on all 41 MSD cases, from its training data</span>
        </div>
      </A>
    </Box>
    <Box x={1170} y={292} w={630}>
      <A k="right" d={200}>
        <Fact k="Automatic" v="117 classes in one pass. Prompt by class for lesions." />
      </A>
      <A k="right" d={280}>
        <Fact k="Interactive" v="Point clicks refine or add structures, including unseen ones." />
      </A>
      <A k="right" d={360}>
        <Fact k="CT + MR" v="NV-Segment-CTMR has 345+ classes from ~31K volumes but no point prompts." />
      </A>
      <A k="right" d={440}>
        <Fact k="Use it in" v="MONAI vista3d bundle · 3D Slicer · OHIF · VolView" />
      </A>
      <A k="right" d={540}>
        <div style={{ marginTop: 24 }}>
          <CodeBlock w={630} size={20} lang="sh" title="try it" code={`
$ hf download nvidia/NV-Segment-CT \\
    --local-dir nv-segment-ct
`} />
        </div>
      </A>
    </Box>
  </Frame>
);

const GenStep = ({ n, title, sub, d }: { n: string; title: string; sub: string; d: number }) => (
  <A k="pop" d={d} dur={500} style={{ flex: 1, display: 'flex' }}>
    <div style={{ flex: 1, minHeight: 168, boxSizing: 'border-box', padding: '20px 24px 22px', borderRadius: 16, background: C.white, border: `2px solid ${C.rule}` }}>
      <div style={{ fontFamily: MONO, fontSize: 20, color: C.tealText }}>{n}</div>
      <div style={{ marginTop: 6, fontSize: 28, fontWeight: 700 }}>{title}</div>
      <div style={{ marginTop: 6, fontSize: 22, color: C.muted, lineHeight: 1.35 }}>{sub}</div>
    </div>
  </A>
);

const Generate: Page = () => (
  <Frame chapter="05 · Foundation models" tone="tint">
    <Header eyebrow="NV-Generate" title="Synthetic 3D CT with matching labels, and synthetic MR." sub="For CT, latent diffusion generates each volume from an anatomy mask, so the image comes with its labels. The MR models generate images only." />
    <Box x={120} y={296} w={1680} style={{ display: 'flex', alignItems: 'stretch', gap: 14 }}>
      <GenStep d={100} n="01" title="CT anatomy mask" sub="From a library of real anatomy, or generated" />
      <Arrow w={40} color={C.blue} dashed />
      <GenStep d={250} n="02" title="ControlNet" sub="Conditions the diffusion model on the mask" />
      <Arrow w={40} color={C.blue} dashed />
      <GenStep d={400} n="03" title="Rectified flow" sub="A latent diffusion UNet samples in 30 steps" />
      <Arrow w={40} color={C.blue} dashed />
      <GenStep d={550} n="04" title="VAE decode" sub="Decodes a full-resolution volume aligned to the mask" />
    </Box>
    <Box x={120} y={518} w={780}>
      <A d={650}>
        <div style={{ width: 780, height: 439, borderRadius: 18, overflow: 'hidden', background: C.navy }}>
          <img src={imgGenPair} alt="Synthetic CT and its paired mask from NV-Generate-CT" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
      </A>
    </Box>
    <Source>{GEN_CAPTION}</Source>
    <Box x={950} y={510} w={850}>
      <A k="right" d={700}>
        <Fact k="Scale" v="CT up to 512 × 512 × 768 voxels. MR up to 512 × 512 × 256." />
      </A>
      <A k="right" d={780}>
        <Fact k="Speed" v="The rflow-ct version samples in 30 steps instead of 1,000, about 33× faster." />
      </A>
      <A k="right" d={860}>
        <Fact k="Models" v="NV‑Generate‑CT, NV‑Generate‑MR, and NV‑Generate‑MR‑Brain." />
      </A>
      <A k="right" d={940}>
        <Fact k="Use it for" v="Adding rare findings, sharing data without patient scans, and stress-testing models." />
      </A>
    </Box>
  </Frame>
);

const FlowChip = ({ children, strong = false }: { children: ReactNode; strong?: boolean }) => (
  <span style={{ padding: '10px 16px', borderRadius: 12, background: strong ? C.indigo : '#E3EAF8', color: strong ? C.white : '#1F3A7A', fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap' }}>{children}</span>
);

const ReasonCard = ({ name, when, body, facts, licence, flow, d }: { name: string; when: string; body: string; facts: string[]; licence: string; flow: [string, string, string]; d: number }) => (
  <A d={d}>
    <div style={{ height: 520, boxSizing: 'border-box', padding: '32px 38px', borderRadius: 'var(--osd-radius)', background: C.white, border: `1.5px solid ${C.rule}`, borderTop: `6px solid ${C.indigo}` }}>
      <div style={{ fontSize: 44, fontWeight: 700 }}>{name}</div>
      <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 21, color: C.muted }}>{when}</div>
      <div style={{ marginTop: 20, fontSize: 28, lineHeight: 1.4, color: C.ink }}>{body}</div>
      <ul style={{ margin: '20px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {facts.map((f) => (
          <li key={f} style={{ display: 'flex', gap: 12, fontSize: 24, lineHeight: 1.4, color: C.soft }}>
            <span style={{ marginTop: 12, width: 8, height: 8, borderRadius: 4, background: C.indigo, flex: 'none' }} />
            {f}
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 10 }}>
        <FlowChip>{flow[0]}</FlowChip>
        <Arrow w={34} color={C.indigo} />
        <FlowChip strong>{flow[1]}</FlowChip>
        <Arrow w={34} color={C.indigo} />
        <FlowChip>{flow[2]}</FlowChip>
      </div>
      <div style={{ marginTop: 22 }}>
        <Tag tone="blue">{licence}</Tag>
      </div>
    </div>
  </A>
);

const Reason: Page = () => (
  <Frame chapter="05 · Foundation models">
    <Header eyebrow="NV-Reason" title="Models that show their reasoning." sub="Vision-language models that reason step by step over chest X-rays and full CT volumes." />
    <Box x={120} y={300} w={1680} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
      <ReasonCard
        d={100}
        name="NV-Reason-CXR-3B"
        when="Oct 2025 · chest X-ray · 3B"
        body="Reads a chest X-ray and returns its reasoning and its answer as separate outputs."
        facts={['Fine-tuned with SFT and GRPO', 'Available as the nv-reason-cxr agent skill']}
        flow={['Chest X-ray', 'Reasoning', 'Answer']}
        licence="Non-commercial licence"
      />
      <ReasonCard
        d={220}
        name="NV-Reason-CT"
        when="Sep 2026 · 3D CT · 4.7B"
        body="Reads whole chest and abdomen CT volumes and drafts structured reports."
        facts={['CT-RATE: macro-F1 0.614, AUROC 0.871', 'Runs with Hugging Face transformers']}
        flow={['3D CT volume', 'Reasoning', 'Structured report']}
        licence="OpenMDW-1.1 licence"
      />
    </Box>
    <Box x={120} y={866} w={1680}>
      <A d={400}>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', fontSize: 24, color: C.muted }}>
          <span style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText }}>ALSO IN THE MONAI HUB</span>
          <Chip>CT-CHAT · U. Zurich</Chip>
          <Chip>RadViLLA · Mount Sinai / RadImageNet</Chip>
        </div>
      </A>
    </Box>
  </Frame>
);

const AgentBox = ({ x, y, w, h, title, sub, tone, d }: { x: number; y: number; w: number; h: number; title: string; sub: string; tone: 'dark' | 'light'; d: number }) => (
  <Box x={x} y={y} w={w} h={h}>
    <A k="pop" d={d} dur={500}>
      <div
        style={{
          height: h,
          boxSizing: 'border-box',
          padding: '22px 26px',
          borderRadius: 18,
          background: tone === 'dark' ? C.navy : C.white,
          color: tone === 'dark' ? C.white : C.ink,
          border: tone === 'light' ? `2px solid ${C.rule}` : 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 700 }}>{title}</div>
        <div style={{ marginTop: 8, fontSize: 23, lineHeight: 1.4, color: tone === 'dark' ? C.tealSoft : C.muted }}>{sub}</div>
      </div>
    </A>
  </Box>
);

const SkillGroup = ({ title, items, d }: { title: string; items: string[]; d: number }) => (
  <A k="pop" d={d} dur={500}>
    <div style={{ padding: '18px 22px', borderRadius: 16, background: '#D9F3F1', height: 168, boxSizing: 'border-box' }}>
      <div style={{ fontSize: 27, fontWeight: 700 }}>{title}</div>
      {items.map((i) => (
        <div key={i} style={{ marginTop: 4, fontFamily: MONO, fontSize: 19, color: C.soft }}>
          {i}
        </div>
      ))}
    </div>
  </A>
);

const Agents: Page = () => (
  <Frame chapter="05 · Foundation models" tone="tint">
    <Header eyebrow="Agent skills" title="Imaging skills your agent can call." sub="Medical AI Skills packages DICOM utilities and the NV models as agent-callable tools, most with a paired verifier." />
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
      <path d="M 430 560 L 520 560" stroke={C.blue} strokeWidth={3} strokeDasharray="8 8" className="mw-loop" style={{ animation: 'mw-march 1.2s linear infinite' }} />
      <path d="M 1210 560 L 1290 560" stroke={C.blue} strokeWidth={3} strokeDasharray="8 8" className="mw-loop" style={{ animation: 'mw-march 1.2s linear infinite' }} />
      <path d="M 1450 680 C 1450 860, 275 860, 275 680" fill="none" stroke={C.blue} strokeOpacity={0.5} strokeWidth={3} strokeDasharray="8 8" className="mw-loop" style={{ animation: 'mw-march 1.2s linear infinite' }} />
    </svg>
    <Traveller path="M 430 560 L 520 560" dur={1400} delay={700} size={12} />
    <Traveller path="M 1450 680 C 1450 860, 275 860, 275 680" dur={3200} delay={1400} size={12} color={C.blue} />
    <AgentBox d={100} x={120} y={450} w={310} h={230} tone="dark" title="Your agent" sub="Claude Code, Codex, OpenCode, or your own agent" />
    <Box x={520} y={330} w={690} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <SkillGroup d={250} title="DICOM" items={['series preflight', 'metadata extract', 'series to volume']} />
      <SkillGroup d={320} title="NV-Segment" items={['nv-segment-ct', 'nv-segment-ctmr', 'nv-segment-ct-finetune']} />
      <SkillGroup d={390} title="NV-Generate" items={['nv-generate-ct-rflow', 'nv-generate-mr, mr-brain', 'VAE + UNet finetunes']} />
      <SkillGroup d={460} title="NV-Reason" items={['nv-reason-cxr']} />
    </Box>
    <AgentBox d={550} x={1290} y={450} w={320} h={230} tone="light" title="Verifier" sub="Checks a skill's output against its declared rules and returns an evidence pack" />
    <Box x={360} y={832} w={1200} style={{ textAlign: 'center' }}>
      <A k="fade" d={800}>
        <div style={{ fontSize: 23, color: C.muted }}>Results and evidence go back to the agent. NV model weights carry their own licences; check each model card.</div>
      </A>
    </Box>
    <Source>12 skills and 9 paired verifiers listed at project-monai.github.io/skills, retrieved Dec 10, 2026 · code: github.com/NVIDIA-Medtech/medical-AI-skills</Source>
  </Frame>
);

const LicRow = ({ model, where, licence, ok, d }: { model: string; where: string; licence: string; ok: boolean; d: number }) => (
  <A k="left" d={d} dur={450}>
    <div style={{ display: 'grid', gridTemplateColumns: '380px 450px 530px 1fr', alignItems: 'center', height: 68, borderBottom: `1.5px solid ${C.rule}`, fontSize: 25 }}>
      <span style={{ fontWeight: 700 }}>{model}</span>
      <span style={{ fontFamily: MONO, fontSize: 21, color: C.muted }}>{where}</span>
      <span style={{ color: C.soft }}>{licence}</span>
      <span>
        <Tag tone={ok ? 'teal' : 'coral'}>{ok ? '✓ Commercial OK' : '× Non-commercial'}</Tag>
      </span>
    </div>
  </A>
);

const Licences: Page = () => (
  <Frame chapter="05 · Foundation models">
    <Header eyebrow="Before you build on them" title="Check the licence of every model you ship." />
    <Box x={120} y={250} w={1680}>
      <div style={{ display: 'grid', gridTemplateColumns: '380px 450px 530px 1fr', fontSize: 20, fontWeight: 700, letterSpacing: '0.14em', color: C.muted, paddingBottom: 10, borderBottom: `2px solid ${C.ink}` }}>
        <span>MODEL</span>
        <span>WHERE</span>
        <span>LICENCE (WEIGHTS)</span>
        <span>COMMERCIAL USE</span>
      </div>
      <LicRow d={100} model="NV-Segment-CT" where="hf: nvidia/NV-Segment-CT" licence="NVIDIA Open Model License" ok />
      <LicRow d={150} model="NV-Segment-CTMR" where="hf: nvidia/NV-Segment-CTMR" licence="NVIDIA OneWay Non-Commercial" ok={false} />
      <LicRow d={200} model="NV-Generate-CT" where="hf: nvidia/NV-Generate-CT" licence="NVIDIA Open Model License" ok />
      <LicRow d={250} model="NV-Generate-MR-Brain" where="hf: nvidia/NV-Generate-MR-Brain" licence="NVIDIA Open Model License" ok />
      <LicRow d={300} model="NV-Generate-MR" where="hf: nvidia/NV-Generate-MR" licence="Non-commercial" ok={false} />
      <LicRow d={350} model="NV-Reason-CT" where="hf: nvidia/NV-Reason-CT" licence="OpenMDW-1.1" ok />
      <LicRow d={400} model="NV-Reason-CXR-3B" where="hf: nvidia/NV-Reason-CXR-3B" licence="NVIDIA OneWay Non-Commercial" ok={false} />
      <LicRow d={450} model="vista3d bundle" where="hf: MONAI/vista3d" licence="Code Apache-2.0 · weights NCLS v1" ok={false} />
    </Box>
    <Box x={120} y={880} w={1680}>
      <A d={600}>
        <div style={{ fontSize: 25, lineHeight: 1.45, color: C.soft }}>Read each model card before you build on it. Licence terms change, and a research licence does not mean clinical clearance.</div>
      </A>
    </Box>
  </Frame>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Foundation models
  DividerFoundation: `Chapter five covers foundation models, which is the biggest change since the 2022 version of this talk.`,
  // Lineage
  Lineage: `Read the chart one lane at a time. Teal marks Project-MONAI work, with Apache-2.0 code. Blue marks NVIDIA Open Models, which are built on MONAI and hosted in the NVIDIA-Medtech organization.
- Segment: VISTA-3D in MONAI 1.4 became NV-Segment, including NV-Segment-CTMR for CT and MR.
- Generate: MAISI, then its rflow version, became NV-Generate for CT and MR, with NV-Generate-MR-Brain added in March 2026.
- Reason: the early VILA-M3 work led to NV-Reason-CXR-3B and, in September 2026, NV-Reason-CT.
- Agents: the 2024 VLM Radiology Agent work led to Medical AI Skills.

Model licences vary. We'll look at them in a minute.`,
  // NV-Segment
  Segment: `In automatic mode, NV-Segment-CT segments 117 classes in one pass. Lesion classes, such as tumours, you ask for by class. You can also click points to refine a structure or add one it wasn't trained on.

Both images are real output. NV-Segment-CT ran on a public abdominal CT from the Medical Segmentation Decathlon. It takes about 9 seconds per scan on one GPU. On the left is a 3D surface render of the organs, vessels, and skeleton it found. On the right is one axial slice with its labels.

Against the dataset's expert masks, the mean spleen Dice was 0.96 across all 41 cases. That dataset was part of the model's training data, so treat the number as a sanity check. It doesn't measure accuracy on held-out data.

NV-Segment-CTMR extends the model to MR, with more than 345 classes from around 31,000 volumes, but without point prompts. You can use it through MONAI's vista3d bundle, from Hugging Face, or inside 3D Slicer, OHIF, and Kitware's VolView.`,
  // NV-Generate
  Generate: `NV-Generate synthesizes 3D CT volumes with their anatomy labels, and MR volumes without labels.

The CT pipeline works in four steps. It starts from an anatomy mask, either taken from a library of real anatomy or generated. You can also set organ and tumour sizes. A ControlNet conditions the diffusion model on that mask. Rectified-flow sampling runs in latent space in 30 steps. Then the VAE decodes a full-resolution CT volume, up to 512 × 512 × 768, that lines up with the mask. The CT pipeline checks organ intensities and regenerates outliers.

The example on the left took 41 seconds on one GPU. The mask on the right is its input.

You can use it to add examples of rare findings, to share data without sharing patient scans, and to stress-test models.`,
  // NV-Reason
  Reason: `The two NV-Reason models are vision-language models that write out their reasoning along with the answer.

NV-Reason-CXR-3B reads a chest X-ray and returns its reasoning separately from its answer. It's also available as an agent skill.

NV-Reason-CT reads a whole chest or abdomen CT volume and drafts a structured report. On the CT-RATE benchmark it scores a macro-F1 of 0.614 and an AUROC of 0.871.

The community hub also includes CT-CHAT from the University of Zurich and RadViLLA from Mount Sinai.`,
  // Agent skills
  Agents: `Medical AI Skills packages twelve tools that an agent can call. They cover DICOM utilities, NV-Segment, NV-Generate, and NV-Reason-CXR, and most come with a verifier. The website lists twelve skills and nine verifiers; the repository has since added an NV-Reason-CT skill.

On the slide, your agent calls a skill, the skill runs the model, the verifier checks the output, and the agent gets back the result along with an evidence pack. The NV model weights carry their own licences, and some are non-commercial, so check each model card before you use one.

The MONAI website also publishes llms.txt and Markdown versions of its pages, so coding agents can read the documentation.`,
  // Licences
  Licences: `Before building a product on any of these, check the licence for each model.

Models under the Open Model License and OpenMDW allow commercial use. Several others are non-commercial, including NV-Segment-CTMR, NV-Reason-CXR, and the weights in the vista3d bundle.

A research licence also doesn't mean a model is cleared for clinical use.`,
};
// </notes>
