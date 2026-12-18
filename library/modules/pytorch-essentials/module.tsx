/**
 * Module pytorch-essentials: PyTorch essentials for MONAI
 *
 * Copied from the MONAI Core course, week 0 sections 2-5 (pages 11-41), commit 9083afd by tools/import_course.py. Week names carry the `W0_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W0_imgGrid from '@assets/course/w00/mednist_grid.png';
import W0_imgWrap from '@assets/course/w00/uint8_wrap.png';
import W0_imgCurves from '@assets/course/w00/training_curves.png';
import W0_imgConfusion from '@assets/course/w00/confusion.png';
import W0_imgTwins from '@assets/course/w00/near_twins.png';

const W0_SECTIONS = [
  'Your environment and your agent',
  'Tensors, dtypes and devices',
  'One training step',
  'Datasets and DataLoaders',
  'Train and evaluate a classifier',
];

const W0_NB = `python · MONAI ${COURSE.monai}`;

const W0_S2 = sectionChrome(W0_LESSON.week, 2, W0_SECTIONS[1]);

const W0_S3 = sectionChrome(W0_LESSON.week, 3, W0_SECTIONS[2]);

const W0_S4 = sectionChrome(W0_LESSON.week, 4, W0_SECTIONS[3]);

const W0_S5 = sectionChrome(W0_LESSON.week, 5, W0_SECTIONS[4]);

/** SVG text label. */
const W0_Lbl = ({
  x,
  y,
  children,
  size = 22,
  anchor = 'middle',
  color = C.muted,
  weight = 400,
  mono = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  color?: string;
  weight?: number;
  mono?: boolean;
}) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color} fontWeight={weight} fontFamily={mono ? MONO : undefined}>
    {children}
  </text>
);

/** Shapes, channels first: one image, a batch, and (from Week 1) a volume (1680 x 470). */
const W0_ChannelsDiagram = () => {
  const sq = 170;
  return (
    <svg width={1680} height={470} viewBox="0 0 1680 470" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '150ms' }}>
        <rect x={60} y={90} width={sq} height={sq} rx={8} fill={C.navy} />
        <W0_Lbl x={145} y={185} size={22} color={C.tealSoft}>
          H x W
        </W0_Lbl>
        <W0_Lbl x={145} y={330} size={30} weight={700} color={C.ink} mono>
          (1, 64, 64)
        </W0_Lbl>
        <W0_Lbl x={145} y={372} size={24} color={C.tealText} weight={700} mono>
          C, H, W
        </W0_Lbl>
        <W0_Lbl x={145} y={412} size={22}>
          one grayscale image
        </W0_Lbl>
      </g>
      <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '450ms' }}>
        <SvgArrow x1={300} y1={175} x2={500} y2={175} color={C.tealText} />
        <W0_Lbl x={400} y={155} size={22} color={C.tealText} weight={700} mono>
          torch.stack
        </W0_Lbl>
        {[5, 4, 3, 2, 1, 0].map((k) => (
          <rect key={k} x={560 + k * 18} y={60 + k * 12} width={sq} height={sq} rx={8} fill={C.navy} stroke={C.tealSoft} strokeWidth={2} />
        ))}
        <W0_Lbl x={690} y={330} size={30} weight={700} color={C.ink} mono>
          (6, 1, 64, 64)
        </W0_Lbl>
        <W0_Lbl x={690} y={372} size={24} color={C.tealText} weight={700} mono>
          B, C, H, W
        </W0_Lbl>
        <W0_Lbl x={690} y={412} size={22}>
          a batch of six images
        </W0_Lbl>
      </g>
      <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '750ms' }}>
        <line x1={930} y1={40} x2={930} y2={430} stroke={C.rule} strokeWidth={2} strokeDasharray="8 8" />
        <path d="M1090 110 l60 -45 h170 l-60 45 z" fill={C.light} stroke={C.blue} strokeWidth={2} />
        <path d="M1260 110 l60 -45 v170 l-60 45 z" fill={C.light} stroke={C.blue} strokeWidth={2} />
        <rect x={1090} y={110} width={170} height={170} fill={C.white} stroke={C.blue} strokeWidth={2} />
        <W0_Lbl x={1205} y={330} size={30} weight={700} color={C.ink} mono>
          (1, H, W, D)
        </W0_Lbl>
        <W0_Lbl x={1205} y={372} size={24} color={C.tealText} weight={700} mono>
          C, H, W, D
        </W0_Lbl>
        <W0_Lbl x={1205} y={412} size={22}>
          a 3D volume, from Week 1
        </W0_Lbl>
      </g>
    </svg>
  );
};

/** One grid of numbers for the broadcasting diagram. */
const W0_NumGrid = ({ x, y, rows, cell = 66, ghost = false, color = C.blue }: { x: number; y: number; rows: string[][]; cell?: number; ghost?: boolean; color?: string }) => (
  <g>
    {rows.map((r, i) =>
      r.map((v, j) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static grid
        <g key={`${i}-${j}`}>
          <rect
            x={x + j * cell}
            y={y + i * cell}
            width={cell}
            height={cell}
            fill={ghost ? 'none' : C.light}
            stroke={color}
            strokeWidth={2}
            strokeDasharray={ghost ? '6 6' : undefined}
          />
          <W0_Lbl x={x + j * cell + cell / 2} y={y + i * cell + cell / 2 + 8} size={22} color={ghost ? C.dim : C.ink} mono>
            {v}
          </W0_Lbl>
        </g>
      )),
    )}
  </g>
);

/** (3, 4) minus a (3, 1) column: the column is stretched across the columns (1680 x 420). */
const W0_BroadcastDiagram = () => (
  <svg width={1680} height={420} viewBox="0 0 1680 420" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '150ms' }}>
      <W0_Lbl x={132} y={40} size={24} weight={700} color={C.ink} mono>
        m (3, 4)
      </W0_Lbl>
      <W0_NumGrid
        x={0}
        y={70}
        rows={[
          ['0', '1', '2', '3'],
          ['4', '5', '6', '7'],
          ['8', '9', '10', '11'],
        ]}
      />
      <W0_Lbl x={310} y={180} size={40} weight={700} color={C.ink}>
        -
      </W0_Lbl>
      <W0_Lbl x={440} y={40} size={24} weight={700} color={C.ink} mono>
        row_mean (3, 1)
      </W0_Lbl>
      <W0_NumGrid x={350} y={70} rows={[['1.5'], ['5.5'], ['9.5']]} color={C.tealText} />
      <W0_NumGrid
        x={416}
        y={70}
        ghost
        color={C.tealText}
        rows={[
          ['1.5', '1.5', '1.5'],
          ['5.5', '5.5', '5.5'],
          ['9.5', '9.5', '9.5'],
        ]}
      />
      <W0_Lbl x={482} y={320} size={21} color={C.tealText} weight={700}>
        stretched to 4 columns
      </W0_Lbl>
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '450ms' }}>
      <W0_Lbl x={680} y={180} size={40} weight={700} color={C.ink}>
        =
      </W0_Lbl>
      <W0_Lbl x={860} y={40} size={24} weight={700} color={C.ink} mono>
        result (3, 4)
      </W0_Lbl>
      <W0_NumGrid
        x={728}
        y={70}
        cell={66}
        rows={[
          ['-1.5', '-.5', '.5', '1.5'],
          ['-1.5', '-.5', '.5', '1.5'],
          ['-1.5', '-.5', '.5', '1.5'],
        ]}
      />
      <W0_Lbl x={860} y={320} size={21}>
        every row now has mean 0
      </W0_Lbl>
    </g>
    <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '750ms' }}>
      <rect x={1120} y={50} width={560} height={300} rx={18} fill={C.navy} />
      <W0_Lbl x={1160} y={110} anchor="start" size={22} weight={700} color={C.teal}>
        COMPARE FROM THE RIGHT
      </W0_Lbl>
      <W0_Lbl x={1160} y={170} anchor="start" size={28} color={CODE.text} mono>
        m         (3, 4)
      </W0_Lbl>
      <W0_Lbl x={1160} y={215} anchor="start" size={28} color={CODE.text} mono>
        row_mean  (3, 1)
      </W0_Lbl>
      <W0_Lbl x={1160} y={260} anchor="start" size={28} color={C.tealSoft} mono>
        result    (3, 4)
      </W0_Lbl>
      <W0_Lbl x={1160} y={315} anchor="start" size={22} color="#8DA2BB">
        4 meets 1, so the 1 stretches
      </W0_Lbl>
    </g>
  </svg>
);

/** Ten items, a seeded shuffle, three batches (1680 x 300). The order is the notebook's epoch 0. */
const W0_LoaderDiagram = () => {
  const order = [3, 7, 5, 2, 0, 8, 1, 6, 9, 4];
  const box = 58;
  const gapB = 50; // extra gap between batches
  const bx = (k: number) => 470 + k * (box + 10) + Math.floor(k / 4) * gapB;
  return (
    <svg width={1680} height={300} viewBox="0 0 1680 300" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '150ms' }}>
        <rect x={1} y={60} width={330} height={170} rx={18} fill={C.light} stroke="#B7DCE8" strokeWidth={2} />
        <W0_Lbl x={166} y={112} size={28} weight={700} color={C.ink}>
          SquaresDataset(10)
        </W0_Lbl>
        <W0_Lbl x={166} y={158} size={22} color={C.soft} mono>
          __len__: 10
        </W0_Lbl>
        <W0_Lbl x={166} y={198} size={22} color={C.soft} mono>
          __getitem__(i)
        </W0_Lbl>
      </g>
      <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '400ms' }}>
        <SvgArrow x1={340} y1={145} x2={446} y2={145} color={C.tealText} />
        <W0_Lbl x={393} y={122} size={21} color={C.tealText} weight={700}>
          shuffle
        </W0_Lbl>
        {order.map((v, k) => (
          <g key={v}>
            <rect x={bx(k)} y={116} width={box} height={box} rx={10} fill={C.white} stroke={C.blue} strokeWidth={2} />
            <W0_Lbl x={bx(k) + box / 2} y={154} size={24} weight={700} color={C.ink} mono>
              {String(v)}
            </W0_Lbl>
          </g>
        ))}
        <W0_Lbl x={(bx(0) + bx(3) + box) / 2} y={90} size={21} color={C.soft}>
          batch 1: 4 items
        </W0_Lbl>
        <W0_Lbl x={(bx(4) + bx(7) + box) / 2} y={90} size={21} color={C.soft}>
          batch 2: 4 items
        </W0_Lbl>
        <W0_Lbl x={(bx(8) + bx(9) + box) / 2} y={90} size={21} color={C.soft}>
          batch 3: 2
        </W0_Lbl>
      </g>
      <g className="mc-a" style={{ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: '700ms' }}>
        <W0_Lbl x={(bx(0) + bx(3) + box) / 2} y={230} size={22} color={C.tealText} mono weight={700}>
          xb: shape (4,)
        </W0_Lbl>
        <W0_Lbl x={(bx(4) + bx(7) + box) / 2} y={230} size={22} color={C.tealText} mono weight={700}>
          xb: shape (4,)
        </W0_Lbl>
        <W0_Lbl x={(bx(8) + bx(9) + box) / 2} y={230} size={22} color={C.tealText} mono weight={700}>
          (2,)
        </W0_Lbl>
        <W0_Lbl x={1000} y={285} size={21}>
          Each batch is one stacked tensor of inputs and one of targets.
        </W0_Lbl>
      </g>
    </svg>
  );
};

/** Four patients, three images each, split at random by image (820 x 460). Illustration, not data. */
const W0_PatientSplitDiagram = () => {
  // t = train, v = validation; patient B lands on both sides
  const rows: [string, string[]][] = [
    ['Patient A', ['t', 't', 't']],
    ['Patient B', ['t', 'v', 't']],
    ['Patient C', ['v', 'v', 'v']],
    ['Patient D', ['t', 't', 'v']],
  ];
  return (
    <svg width={820} height={460} viewBox="0 0 820 460" aria-hidden style={{ display: 'block' }}>
      {rows.map(([name, parts], i) => {
        const y = 30 + i * 92;
        const mixed = parts.includes('t') && parts.includes('v');
        return (
          <g key={name}>
            <W0_Lbl x={0} y={y + 44} anchor="start" size={26} weight={700} color={C.ink}>
              {name}
            </W0_Lbl>
            {parts.map((p, j) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static images
              <g key={j}>
                <rect x={200 + j * 92} y={y} width={72} height={72} rx={10} fill={p === 't' ? '#E3EDFB' : '#FDF1DE'} stroke={p === 't' ? C.blue : '#B76E00'} strokeWidth={2.5} />
                <W0_Lbl x={236 + j * 92} y={y + 46} size={22} weight={700} color={p === 't' ? C.blue : '#8A5300'}>
                  {p === 't' ? 'train' : 'val'}
                </W0_Lbl>
              </g>
            ))}
            {mixed && (
              <W0_Lbl x={500} y={y + 44} anchor="start" size={22} weight={700} color="#B42318">
                on both sides
              </W0_Lbl>
            )}
          </g>
        );
      })}
      <W0_Lbl x={0} y={440} anchor="start" size={21} color={C.muted}>
        Made-up example. MedNIST has no patient IDs to check this.
      </W0_Lbl>
    </svg>
  );
};

/** A step card in the "file to batch" strip. */
const W0_StepCard = ({ code, result }: { code: string; result: string }) => (
  <div style={{ width: 360, padding: '20px 22px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}`, borderTop: `6px solid ${C.teal}` }}>
    <div style={{ fontFamily: MONO, fontSize: 23, fontWeight: 600, color: C.ink }}>{code}</div>
    <div style={{ marginTop: 8, fontSize: 23, color: C.soft }}>{result}</div>
  </div>
);

const W0_Divider2: Page = () => (
  <SectionDividerPage
    week={W0_LESSON.week}
    n={2}
    total={W0_SECTIONS.length}
    title={W0_SECTIONS[1]}
    sub="Most bugs in this section are silent. You catch them by checking shape, dtype and device."
    items={['shape', 'dtype', 'device', 'uint8', 'Broadcasting', '.to(device)', 'Channels first']}
  />
);

W0_Divider2.transition = bloom;

const W0_TensorProps: Page = () => (
  <ConceptPage
    {...W0_S2}
    eyebrow="Tensors"
    title="A tensor has a shape, a dtype and a device."
    sub="It is like a NumPy array, but it can sit on a GPU and record how it was made."
    split={880}
    gap={60}
    left={
      <CkCodeBlock
        w={880}
        title={W0_NB}
        code={`
t = torch.tensor([[1, 2, 3], [4, 5, 6]])
print(t.shape, t.dtype, t.device)
# torch.Size([2, 3]) torch.int64 cpu
print(t.float().dtype, t.float()[0])
# torch.float32 tensor([1., 2., 3.])
`}
      />
    }
    right={
      <DataTable
        columns={['dtype', 'Used for']}
        widths={['230px', '1fr']}
        mono={[0]}
        rows={[
          ['uint8', '8-bit images (MedNIST), 0 to 255'],
          ['int16', 'CT and much MR, as stored'],
          ['float32', 'inputs, weights, losses'],
          ['int64', 'class labels'],
        ]}
      />
    }
  />
);

const W0_ChannelsFirst: Page = () => (
  <ConceptPage
    {...W0_S2}
    eyebrow="Shapes"
    title="Channels first: (B, C, H, W)."
    sub="PyTorch and MONAI put the channel axis in front of the spatial axes."
  >
    <W0_ChannelsDiagram />
  </ConceptPage>
);

const W0_PredictUint8: Page = () => (
  <PredictPage
    {...W0_S2}
    question="What is 200 + 100 in a uint8 tensor?"
    file={W0_NB}
    code={`
pixel = torch.tensor([200], dtype=torch.uint8)
print("200 + 100 =", pixel + 100)
`}
    context="MedNIST's JPEG files are 8-bit. Each pixel is one byte, a whole number from 0 to 255."
    answer="tensor([44], dtype=torch.uint8)"
    why="300 does not fit in 8 bits, so it wraps around to 300 - 256 = 44, with no error or warning."
  />
);

const W0_Uint8Wrap: Page = () => (
  <ConceptPage
    {...W0_S2}
    eyebrow="dtypes"
    title="uint8 arithmetic wraps around silently."
    sub="One HeadCT file centred at 0 by subtracting 128, first in float32, then in uint8."
    split={1000}
    gap={60}
    left={<CkShot src={W0_imgWrap} w={1000} h={462} fit="contain" dark alt="A HeadCT image, its float32 centred version, and the broken uint8 version" caption="A real MedNIST HeadCT file. Each panel title gives the arithmetic." />}
    right={
      <div>
        <KV kw={250} k="10 - 128 in uint8" v="138" />
        <KV kw={250} k="(10 - 128) / 128" v="1.08, expected -0.92" />
        <KV kw={250} k="int16: 3000 x 16" v="-17536" />
        <KV kw={250} k="x / 255" v="safe, returns float" />
        <div style={{ marginTop: 22, fontSize: 26, lineHeight: 1.45, color: C.soft }}>
          Fix it by <Em>converting to float32 first</Em>. Dividing by 255 suits MedNIST; CT and MR need other scaling.
        </div>
      </div>
    }
  />
);

const W0_Broadcasting: Page = () => (
  <ConceptPage
    {...W0_S2}
    eyebrow="Broadcasting"
    title="Broadcasting compares shapes from the right."
    sub="An axis of size 1 stretches to match. This is how you subtract each row's mean."
  >
    <W0_BroadcastDiagram />
  </ConceptPage>
);

const W0_PredictBroadcast: Page = () => (
  <PredictPage
    {...W0_S2}
    question="What is the shape of a - b?"
    file={W0_NB}
    code={`
a = torch.tensor([1.0, 2.0, 3.0, 4.0])          # (4,)
b = torch.tensor([[1.0], [2.0], [3.0], [4.0]])  # (4, 1)
print((a - b).shape)
`}
    answer="torch.Size([4, 4])"
    why="From the right, 4 meets 1, so b stretches to four columns; a becomes one row and stretches to four rows. Predictions (B,) against targets (B, 1) fail like this, silently."
  />
);

const W0_Devices: Page = () => (
  <CodePage
    {...W0_S2}
    eyebrow="Devices"
    title="Move data between CPU and GPU with .to()."
    file={`${W0_NB} · Section 2.4 (gpu-8gb output)`}
    hl={[2, 4]}
    code={`
x = torch.ones(3)              # created on the CPU
x_dev = x.to(device)           # a copy on the profile's device
print(x_dev.cpu().numpy())     # NumPy needs data on the CPU
x + x_dev                      # a CPU and a GPU tensor
# RuntimeError: Expected all tensors to be on the same
# device, but found at least two devices, cuda:0 and cpu!
`}
    explain={[
      ['2', <>.to(device) returns a copy there; <Code>x</Code> stays on the CPU.</>],
      ['3', <>Bring results back with <Code>.cpu()</Code> to print or plot.</>],
      ['4-6', 'Mixing devices raises an error, except with a 0-dimensional CPU tensor.'],
    ]}
    note={<>PyTorch queues GPU work. On the course GPU a 4096 x 4096 product took 0.005 s, but a timer that did not wait showed 0.0001 s. Call <Code>torch.cuda.synchronize()</Code> before you stop the timer.</>}
  />
);

const W0_JpegToBatch: Page = () => (
  <ConceptPage
    {...W0_S2}
    eyebrow="From a JPEG file to a batch"
    title="MedNIST has six classes of small medical images."
    takeaway="Before any arithmetic, check the shape, dtype and device. Convert images to float32 first, and keep class labels as int64."
    takeawayAt="bottom"
  >
    <CkShot
      src={W0_imgGrid}
      w={1680}
      h={250}
      fit="contain"
      dark
      alt="One image of each of the six MedNIST classes with its label number"
      caption="From TCIA, the RSNA Bone Age Challenge and the NIH Chest X-ray dataset; made available by Dr. Bradley J. Erickson. Each class comes from a different collection."
    />
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <W0_StepCard code="Image.open" result="(64, 64) uint8, 0 to 255" />
      <CkArrow w={40} />
      <W0_StepCard code="float32, / 255.0" result="(64, 64) float32, 0 to 1" />
      <CkArrow w={40} />
      <W0_StepCard code=".unsqueeze(0)" result="(1, 64, 64): C, H, W" />
      <CkArrow w={40} />
      <W0_StepCard code="torch.stack" result="(6, 1, 64, 64) batch" />
    </div>
  </ConceptPage>
);

const W0_Divider3: Page = () => (
  <SectionDividerPage
    week={W0_LESSON.week}
    n={3}
    total={W0_SECTIONS.length}
    title={W0_SECTIONS[2]}
    sub="Autograd computes the gradients, an nn.Module holds the parameters, an optimizer updates them."
    items={['requires_grad', 'backward()', '.grad', 'nn.Module', 'optimizer', 'CrossEntropyLoss', 'ln(C)']}
  />
);

W0_Divider3.transition = bloom;

const W0_Autograd: Page = () => (
  <CodePage
    {...W0_S3}
    eyebrow="Autograd"
    title="backward() fills .grad for every parameter."
    sub="First, a toy problem. Fit y = w x + b to 20 noisy points from y = 2x + 1."
    file={W0_NB}
    hl={[3, 4, 7]}
    code={`
x_toy = torch.linspace(-1, 1, 20)
y_toy = 2 * x_toy + 1 + 0.1 * torch.randn(20, generator=gen)
w = torch.zeros(1, requires_grad=True)
b = torch.zeros(1, requires_grad=True)

loss = ((w * x_toy + b - y_toy) ** 2).mean()  # squared error
loss.backward()                               # fills w.grad, b.grad
# loss 2.698, w.grad -1.54, b.grad -2.07
`}
    explain={[
      ['3-4', 'With requires_grad=True, PyTorch records every operation on w and b.'],
      ['6', 'The loss measures how far the line is from the points.'],
      ['7', 'backward() stores d(loss)/dw in w.grad, d(loss)/db in b.grad.'],
      ['8', 'Both negative, so raising w or b lowers the loss. True values are 2 and 1.'],
    ]}
  />
);

const W0_PredictAccumulate: Page = () => (
  <PredictPage
    {...W0_S3}
    question="What is w.grad after two more backward() calls?"
    file={W0_NB}
    code={`
# the first call gave w.grad -1.54
for call in (2, 3):
    loss = ((w * x_toy + b - y_toy) ** 2).mean()
    loss.backward()
    print(f"call {call}: w.grad {w.grad.item():.2f}")
`}
    answer="-3.09, then -4.63"
    why="backward() adds into .grad; it never overwrites it. Clear the gradients before every backward(), or each step uses the sum of all the earlier ones."
  />
);

const W0_FiveLines: Page = () => (
  <CodePage
    {...W0_S3}
    eyebrow="nn.Module and an optimizer"
    title="The training step in five lines."
    file={W0_NB}
    hl={[6, 7, 8, 9, 10]}
    code={`
line = nn.Linear(1, 1)          # w and b live in the module
optimizer = torch.optim.SGD(line.parameters(), lr=0.1)
mse = nn.MSELoss()
inputs, targets = x_toy.unsqueeze(1), y_toy.unsqueeze(1)  # (20, 1)
for step in range(100):
    optimizer.zero_grad()       # 1. clear the old gradients
    pred = line(inputs)         # 2. forward pass
    loss = mse(pred, targets)   # 3. loss
    loss.backward()             # 4. gradients
    optimizer.step()            # 5. update the parameters
# w = 2.10, b = 1.03, loss = 0.0074
`}
    explain={[
      ['2', 'The optimizer gets the parameters. step() subtracts lr x grad from each.'],
      ['4', 'Prediction and target must have the same shape, (20, 1).'],
      ['6', 'backward() adds to the stored gradients, so clear them first.'],
      ['6-10', "MONAI's SupervisedTrainer runs the same five steps for each batch."],
      ['11', 'Close to the true values, w = 2 and b = 1.'],
    ]}
  />
);

const W0_TinyCnn: Page = () => (
  <CodePage
    {...W0_S3}
    eyebrow="A model is an nn.Module"
    title="TinyCNN: layers in __init__, used in forward."
    file={W0_NB}
    hl={[10, 11, 12]}
    code={`
class TinyCNN(nn.Module):
    def __init__(self, num_classes=6):
        super().__init__()
        self.conv1 = nn.Conv2d(1, 16, kernel_size=3, padding=1)
        self.conv2 = nn.Conv2d(16, 32, kernel_size=3, padding=1)
        self.pool = nn.MaxPool2d(2)
        self.fc = nn.Linear(32 * 16 * 16, num_classes)

    def forward(self, x):                         # (B, 1, 64, 64)
        x = self.pool(torch.relu(self.conv1(x)))  # (B, 16, 32, 32)
        x = self.pool(torch.relu(self.conv2(x)))  # (B, 32, 16, 16)
        return self.fc(x.flatten(1))              # (B, 6) logits
`}
    explain={[
      ['4-5', 'Convolutions slide 3 x 3 filters over the image; padding=1 keeps its size.'],
      ['6', 'Max pooling keeps the largest of each 2 x 2 block, which halves the height and width.'],
      ['10-11', 'ReLU sets negatives to 0. The comments track the shape.'],
      ['12', 'After flatten, fc maps 32 x 16 x 16 = 8,192 numbers to six logits. 53,958 parameters.'],
    ]}
  />
);

const W0_CrossEntropy: Page = () => (
  <ConceptPage
    {...W0_S3}
    eyebrow="Cross-entropy"
    title="The loss at initialisation is about ln(C)."
    sub="Small logits at the start give each of C classes about 1/C, so the loss starts near ln(C)."
    split={940}
    gap={70}
    left={
      <Bullets
        size={28}
        gap={18}
        items={[
          <>Input: logits (B, C). It applies the softmax itself, which turns scores into probabilities that sum to 1.</>,
          <>Target: int64 indices (B,), 0 to C - 1. uint8 works, int32 raises, -100 is ignored.</>,
          <>Float targets (B, C) are read as probabilities. A label of C or more raises an error.</>,
          <>The ln(C) check can miss bugs. A softmax inside forward also starts at 1.79.</>,
        ]}
      />
    }
    right={
      <div>
        <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.14em', color: C.tealText }}>WORKED NUMBERS</div>
        <KV kw={300} k="3 classes" v="ln 3 = 1.10" />
        <KV kw={300} k="10 classes" v="ln 10 = 2.30" />
        <KV kw={300} k="1,000 classes" v="ln 1000 = 6.91" />
        <KV kw={300} k="6, forgot / 255" v="7.92 (measured)" />
        <div style={{ marginTop: 22, fontSize: 24, lineHeight: 1.45, color: C.muted }}>
          <Code>Audit.loss_at_init</Code> passes within 30% of ln(C).
        </div>
      </div>
    }
  />
);

const W0_PredictInitLoss: Page = () => (
  <PredictPage
    {...W0_S3}
    question="What loss does an untrained TinyCNN give?"
    file={W0_NB}
    code={`
loss_fn = nn.CrossEntropyLoss()
with torch.no_grad():
    init_loss = loss_fn(model(six), six_labels).item()
`}
    context="six: six MedNIST images, one per class, labels 0 to 5. No training yet."
    answer="1.7906 (ln 6 = 1.7918)"
    why="Every class gets a probability near 1/6. The first audit of the course, loss_at_init, passes."
  />
);

const W0_TrainEval: Page = () => (
  <ConceptPage
    {...W0_S3}
    eyebrow="Modes and gradients"
    title="train() and eval() are not no_grad()."
    split={820}
    gap={60}
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <CkCard kicker="model.train() and model.eval()" body="Set the mode. Dropout is on only in training; BatchNorm uses batch statistics in training, stored averages in eval." accent={C.blue} />
        <CkCard kicker="torch.no_grad()" body="Turns off gradient recording. Saves memory and time when you only need outputs." accent={C.teal} />
      </div>
    }
    right={
      <CkCodeBlock
        w={800}
        title={W0_NB}
        code={`
model.eval()
model(six).requires_grad        # True

with torch.no_grad():
    model(six).requires_grad    # False
`}
      />
    }
    takeaway="One training step is zero_grad, forward, loss, backward, step. Before you train, check the loss at initialisation. For C classes it should be close to ln(C)."
    takeawayAt="bottom"
  />
);

const W0_Divider4: Page = () => (
  <SectionDividerPage
    week={W0_LESSON.week}
    n={4}
    total={W0_SECTIONS.length}
    title={W0_SECTIONS[3]}
    sub="A Dataset returns one item. A DataLoader chooses the order, then batches and stacks."
    items={['__len__', '__getitem__', 'batch_size', 'shuffle', 'num_workers', 'random_split']}
  />
);

W0_Divider4.transition = bloom;

const W0_DatasetCode: Page = () => (
  <CodePage
    {...W0_S4}
    eyebrow="Dataset"
    title="A Dataset defines two methods."
    file={W0_NB}
    hl={[5, 6, 8, 9]}
    code={`
class SquaresDataset(Dataset):
    def __init__(self, n):
        self.n = n

    def __len__(self):            # how many items?
        return self.n

    def __getitem__(self, i):     # what is item i?
        return torch.tensor(float(i)), torch.tensor(float(i * i))

squares = SquaresDataset(10)
print(len(squares), squares[3])
# 10 (tensor(3.), tensor(9.))
`}
    explain={[
      ['5-6', 'len(squares) calls __len__ for the item count.'],
      ['8-9', 'squares[3] calls __getitem__(3) and gets one item, a pair.'],
      ['11-13', 'A real dataset returns an image and its label instead.'],
    ]}
  />
);

const W0_LoaderPage: Page = () => (
  <ConceptPage {...W0_S4} eyebrow="DataLoader" title="A DataLoader turns items into batches." sub="DataLoader(squares, batch_size=4, shuffle=True), with a seeded generator.">
    <W0_LoaderDiagram />
    <DataTable
      columns={['Argument', 'Default', 'What it means']}
      widths={['260px', '200px', '1fr']}
      mono={[0, 1]}
      size={25}
      rows={[
        ['batch_size', '1', 'forget it and you train on one image at a time'],
        ['shuffle', 'None (off)', 'shuffle training data; keep validation in order'],
        ['num_workers', '0', "load in the notebook's process, best for data in memory"],
      ]}
    />
  </ConceptPage>
);

const W0_PredictBatches: Page = () => (
  <PredictPage
    {...W0_S4}
    question="How many batches, and how big is the last?"
    file={W0_NB}
    size={21}
    code={`
for n in (1920, 1930):
    batches = list(DataLoader(list(range(n)), batch_size=32))
`}
    context={
      <>
        <div>1,920 training images, <Code>batch_size=32</Code>, <Code>drop_last=False</Code>.</div>
        <div style={{ marginTop: 18 }}>Then the same with 1,930 images.</div>
      </>
    }
    answer="60 batches, the last of 32; then 61, the last of 10"
    why="len(loader) is N / batch_size, rounded up. A model handles a batch of 10; code that assumes 32 items per batch breaks."
  />
);

const W0_Workers: Page = () => (
  <ConceptPage
    {...W0_S4}
    eyebrow="Workers"
    title="Use workers only when an item takes work."
    sub="Workers are extra processes that load batches during training. They restart every epoch."
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 36 }}>
      <CkCard kicker="Data in memory" title="0 workers" accent={C.blue} h={270}>
        <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.45, color: C.muted }}>5 epochs of the MedNIST loader: 0.12 s with 0 workers, 1.53 s with 4.</div>
      </CkCard>
      <CkCard kicker="Linux, Python up to 3.13" title="fork: up to 4" accent={C.teal} h={270}>
        <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.45, color: C.muted }}>A worker copies the notebook, so it has your Dataset class.</div>
      </CkCard>
      <CkCard kicker="macOS and Windows" title="spawn: 0" accent={C.amber} h={270}>
        <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.45, color: C.muted }}>A fresh process cannot see classes defined in a notebook.</div>
      </CkCard>
    </div>
    <Callout kicker="profile.num_workers picks fork or spawn for you">
      Keep Dataset tensors on the CPU, because GPU tensors fail in forked workers ("CUDA error: initialization error"). Under spawn, a notebook class fails with <span style={{ fontFamily: MONO, fontSize: 23 }}>Can't get attribute 'MedNISTFiles'</span>.
    </Callout>
  </ConceptPage>
);

const W0_LookAtImages: Page = () => (
  <ConceptPage
    {...W0_S4}
    eyebrow="Look at your data"
    title="Correct shapes can still hide bad images."
    sub="A run of the course notebook found blank files and near-twins with correlation r above 0.95."
  >
    <CkShot
      src={W0_imgTwins}
      w={1680}
      h={430}
      fit="contain"
      dark
      alt="A blank HeadCT file, and a BreastMRI validation image next to its almost identical training image"
      caption="Real files, drawn by figures.py with the notebook's split. The blank file has every pixel at 25."
    />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 36 }}>
      <KV kw={290} k="blank HeadCT files" v="9 of 1,000" />
      <KV kw={290} k="validation near-twins" v="23% of all" />
      <KV kw={290} k="BreastMRI near-twins" v="97%" />
    </div>
  </ConceptPage>
);

const W0_SplitPatient: Page = () => (
  <ConceptPage
    {...W0_S4}
    eyebrow="Splits"
    title="A split by image can put one patient on both sides."
    split={820}
    gap={70}
    left={<W0_PatientSplitDiagram />}
    right={
      <Bullets
        size={28}
        gap={20}
        items={[
          'MedNIST has no patient IDs, so this week splits by image and says so.',
          'Near-twins on both sides make validation too optimistic.',
          'Held-out files 5,000 onward: 0.1% near-twins, accuracy 0.9925 (validation 0.9942).',
          'Validation is for choices; a test set gives the final number. Week 4 splits by patient.',
        ]}
      />
    }
    takeaway="A Dataset returns one item; the DataLoader shuffles, batches and stacks. Look at one batch, and at the images themselves, before you train."
    takeawayAt="bottom"
  />
);

const W0_Divider5: Page = () => (
  <SectionDividerPage
    week={W0_LESSON.week}
    n={5}
    total={W0_SECTIONS.length}
    title={W0_SECTIONS[4]}
    sub="Run the epoch loop, read both loss curves and per-class accuracy, then save, reload and audit."
    items={['train_one_epoch', 'predict', 'argmax', 'Confusion matrix', 'state_dict', 'Audit']}
  />
);

W0_Divider5.transition = bloom;

const W0_EpochLoop: Page = () => (
  <CodePage
    {...W0_S5}
    eyebrow="The epoch loop"
    title="One epoch runs every training batch once."
    file={W0_NB}
    hl={[6, 7, 8, 9]}
    code={`
def train_one_epoch(model, loader, optimizer, loss_fn):
    model.train()                     # training mode
    losses = []
    for images, labels in loader:
        images, labels = images.to(device), labels.to(device)
        optimizer.zero_grad()
        loss = loss_fn(model(images), labels)
        loss.backward()
        optimizer.step()
        losses.append(loss.item())    # a plain Python float
    return sum(losses) / len(losses)  # mean loss over the batches
`}
    explain={[
      ['2', 'Training mode for every epoch.'],
      ['5', "Each batch moves to the model's device."],
      ['6-9', 'The five steps, once per batch. Line 7 runs the forward pass and the loss.'],
      ['7', 'loss_fn is nn.CrossEntropyLoss().'],
      ['10', '.item() returns a plain float, which holds no graph.'],
    ]}
    note={<>Validation runs in <Code>eval()</Code> mode inside <Code>torch.no_grad()</Code>. The largest logit is the predicted class.</>}
  />
);

const W0_Curves: Page = () => (
  <ConceptPage
    {...W0_S5}
    eyebrow="Training curves"
    title="Read the training and validation loss curves."
    sub="gpu-8gb run: 4,800 training and 1,200 validation images, batch 64, Adam, 5 epochs."
  >
    <CkShot
      src={W0_imgCurves}
      w={1400}
      h={505}
      fit="contain"
      dark
      alt="Training and validation loss fall over 5 epochs; validation accuracy stays between 0.989 and 0.997"
      caption="Epoch 1: training loss is above validation, as it averages an epoch of learning. Epoch 3's bump is noise. Overfitting is a sustained rise."
    />
  </ConceptPage>
);

const W0_PerClass: Page = () => (
  <ConceptPage
    {...W0_S5}
    eyebrow="Accuracy per class"
    title="A confusion matrix shows where the mistakes are."
    split={700}
    gap={70}
    left={<CkShot src={W0_imgConfusion} w={700} h={588} fit="contain" dark alt="Six by six confusion counts; the model predicted four hands as chest X-rays" />}
    right={
      <div>
        <Bullets
          size={28}
          gap={20}
          items={['Rows are the true class; the diagonal is correct.', 'Per-class accuracy is recall; a column gives precision.', 'Hand scores 0.970. The model called 4 hands CXR, 1 AbdomenCT, 1 HeadCT.', '5 of the 7 mistakes are between the two X-ray classes.']}
        />
        <div style={{ marginTop: 30 }}>
          <Callout kicker="Week 5">With a rare class, one accuracy number can hide a class the model gets wrong.</Callout>
        </div>
      </div>
    }
  />
);

const W0_PredictEval: Page = () => (
  <PredictPage
    {...W0_S5}
    question="Without eval() and no_grad(), does accuracy change?"
    file={W0_NB}
    code={`
model.train()      # "forgot" model.eval(), and no no_grad
logits = torch.cat([model(images.to(device))
                    for images, _ in val_loader])
`}
    context="The same trained TinyCNN and the same validation images."
    answer="No, 0.994 both ways (gpu-8gb)"
    why="TinyCNN has no Dropout or BatchNorm, so both modes compute the same thing, but every batch recorded gradients. With BatchNorm (Week 5), eval() changes the outputs."
  />
);

const W0_SaveAudit: Page = () => (
  <ConceptPage
    {...W0_S5}
    eyebrow="Save, reload and audit"
    title="Save the state_dict, reload it, audit the run."
    sub="The state_dict maps parameter names to tensors. Save it outside the repository."
  >
    <CkCodeBlock
      w={1680}
      title={W0_NB}
      code={`
checkpoint = data_root() / "checkpoints" / "week00_tinycnn.pt"
torch.save(model.state_dict(), checkpoint)
reloaded = TinyCNN().to(device)
reloaded.load_state_dict(torch.load(checkpoint, map_location=device))
`}
    />
    <CkCodeBlock
      w={1680}
      lang="text"
      title="printed on gpu-8gb"
      hl={[2, 3, 4]}
      code={`
Audit: training run
  PASS  training loss decreases      0.3515 -> 0.0055 (needs <= 50% of start)
  PASS  every class at least 0.9     lowest 0.970
  PASS  reloaded model: same logits  yours: array of shape (1200, 6); correct: ...
  3/3 checks passed
`}
    />
  </ConceptPage>
);

const W0_CarriesOver: Page = () => (
  <ConceptPage {...W0_S5} eyebrow="Looking ahead" title="Everything here carries over to MONAI.">
    <DataTable
      columns={['In Week 0 (PyTorch)', 'In MONAI']}
      widths={['560px', '1fr']}
      rows={[
        ['a tensor of shape (C, H, W)', 'MetaTensor: a torch.Tensor that also stores where each voxel is (Week 1)'],
        ['TinyCNN, an nn.Module', 'MONAI networks such as DenseNet121 and UNet are nn.Modules (Weeks 5, 6)'],
        ['Dataset and DataLoader', "MONAI's versions extend PyTorch's, with caching and metadata (Week 4)"],
        ['the five-line step', "MONAI's training engines run the same steps for you (Week 8)"],
      ]}
    />
    <CkA d={520} style={{ marginTop: 'auto' }}>
      <Takeaway>Train with model.train(), evaluate with model.eval() and torch.no_grad(), and read more than one number: both loss curves, and every class.</Takeaway>
    </CkA>
  </ConceptPage>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Tensors, dtypes and devices
  W0_Divider2: `This section is about tensors, PyTorch's arrays. Every tensor has a shape, a dtype and a device, and most bugs in this section are silent until you check those three things. About 20 minutes for this section.`,
  // Tensor properties
  W0_TensorProps: `A tensor looks like a NumPy array, and indexing works the same way. What you must always know is its shape, its dtype and its device. Whole numbers become int64 by default, and float makes a float32 copy, which is what networks use. The table lists the dtypes you meet most often. MedNIST files are 8-bit. CT files usually store 16-bit integers, MR files store 16-bit integers or floats, and class labels are int64.`,
  // Channels first
  W0_ChannelsFirst: `PyTorch and MONAI put the channel axis first. One grayscale MedNIST image is 1 by 64 by 64, and a batch of six is 6 by 1 by 64 by 64. From Week 1 a 3D volume gets one more spatial axis at the end, and the channel still comes first.`,
  // Predict: uint8
  W0_PredictUint8: `MedNIST's files are 8-bit, so pixels arrive as uint8. Before you reveal the answer, write down what 200 plus 100 gives in a uint8 tensor. Many people expect 300, or an error. It is 44, because 300 does not fit in eight bits and wraps around, with no error and no warning.`,
  // uint8 wraps
  W0_Uint8Wrap: `uint8 holds whole numbers from 0 to 255, and arithmetic that leaves that range wraps around with no error or warning. Here a HeadCT file from MedNIST is centred at zero by subtracting 128. In float32 the result is right. In uint8 every dark pixel wraps around and becomes bright, so the black background turns white. int16, the usual type for CT, wraps too, and 3,000 times 16 gives minus 17,536. Convert to float32 before any arithmetic. Dividing by 255 suits MedNIST's 8-bit files. CT and MR need other scaling, such as clipping CT to a fixed HU range or normalizing each MR image on its own.`,
  // Broadcasting
  W0_Broadcasting: `When two tensors of different shapes meet, PyTorch compares their shapes from the right and stretches an axis of size 1 to match. That is how you subtract each row's mean in one line. PyTorch stretches the 3 by 1 column of means across the four columns. It saves a loop, and it is also why some shape mistakes never raise an error.`,
  // Predict: broadcasting
  W0_PredictBroadcast: `Now predict the shape of a minus b, where a has shape 4 and b has shape 4 by 1. Write it down before you reveal. The answer is 4 by 4, not 4. PyTorch stretches b to four columns and a to four rows. Predictions of shape B against targets of shape B by 1 fail like this, and a later mean gives a number that looks reasonable.`,
  // Devices
  W0_Devices: `A GPU computes only on data in its own memory. The to method returns a copy on the device you ask for, and cpu brings it back for NumPy. Mixing a CPU and a GPU tensor in one operation raises a clear error. The one exception is a single number held as a 0-dimensional CPU tensor. PyTorch also queues GPU work and returns at once, so call torch.cuda.synchronize before you stop a timer.`,
  // JPEG to batch
  W0_JpegToBatch: `MedNIST has six classes of small medical images. They come from TCIA, the RSNA Bone Age Challenge and the NIH Chest X-ray dataset, and Dr. Bradley J. Erickson made them available. Each class comes from a different collection, so a model can tell the classes apart by differences between the sources, which makes the task easy. Each file opens as a 64 by 64 uint8 array. The code converts it to float32 between 0 and 1, adds a channel axis in front, and stacks six images into a batch of shape 6 by 1 by 64 by 64. PyTorch and MONAI both put the channel axis first. Before any arithmetic, check the shape, dtype and device.`,
  // Divider: One training step
  W0_Divider3: `This section is about the step that every training loop repeats. We meet autograd, nn.Module and an optimizer on a toy problem with two numbers to learn, then build a small network for MedNIST. About 25 minutes for this section.`,
  // Autograd
  W0_Autograd: `Start with a toy problem. The code makes 20 noisy points from y equals 2x plus 1, and fits a line with two parameters, w and b, that start at zero. gen is a seeded random generator, so the noise is the same on every run. requires_grad tells PyTorch to record every operation on w and b, so that backward can compute the gradient of the loss for each one. Both gradients come out negative, so raising w or b lowers the loss, which fits the true values of 2 and 1. Remember one detail for the next slide. backward adds to whatever is already stored in .grad.`,
  // Predict: gradients add up
  W0_PredictAccumulate: `We call backward twice more on the same loss without clearing anything. What will w.grad be? Write your answer before you reveal it. It doubles and then triples, to minus 3.09 and minus 4.63, because backward adds into .grad. That is why every training step starts by clearing the gradients.`,
  // The training step in five lines
  W0_FiveLines: `The gradients say which way to move each parameter. The SGD optimizer subtracts the learning rate, lr, times the gradient from each parameter, a small step that lowers the loss. A network has thousands of parameters, so a module holds them and an optimizer updates them all. nn.Linear with one input and one output holds exactly w and b. The five numbered lines are the training step. Clear the gradients, run the forward pass, compute the loss, call backward, and step. Clearing comes first because backward adds to the gradients already stored. After 100 steps, w is 2.10 and b is 1.03, close to the true values of 2 and 1. MONAI's SupervisedTrainer runs the same five steps for every batch.`,
  // TinyCNN
  W0_TinyCnn: `A model is a class that extends nn.Module. It creates its layers in init and uses them in forward. A convolution slides small 3 by 3 filters over the image, ReLU sets negative values to zero, and max pooling keeps the largest value of each 2 by 2 block, halving the size. The comments track the shape after each line, a habit worth copying when you read a network. After two of these blocks, flatten turns 32 by 16 by 16 numbers into one row of 8,192 for the linear layer, which gives six scores per image, called logits. There is no softmax at the end, because the loss function, nn.CrossEntropyLoss, applies it. MONAI's networks, such as UNet and DenseNet121, are nn.Modules built the same way.`,
  // Cross-entropy
  W0_CrossEntropy: `CrossEntropyLoss takes logits of shape B by C and applies the softmax itself. A softmax turns scores into probabilities that add up to one. The targets are class indices from 0 to C minus 1, usually int64. Float targets of shape B by C count as probabilities instead. An untrained model starts near the natural log of C because its logits are small. Forgetting to divide by 255 gave 7.92, which this check catches. But a softmax inside forward also starts at 1.79, so passing the check does not prove the model is right.`,
  // Predict: loss at initialisation
  W0_PredictInitLoss: `Our TinyCNN is untrained, and the six images are one per class. What loss do you expect? Write it down, then reveal. It is 1.79, almost exactly the natural log of 6, so the course's first audit, loss at initialisation, passes.`,
  // train() and eval()
  W0_TrainEval: `Two switches are easy to mix up. train and eval set the model's mode, which changes layers such as Dropout and BatchNorm. no_grad turns off gradient recording. As the code shows, eval alone still records gradients, so for validation you want both. To sum up the section, one training step is zero_grad, forward, loss, backward, step, and before you train, the loss should be close to the natural log of C.`,
  // Divider: Datasets and DataLoaders
  W0_Divider4: `This section is about getting batches to the model. A Dataset returns one item, and a DataLoader chooses the order, asks for items and stacks them into batches. About 20 minutes for this section.`,
  // Dataset
  W0_DatasetCode: `A Dataset is a class with two methods. __len__ returns the number of items, and __getitem__ returns item i. This toy one returns a number and its square. In Exercise 2 you write one that reads a MedNIST file and returns the image and its label.`,
  // DataLoader
  W0_LoaderPage: `The DataLoader takes items from the Dataset in batches. With shuffle on and a seeded generator, the order changes every epoch but is the same every time you run the notebook. This diagram shows the notebook's first epoch. Watch the defaults in the table: batch_size is 1 unless you set it, validation should not be shuffled, and 0 workers is the right choice for data already in memory.`,
  // Predict: how many batches
  W0_PredictBatches: `A training set has 1,920 images and a batch size of 32. How many batches, and how big is the last one? And with 1,930 images? The answer is 60 batches of 32, then 61 batches with a last batch of 10, because the number of batches is N divided by the batch size, rounded up.`,
  // Workers
  W0_Workers: `Workers are extra processes that load batches while the model trains. They help only when loading an item takes work, such as reading files or running transforms, because they restart every epoch. For our in-memory data, five epochs took 0.12 seconds with no workers and 1.53 with four. When you do use them, profile.num_workers sets the worker count for your platform. On Linux a worker is a copy of the notebook. On macOS and Windows it starts fresh and cannot see a Dataset defined in a notebook. Keep a Dataset's tensors on the CPU.`,
  // Look at the images
  W0_LookAtImages: `Shapes and dtypes can all be right while the images are not. In the first thousand HeadCT files, nine are blank, every pixel the same value. And 23 percent of the validation images have a near-twin in training, an image with a pixel correlation above 0.95; for BreastMRI it is 97 percent, probably neighbouring slices of one scan. Look at the images themselves before you trust a score.`,
  // Split by image
  W0_SplitPatient: `MedNIST has no patient identifiers, so this week splits by image and says so. Near-twins on both sides make validation look better than it would on new patients. On files from number 5,000 onward, which the model never saw, only 0.1 percent have a near-twin, and the accuracy is 0.9925 against 0.9942 on validation. Use validation for making choices. A test set, kept apart, gives the number you report. Week 4 splits real data by patient.`,
  // Divider: Train and evaluate a classifier
  W0_Divider5: `In this section we train TinyCNN on MedNIST, read the curves and the accuracy of every class, then save, reload and audit the run. About 25 minutes for this section.`,
  // The epoch loop
  W0_EpochLoop: `train_one_epoch is the five-line step in a loop over batches. model.train puts the model in training mode, and each batch moves to the model's device, the GPU if there is one. loss_fn is nn.CrossEntropyLoss, which takes TinyCNN's six logits and the int64 class labels and applies the softmax itself. Line 7 runs the forward pass and the loss together. The loop keeps each loss as a plain float with item, so it does not hold on to the computation graph. Validation needs two switches. model.eval changes layers such as Dropout and BatchNorm, and torch.no_grad stops gradient recording. eval alone still records gradients, so use both. The class with the largest logit is the prediction.`,
  // Training curves
  W0_Curves: `These are the real curves from the gpu-8gb run. In epoch 1 the training loss is above the validation loss, because it is a mean over an epoch in which the model was still learning. The small bump in validation loss at epoch 3 is noise. Overfitting would show as training loss falling while validation loss keeps rising, epoch after epoch.`,
  // Accuracy per class
  W0_PerClass: `One accuracy number can hide a class the model gets wrong, so we count, for each true class, what the model predicted. The per-class accuracy along the diagonal is the recall of each class, and reading down a column gives its precision. Hand scores 0.970. The model took four hands for chest X-rays, one for AbdomenCT and one for HeadCT. Five of the seven mistakes are between the two kinds of X-ray.`,
  // Predict: forget eval()
  W0_PredictEval: `Suppose we forget model.eval and torch.no_grad during validation. Will the accuracy of this TinyCNN change? The answer is no, because it has no Dropout or BatchNorm, but every batch recorded gradients for nothing. The networks from Week 5 on have BatchNorm, and there forgetting eval changes the outputs, so make both a habit.`,
  // Save, reload and audit
  W0_SaveAudit: `The state_dict holds every parameter by name. We save it outside the repository, load it into a new TinyCNN, and check that it gives the same logits. Then we audit the run: the training loss fell, every class is above 0.9, and the reloaded model matches. You will audit every training run in the course this way.`,
  // Carries over to MONAI
  W0_CarriesOver: `Everything in this module carries over to MONAI. A MetaTensor is a PyTorch tensor that also stores where each voxel is in the body, MONAI's networks are nn.Modules, its Dataset and DataLoader extend PyTorch's, and its training engines run the same five-line step. The takeaway is to train in train mode, evaluate in eval mode inside no_grad, and read more than one number.`,
};
// </notes>
