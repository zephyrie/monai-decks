/**
 * Module segmentation-3d: 3D segmentation: architectures, Dice losses, GPU memory
 *
 * Copied from the MONAI Core course, week 6 sections 1-5 (pages 3-39), commit 9083afd by tools/import_course.py. Week names carry the `W6_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W6_imgCurves from '@assets/course/w06/training_curves.png';
import W6_imgHippo from '@assets/course/w06/hippocampus_overlay.png';
import W6_imgMemory from '@assets/course/w06/memory_8gb.png';
import W6_imgPred from '@assets/course/w06/val_prediction.png';
import W6_imgSpleen from '@assets/course/w06/spleen_patch.png';

const W6_SECTIONS = [
  'From classification to dense prediction',
  'Segmentation networks in MONAI',
  'Losses and metrics for overlap',
  'Patches, batch size and GPU memory',
  'Training and validating a 3D UNet',
];

const W6_S1 = sectionChrome(W6_LESSON.week, 1, W6_SECTIONS[0]);

const W6_S2 = sectionChrome(W6_LESSON.week, 2, W6_SECTIONS[1]);

const W6_S3 = sectionChrome(W6_LESSON.week, 3, W6_SECTIONS[2]);

const W6_S4 = sectionChrome(W6_LESSON.week, 4, W6_SECTIONS[3]);

const W6_S5 = sectionChrome(W6_LESSON.week, 5, W6_SECTIONS[4]);

const W6_WALK = ['Cache, then crop', 'Train one epoch', 'Validate on volumes'];

const W6_NB = (_n: number) => `python · MONAI ${COURSE.monai}`;

const W6_fadeIn = (d: number) => ({ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: `${d}ms` });

/** Classification vs segmentation: input, network, output shape (1680 x 340). */
const W6_ShapeDiagram = () => (
  <svg width={1680} height={340} viewBox="0 0 1680 340" aria-hidden style={{ display: 'block' }}>
    <text x={0} y={26} fontSize={22} fontWeight={700} fill={C.tealText} letterSpacing="0.14em">
      CLASSIFICATION (WEEK 5)
    </text>
    <g className="mc-a" style={W6_fadeIn(150)}>
      <SvgNode x={0} y={44} w={400} h={104} title="(B, 1, 64, 64)" sub="a batch of 2D images" tone="tint" mono />
      <SvgArrow x1={404} y1={96} x2={516} y2={96} />
      <SvgNode x={520} y={44} w={380} h={104} title="DenseNet121" sub="a classifier" />
      <SvgArrow x1={904} y1={96} x2={1016} y2={96} />
      <SvgNode x={1020} y={44} w={660} h={104} title="(B, 6)" sub="one score vector per image" tone="navy" mono />
    </g>
    <text x={0} y={208} fontSize={22} fontWeight={700} fill={C.tealText} letterSpacing="0.14em">
      SEGMENTATION (THIS WEEK)
    </text>
    <g className="mc-a" style={W6_fadeIn(500)}>
      <SvgNode x={0} y={226} w={400} h={104} title="(B, 1, D, H, W)" sub="a batch of 3D volumes" tone="tint" mono />
      <SvgArrow x1={404} y1={278} x2={516} y2={278} />
      <SvgNode x={520} y={226} w={380} h={104} title="UNet" sub="an encoder-decoder" tone="teal" />
      <SvgArrow x1={904} y1={278} x2={1016} y2={278} />
      <SvgNode x={1020} y={226} w={660} h={104} title="(B, C, D, H, W)" sub="one score vector per voxel" tone="blue" mono />
    </g>
  </svg>
);

/** BasicUNet as a U: feature map sizes from the notebook's forward hooks (1680 x 600). */
const W6_UDiagram = () => {
  const enc = [
    ['32³ × 32', 'conv_0'],
    ['16³ × 32', 'down_1'],
    ['8³ × 64', 'down_2'],
    ['4³ × 128', 'down_3'],
  ];
  const dec = [
    ['32³ × 32, then 3', 'upcat_1 + final_conv'],
    ['16³ × 32', 'upcat_2'],
    ['8³ × 64', 'upcat_3'],
    ['4³ × 128', 'upcat_4'],
  ];
  const y = (i: number) => 50 + i * 108;
  return (
    <svg width={1680} height={610} viewBox="0 0 1680 610" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={W6_fadeIn(100)}>
        {enc.map(([t, s], i) => (
          <SvgNode key={s} x={60} y={y(i)} w={340} h={84} title={t} sub={s} tone="tint" mono />
        ))}
        {enc.slice(0, 3).map(([, s], i) => (
          <SvgArrow key={`d${s}`} x1={230} y1={y(i) + 86} x2={230} y2={y(i + 1) - 2} />
        ))}
      </g>
      <g className="mc-a" style={W6_fadeIn(400)}>
        <SvgNode x={670} y={480} w={340} h={84} title="2³ × 256" sub="down_4 (bottleneck)" tone="navy" mono />
        <SvgArrow x1={300} y1={460} x2={666} y2={514} />
        <SvgArrow x1={1014} y1={514} x2={1380} y2={460} />
      </g>
      <g className="mc-a" style={W6_fadeIn(700)}>
        {dec.map(([t, s], i) => (
          <SvgNode key={s} x={1280} y={y(i)} w={340} h={84} title={t} sub={s} tone="blue" mono />
        ))}
        {dec.slice(0, 3).map(([, s], i) => (
          <SvgArrow key={`u${s}`} x1={1450} y1={y(i + 1) - 2} x2={1450} y2={y(i) + 86} />
        ))}
      </g>
      <g className="mc-a" style={W6_fadeIn(1000)}>
        {[0, 1, 2, 3].map((i) => (
          <SvgArrow key={`s${i}`} x1={404} y1={y(i) + 42} x2={1276} y2={y(i) + 42} color={C.tealText} dashed />
        ))}
        <text x={840} y={26} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.tealText}>
          skip connections: concatenate the encoder features
        </text>
      </g>
      <text x={230} y={600} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.muted} letterSpacing="0.12em">
        ENCODER: WHAT IS THERE
      </text>
      <text x={1450} y={600} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.muted} letterSpacing="0.12em">
        DECODER: WHERE IT IS
      </text>
    </svg>
  );
};

/** Two overlapping masks with TP, FP and FN (760 x 470). */
const W6_DiceVenn = () => (
  <svg width={760} height={470} viewBox="0 0 760 470" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W6_fadeIn(150)}>
      <circle cx={270} cy={250} r={190} fill={C.teal} fillOpacity={0.22} stroke={C.tealText} strokeWidth={3} />
      <circle cx={490} cy={250} r={190} fill={C.blue} fillOpacity={0.18} stroke={C.blue} strokeWidth={3} />
    </g>
    <text x={170} y={42} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.tealText}>
      ground truth G
    </text>
    <text x={590} y={42} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.blue}>
      prediction P
    </text>
    <g className="mc-a" style={W6_fadeIn(500)}>
      <text x={175} y={244} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.ink}>
        FN
      </text>
      <text x={175} y={280} textAnchor="middle" fontSize={21} fill={C.muted}>
        missed
      </text>
      <text x={380} y={244} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.ink}>
        TP
      </text>
      <text x={380} y={280} textAnchor="middle" fontSize={21} fill={C.muted}>
        overlap
      </text>
      <text x={585} y={244} textAnchor="middle" fontSize={34} fontWeight={700} fill={C.ink}>
        FP
      </text>
      <text x={585} y={280} textAnchor="middle" fontSize={21} fill={C.muted}>
        extra
      </text>
    </g>
  </svg>
);

/** A 64-cube next to a 128-cube: eight times the voxels (760 x 420). */
const W6_CubeScale = () => {
  const cube = (x: number, y: number, s: number, fill: string) => {
    const d = s * 0.32;
    return (
      <g>
        <path d={`M${x} ${y} l${d} ${-d} h${s} l${-d} ${d} Z`} fill={fill} fillOpacity={0.35} stroke={C.blue} strokeWidth={2.5} />
        <path d={`M${x + s} ${y} l${d} ${-d} v${s} l${-d} ${d} Z`} fill={fill} fillOpacity={0.45} stroke={C.blue} strokeWidth={2.5} />
        <rect x={x} y={y} width={s} height={s} fill={fill} fillOpacity={0.55} stroke={C.blue} strokeWidth={2.5} />
      </g>
    );
  };
  return (
    <svg width={760} height={420} viewBox="0 0 760 420" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={W6_fadeIn(200)}>
        {cube(20, 230, 110, C.light)}
        <text x={75} y={380} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.ink} fontFamily={MONO}>
          64³
        </text>
        <text x={75} y={410} textAnchor="middle" fontSize={21} fill={C.muted}>
          262,144 voxels
        </text>
      </g>
      <g className="mc-a" style={W6_fadeIn(600)}>
        {cube(400, 120, 220, C.tealSoft)}
        <text x={510} y={380} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.ink} fontFamily={MONO}>
          128³
        </text>
        <text x={510} y={410} textAnchor="middle" fontSize={21} fill={C.muted}>
          2,097,152 voxels
        </text>
        <SvgArrow x1={180} y1={250} x2={380} y2={250} color={C.tealText} />
        <text x={280} y={232} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.tealText}>
          8 ×
        </text>
      </g>
    </svg>
  );
};

/** The Section 5 recipe in eight steps, two rows (1680 x 420). */
const W6_RecipeFlow = () => {
  const steps: [string, string][] = [
    ['1 · Split', '182 / 39 / 39 cases'],
    ['2 · Cache', 'deterministic steps once'],
    ['3 · Crop', '32³ patches, pos = neg = 1'],
    ['4 · Check', 'loss at init, overfit'],
    ['5 · Train', 'DiceCELoss with AMP'],
    ['6 · Validate', 'DiceMetric, no background'],
    ['7 · Look', 'prediction on the image'],
    ['8 · Save', 'weights, config, splits'],
  ];
  const pos = (i: number) => ({ x: (i % 4) * 440, y: i < 4 ? 30 : 270 });
  return (
    <svg width={1680} height={420} viewBox="0 0 1680 420" aria-hidden style={{ display: 'block' }}>
      {steps.map(([t, s], i) => {
        const { x, y } = pos(i);
        return (
          <g key={t} className="mc-a" style={W6_fadeIn(100 + i * 120)}>
            <SvgNode x={x} y={y} w={360} h={120} title={t} sub={s} tone={i === 3 ? 'teal' : i === 7 ? 'navy' : 'tint'} />
            {i % 4 !== 3 && <SvgArrow x1={x + 364} y1={y + 60} x2={x + 436} y2={y + 60} />}
          </g>
        );
      })}
      <path d="M1500 154 V212 H180 V262" fill="none" stroke={C.dim} strokeWidth={3} />
      <SvgArrow x1={180} y1={240} x2={180} y2={266} />
    </svg>
  );
};

const W6_Divider1: Page = () => (
  <SectionDividerPage
    week={W6_LESSON.week}
    n={1}
    total={W6_SECTIONS.length}
    title={W6_SECTIONS[0]}
    sub="A segmentation network is a classifier applied at every voxel."
    items={['Dense prediction', 'one_hot', 'Encoder-decoder', 'Skip connections', 'Class imbalance']}
  />
);

W6_Divider1.transition = bloom;

const W6_OneAnswerPerVoxel: Page = () => (
  <ConceptPage {...W6_S1} eyebrow="Dense prediction" title="Segmentation gives one answer per voxel." sub="The batch axis and the grid stay the same. Only the channel axis changes meaning.">
    <W6_ShapeDiagram />
    <Callout kicker="Definition" title="Dense prediction gives class scores for every voxel.">
      C counts the classes, background included. A softmax over the channels turns the logits into probabilities.
    </Callout>
  </ConceptPage>
);

const W6_PredictOneHot: Page = () => (
  <PredictPage
    {...W6_S1}
    question="What shape does one_hot return?"
    file={`${W6_NB(1)} (plus import)`}
    code={`
from monai.networks.utils import one_hot

# toy_label: shape (1, 1, 32, 32, 32), values 0, 1, 2
toy_onehot = one_hot(toy_label, num_classes=3)
print("one-hot shape:", tuple(toy_onehot.shape))
print("sum over the channel axis:",
      toy_onehot.sum(dim=1).unique().tolist())
print("voxels per class:",
      toy_onehot.sum(dim=(0, 2, 3, 4)).int().tolist())
`}
    context="A label map holds one integer class per voxel in a single channel; one-hot holds one channel per class. Also predict the sum over the channel axis at each voxel."
    answer="(1, 3, 32, 32, 32), and 1 at every voxel"
    why="Background is a class too, so 3 classes give 3 channels, and each voxel is 1 in exactly one. The toy has 31,361 background, 895 ball and 512 box voxels."
  />
);

const W6_EncoderDecoder: Page = () => (
  <ConceptPage {...W6_S1} eyebrow="Encoder-decoder" title="The encoder shrinks, the decoder grows back." sub="BasicUNet on the 32³ toy volume. Each block shows size per side × channels, from forward hooks.">
    <W6_UDiagram />
  </ConceptPage>
);

const W6_HooksCode: Page = () => (
  <CodePage
    {...W6_S1}
    eyebrow="Seeing the shapes"
    title="A forward hook prints each block's output."
    file={W6_NB(1)}
    hl={[4, 5, 6, 7]}
    code={`
basic = BasicUNet(spatial_dims=3, in_channels=1, out_channels=3)
blocks = ["conv_0", "down_1", "down_2", "down_3", "down_4",
          "upcat_4", "upcat_3", "upcat_2", "upcat_1", "final_conv"]
for name in blocks:   # print each block's output shape
    hook = lambda mod, inputs, out, name=name: print(
        f"{name:10s} {tuple(out.shape)}")
    getattr(basic, name).register_forward_hook(hook)
with torch.no_grad():
    toy_logits = basic(toy_image)

# conv_0     (1, 32, 32, 32, 32)
# down_4     (1, 256, 2, 2, 2)
# upcat_1    (1, 32, 32, 32, 32)
# final_conv (1, 3, 32, 32, 32)
`}
    explain={[
      ['1', <>Set <Code>out_channels=3</Code>, because BasicUNet defaults to 2.</>],
      ['4-7', 'PyTorch calls the hook with each named block\'s output during the forward pass.'],
      ['11-12', 'Four halvings take 32 voxels per side down to 2; channels go from 32 to 256.'],
      ['13-14', 'Each upcat concatenates the encoder output of its size; final_conv maps 32 channels to 3 scores.'],
    ]}
  />
);

const W6_ImbalancePage: Page = () => (
  <ConceptPage
    {...W6_S1}
    eyebrow="Real data"
    title="Each hippocampus part is 2 to 3% of the crop."
    split={900}
    gap={64}
    left={
      <CkShot
        src={W6_imgHippo}
        w={900}
        h={322}
        fit="contain"
        dark
        alt="hippocampus_001 in axial, coronal and sagittal planes with the anterior and posterior labels"
        caption="hippocampus_001 (MSD Task04, MR, 1 mm), anterior (1) in orange and posterior (2) in yellow, drawn by show_planes."
      />
    }
    right={
      <div>
        <KV kw={300} k="Image" v="35 × 51 × 35 voxels" />
        <KV kw={300} k="Labels" v="0, 1, 2" />
        <KV kw={300} k="Anterior" v="2.1% of voxels" />
        <KV kw={300} k="Posterior" v="2.6% of voxels" />
        <KV kw={300} k="Audit" v="same grid, label values" />
      </div>
    }
    takeaway="A segmentation network is a voxel-wise classifier. The encoder-decoder keeps the output on the input grid, and skip connections bring back the detail that down-sampling loses."
  />
);

const W6_Divider2: Page = () => (
  <SectionDividerPage
    week={W6_LESSON.week}
    n={2}
    total={W6_SECTIONS.length}
    title={W6_SECTIONS[1]}
    sub="Four designs share one interface but accept different input sizes."
    items={['UNet', 'BasicUNet', 'SegResNet', 'SwinUNETR', 'spatial_dims', 'Input size rules']}
  />
);

W6_Divider2.transition = bloom;

const W6_FourNets: Page = () => (
  <CodePage
    {...W6_S2}
    eyebrow="monai.networks.nets"
    title="Four networks share one interface."
    file={W6_NB(2)}
    hl={[2, 3, 4]}
    code={`
nets = {
    "UNet": UNet(spatial_dims=3, in_channels=1, out_channels=3,
                 channels=(16, 32, 64, 128, 256),
                 strides=(2, 2, 2, 2), num_res_units=2),
    "BasicUNet": BasicUNet(spatial_dims=3, in_channels=1,
                           out_channels=3),
    "SegResNet": SegResNet(spatial_dims=3, in_channels=1,
                           out_channels=3),
    "SwinUNETR": SwinUNETR(in_channels=1, out_channels=3,
                           feature_size=24, spatial_dims=3),
}
`}
    explain={[
      ['2-4', <><Code>UNet</Code> has no defaults for <Code>channels</Code> and <Code>strides</Code>; one fewer stride than channels.</>],
      ['5-8', 'BasicUNet and SegResNet default to 2 output channels, so set 3.'],
      ['9-10', <><Code>feature_size</Code> must divide by 12. There is no <Code>img_size</Code> in 1.6.1.</>],
      ['all', <>All map (B, 1, ...) to (B, 3, ...); <Code>spatial_dims=2</Code> gives the 2D version.</>],
    ]}
  />
);

const W6_UNetCards: Page = () => (
  <ConceptPage
    {...W6_S2}
    eyebrow="Convolutional U-Nets"
    title="UNet and BasicUNet differ in where they shrink."
    left={
      <CkCard kicker="UNet" title="Residual units, strided down-sampling." h={430}>
        <div style={{ marginTop: 22 }}>
          <Bullets size={28} gap={16} items={['You choose channels and strides.', 'The first convolution of each block has stride 2.', 'Cheap at full size; edges can be coarser.', 'Skips concatenate (SkipConnection).']} />
        </div>
      </CkCard>
    }
    right={
      <CkCard kicker="BasicUNet" title="The classic U-Net layout." accent={C.blue} h={430}>
        <div style={{ marginTop: 22 }}>
          <Bullets size={28} gap={16} items={['Two convolutions per level, five levels.', '32-channel convolutions at full size, at both ends.', 'Max-pooling between levels.', 'Pads odd sizes inside its up-sampling.']} />
        </div>
      </CkCard>
    }
  />
);

const W6_ResSwinCards: Page = () => (
  <ConceptPage
    {...W6_S2}
    eyebrow="Residual and transformer encoders"
    title="SegResNet adds skips, SwinUNETR adds attention."
    left={
      <CkCard kicker="SegResNet" title="Residual blocks with group norm." h={430}>
        <div style={{ marginTop: 22 }}>
          <Bullets size={28} gap={16} items={['A residual block adds input to output.', 'Group norm works with small 3D batches.', 'Skip connections are added, not joined.', 'Small: 1.18 M parameters by default.']} />
        </div>
      </CkCard>
    }
    right={
      <CkCard kicker="SwinUNETR" title="A Swin transformer encoder." accent={C.violet} h={430}>
        <div style={{ marginTop: 22 }}>
          <Bullets size={28} gap={16} items={['Self-attention inside 7 × 7 × 7 windows.', 'Convolutional decoder with skips.', 'Usually starts from pretrained weights.', 'Sizes are multiples of 32, not 32 in every axis.']} />
        </div>
      </CkCard>
    }
  />
);

const W6_AtAGlance: Page = () => (
  <ConceptPage
    {...W6_S2}
    eyebrow="At a glance"
    title="Parameters do not predict memory."
    sub="Measured by the MONAI Core course: the bytes autograd keeps per input voxel in fp32 on the GPU, and the input size rule."
    takeaway="Choose a network by its parameters, its memory use and its input size rule, and pad volumes to a size the network accepts. Parameter count alone predicts neither."
  >
    <DataTable
      columns={['Network', 'Parameters', 'Bytes per voxel', 'Input sizes', 'Skips']}
      widths={['1.1fr', '1fr', '1.1fr', '1.3fr', '1fr']}
      mono={[1, 2]}
      rows={[
        ['UNet', '4.81 M', '179', 'divisible by 16', 'concatenate'],
        ['BasicUNet', '5.75 M', '1,700', 'any (pads inside)', 'concatenate'],
        ['SegResNet', '1.18 M', '504', 'divisible by 8', 'add'],
        ['SwinUNETR', '15.70 M', '3,234', 'divisible by 32, except 32³', 'concatenate'],
      ]}
    />
  </ConceptPage>
);

const W6_PredictSizes: Page = () => (
  <PredictPage
    {...W6_S2}
    question="Which networks fail on 35 × 51 × 35, and how?"
    context={
      <>
        <div>UNet with four strides of 2, BasicUNet, SegResNet with three down-sampling steps, and SwinUNETR, which down-samples five times.</div>
        <div style={{ marginTop: 22 }}>
          hippocampus_001 is 35 × 51 × 35 voxels. Each down-sampling step halves the size, and each skip connection must join features of the same size.
        </div>
      </>
    }
    answer="UNet, SegResNet and SwinUNETR fail; only BasicUNet runs"
    why="BasicUNet pads its decoder features. UNet and SegResNet raise a size-mismatch RuntimeError at a skip; SwinUNETR raises a ValueError asking for multiples of 32. Padded to 64³, all four run."
  />
);

const W6_Divider3: Page = () => (
  <SectionDividerPage
    week={W6_LESSON.week}
    n={3}
    total={W6_SECTIONS.length}
    title={W6_SECTIONS[2]}
    sub="Losses that work when the target is 3% of the volume, and how to test them."
    items={['Dice', 'Soft Dice', 'DiceCELoss', 'DiceFocalLoss', 'TverskyLoss', 'DiceMetric']}
  />
);

W6_Divider3.transition = bloom;

const W6_DicePicture: Page = () => (
  <ConceptPage
    {...W6_S3}
    eyebrow="Overlap"
    title="Dice measures how well two masks overlap."
    split={760}
    gap={90}
    left={<W6_DiceVenn />}
    right={
      <div>
        <div style={{ fontFamily: MONO, fontSize: 36, fontWeight: 600, color: C.ink, lineHeight: 1.5 }}>
          Dice = 2 TP / (2 TP + FP + FN)
        </div>
        <div style={{ marginTop: 26 }}>
          <KV kw={330} k="Perfect match" v="1" />
          <KV kw={330} k="No overlap" v="0" />
          <KV kw={330} k="Background voxels" v="not in the formula" />
        </div>
        <div style={{ marginTop: 30 }}>
          <Callout title="So predicting background everywhere cannot score well on a foreground class." />
        </div>
      </div>
    }
  />
);

const W6_SoftDice: Page = () => (
  <ConceptPage
    {...W6_S3}
    eyebrow="From metric to loss"
    title="Soft Dice turns overlap into a loss."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <CkNum n="01" title="Use probabilities, not masks" body="TP becomes the sum of p × g over voxels, so it has a gradient (Milletari et al. 2016)." />
        <CkNum n="02" title="Loss = 1 - soft Dice" body="DiceLoss averages it over the classes and the batch." />
        <CkNum n="03" title="Smoothing avoids 0 / 0" body="smooth_nr and smooth_dr default to 1e-5." />
      </div>
    }
    right={
      <CkCard kicker="Why not cross-entropy alone?" title="Cross-entropy counts every voxel equally." tone="tint">
        <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.45, color: C.muted }}>
          In the toy volume 96% of the voxels are background, so a per-voxel loss is mostly about background. Cross-entropy still gives smooth gradients early in training, which is why the two are often combined.
        </div>
      </CkCard>
    }
  />
);

const W6_LossFamily: Page = () => (
  <ConceptPage {...W6_S3} eyebrow="monai.losses" title="Each overlap loss adds one idea to Dice." sub="Tversky score = TP / (TP + alpha FP + beta FN); alpha = beta = 0.5 is Dice.">
    <DataTable
      columns={['Loss', 'What it adds', 'Use when']}
      widths={['1fr', '1.5fr', '1.5fr']}
      mono={[0]}
      size={28}
      rows={[
        ['DiceLoss', 'soft Dice only', 'a quick baseline'],
        ['DiceCELoss', 'plus cross-entropy, per voxel', 'the usual default (nnU-Net uses it)'],
        ['DiceFocalLoss', 'plus focal: easy voxels count less', 'many easy voxels, a few hard ones'],
        ['TverskyLoss', 'alpha weights FP, beta weights FN', 'missing tissue is worse: beta > alpha'],
      ]}
    />
    <div style={{ marginTop: 26, fontSize: 28, lineHeight: 1.4, color: C.soft }}>
      <Em>nnU-Net</Em> (Isensee et al. 2021) is a widely used self-configuring segmentation pipeline; it trains with Dice plus cross-entropy.
    </div>
  </ConceptPage>
);

const W6_ThreeArgs: Page = () => (
  <ConceptPage {...W6_S3} eyebrow="Arguments to check" title="Three arguments decide what the loss does." sub="Two defaults are unsafe for integer labels and logits; the third is a choice.">
    <DataTable
      columns={['Argument', 'Default', 'What to set, and why']}
      widths={['1.15fr', '0.75fr', '3fr']}
      mono={[0, 1]}
      size={28}
      rows={[
        ['to_onehot_y', 'False', 'True: the labels are a label map of shape (B, 1, ...)'],
        ['softmax', 'False', 'True: the network gives logits, and Dice needs probabilities'],
        ['include_background', 'True', 'a choice in the loss; False in the metric you report'],
      ]}
    />
    <Callout kicker="Loss or metric" title="Background is 95% of a crop, so it inflates Dice.">
      In DiceCELoss it changes only the Dice part. MONAI's tutorials keep True; nnU-Net leaves it out. In the reported metric, set False.
    </Callout>
  </ConceptPage>
);

const W6_KnownAnswers: Page = () => (
  <ConceptPage
    {...W6_S3}
    eyebrow="Known answers"
    title="Test a loss on predictions you can reason about."
    sub="On the toy volume, logits are +10 for the chosen class and -10 elsewhere. Values from the notebook."
    takeaway="Test a loss with known answers before you train with it, set to_onehot_y, softmax and include_background on purpose, and report Dice without the background class."
  >
    <DataTable
      columns={['Loss', 'Perfect', 'All bg', 'Uniform', 'Misses 256', 'Adds 256']}
      widths={['2.2fr', '1fr', '1fr', '1fr', '1.1fr', '1fr']}
      mono={[1, 2, 3, 4, 5]}
      size={24}
      rows={[
        ['DiceLoss', '0.000', '0.674', '0.808', '0.112', '0.068'],
        ['DiceLoss, no background', '0.000', '1.000', '0.960', '0.167', '0.100'],
        ['DiceCELoss', '0.000', '1.533', '1.907', '0.269', '0.224'],
        ['TverskyLoss a=0.3 b=0.7', '0.000', '0.671', '0.821', '0.138', '0.045'],
      ]}
    />
    <div style={{ marginTop: 26, fontSize: 25, lineHeight: 1.4, color: C.soft }}>
      <Em>Not zero:</Em> an all-background prediction against an all-background label still scores DiceCELoss 0.58.
    </div>
  </ConceptPage>
);

const W6_PredictBackground: Page = () => (
  <PredictPage
    {...W6_S3}
    question="What mean Dice does an all-background prediction get?"
    file={W6_NB(3)}
    size={20}
    code={`
post_pred = AsDiscrete(argmax=True, to_onehot=3)
post_label = AsDiscrete(to_onehot=3)
for include_background in (True, False):
    metric = DiceMetric(include_background=include_background,
                        reduction="mean_batch")
    metric(y_pred=[post_pred(p) for p in decollate_batch(all_bg)],
           y=[post_label(t) for t in decollate_batch(toy_label)])
    per_class = metric.aggregate()
    print(include_background, per_class, per_class.mean())
`}
    context="toy_label is a 32³ label map with background and two classes. all_bg holds logits that predict background at every voxel."
    answer="0.33 with background, 0.00 without"
    why="Per class, 0.98, 0 and 0 with the background, and 0 and 0 without. DiceMetric defaults to include_background=True, so set False and report each class (Metrics Reloaded, 2024)."
  />
);

const W6_Divider4: Page = () => (
  <SectionDividerPage
    week={W6_LESSON.week}
    n={4}
    total={W6_SECTIONS.length}
    title={W6_SECTIONS[3]}
    sub="Measure what fits in 8 GB, and record what does not."
    items={['Activations', 'Patches', 'Batch size', 'AMP', 'Out of memory', 'course_utils.memory']}
  />
);

W6_Divider4.transition = bloom;

const W6_WholeCT: Page = () => (
  <ConceptPage
    {...W6_S4}
    eyebrow="Why patches"
    title="A whole CT needs 24 GB of activations in BasicUNet."
    sub="spleen_10 from MSD Task09, resampled to 1.5 × 1.5 × 2.0 mm. The course capped GPU memory at 8 GB."
    left={
      <div>
        <KV kw={340} k="Stored" v="512 × 512 × 55 at 5 mm" />
        <KV kw={340} k="Resampled" v="334 × 334 × 136" />
        <KV kw={340} k="Voxels" v="15.2 million" />
        <KV kw={340} k="BasicUNet, batch 1" v="24 GB of activations" />
        <KV kw={340} k="SwinUNETR, batch 1" v="46 GB" />
        <KV kw={340} k="UNet, batch 1" v="2.5 GB" />
      </div>
    }
    right={
      <Callout kicker="So" title="Train on patches, predict with a sliding window.">
        RandCropByPosNegLabeld cuts sub-volumes around foreground or background, which also balances the classes. Inference then runs the whole volume in windows.
      </Callout>
    }
  />
);

const W6_MemoryParts: Page = () => (
  <ConceptPage
    {...W6_S4}
    eyebrow="Where memory goes"
    title="Activations take far more GPU memory than weights."
    split={880}
    gap={60}
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
        <CkNum n="01" title="Static: 16 bytes per parameter" body="Weights, gradients, two Adam moments: 0.09 GB for BasicUNet." />
        <CkNum n="02" title="Activations: batch × voxels" body="Kept for the backward pass: 0.8 GB for a 64³ batch of 2." />
        <CkNum n="03" title="Backward pass and spare blocks" body="Real steps reserve 1.6 to 1.9 times the estimate." />
      </div>
    }
    right={<W6_CubeScale />}
  />
);

const W6_SpleenPatch: Page = () => (
  <ConceptPage
    {...W6_S4}
    eyebrow="A patch"
    title="A 96³ patch still holds the spleen."
    sub="96 voxels is 14.4 cm across at 1.5 mm and 19.2 cm along the body at 2 mm."
  >
    <CkShot
      src={W6_imgSpleen}
      w={1500}
      h={542}
      fit="contain"
      dark
      alt="A 96 by 96 by 96 voxel patch around the spleen in three planes, with the spleen label"
      caption="One patch from RandCropByPosNegLabeld(spatial_size=(96, 96, 96), pos=1, neg=0) on spleen_10, spleen in yellow."
    />
  </ConceptPage>
);

const W6_AmpTable: Page = () => (
  <ConceptPage
    {...W6_S4}
    eyebrow="Mixed precision"
    title="AMP halves activations in two of the four networks."
    sub="Bytes autograd keeps per extra input voxel, measured on the GPU by the MONAI Core course."
  >
    <DataTable
      columns={['Network', 'fp32', 'AMP', 'AMP / fp32', 'Why']}
      widths={['1.1fr', '0.8fr', '0.8fr', '0.9fr', '2.2fr']}
      mono={[1, 2, 3]}
      rows={[
        ['UNet', '179', '91', '0.51', 'mostly 16-bit convolutions'],
        ['BasicUNet', '1,700', '869', '0.51', 'mostly 16-bit convolutions'],
        ['SegResNet', '504', '588', '1.17', 'group norm stays 32-bit'],
        ['SwinUNETR', '3,234', '3,016', '0.93', 'norms and softmax stay 32-bit'],
      ]}
    />
    <Callout kicker="In practice" title="Under an 8 GB cap, BasicUNet at batch 2 fits 128³ patches with AMP and 96³ without.">
      The savings differ because, inside torch.autocast, convolutions run in float16 on a GPU (bfloat16 on CPU), while normalization layers stay in float32 and autocast can keep both copies.
    </Callout>
  </ConceptPage>
);

const W6_PredictMemory: Page = () => (
  <PredictPage
    {...W6_S4}
    question="How many GB does batch 2 take at 64³ and 128³?"
    context={
      <>
        <div>BasicUNet keeps about 1,700 bytes per voxel; its static memory is 0.09 GB.</div>
        <div style={{ marginTop: 22 }}>A 64³ patch has 262,144 voxels. The profile allows 8 GB.</div>
      </>
    }
    answer="About 0.9 GB and 6.7 GB, as lower bounds"
    why="2 × 262,144 × 1,700 bytes is 0.83 GB, plus 0.09 static; 128³ has 8 times the voxels. Real steps reserve 1.5 GB at 64³, and 128³ runs out of memory."
  />
);

const W6_MemoryChart: Page = () => (
  <ConceptPage
    {...W6_S4}
    eyebrow="Measured on gpu-8gb"
    title="With AMP, the next patch size up fits in 8 GB."
    sub="BasicUNet at batch size 2: peak reserved memory of three real training steps."
  >
    <CkShot
      src={W6_imgMemory}
      w={1300}
      h={595}
      fit="contain"
      dark
      alt="Peak reserved GPU memory of three BasicUNet training steps at batch size 2 against patch size, fp32 and AMP, with the 8 GB limit"
      caption="BasicUNet, DiceCELoss, Adam and GradScaler under the 8 GB cap, measured with measure_step_gb. The dashed line is the cap; a real card also needs headroom."
    />
  </ConceptPage>
);

const W6_OomCode: Page = () => (
  <ConceptPage
    {...W6_S4}
    eyebrow="course_utils.memory"
    title="Out of memory becomes a value you can compare."
    split={1000}
    gap={60}
    left={
      <CkCodeBlock
        w={1000}
        title={`${W6_NB(4)} (the table's calls)`}
        size={21}
        code={`
mem_net = BasicUNet(spatial_dims=3, in_channels=1,
                    out_channels=2).to(device)   # spleen: 2 classes
estimate_step_gb(mem_net, 128, 2, amp=False)  # 6.73: a lower bound
measure_step_gb(mem_net, 128, 2, amp=False)   # inf: does not fit
measure_step_gb(mem_net, 128, 2, amp=True)    # 6.71 GB reserved
measure_step_gb(mem_net, 128, 2, amp=False, report_oom=True)
# out of memory: the step asked for another 512.00 MB while
# PyTorch held 7.89 GB (6.76 GB of it in live tensors),
# and this process may use 8.00 GB
`}
      />
    }
    right={
      <Bullets
        size={26}
        gap={18}
        items={['The estimate works on CPU; it is a lower bound.', 'The measurement runs 3 real steps and reads reserved memory.', 'It returns inf when they do not fit; the report states the profile cap.']}
      />
    }
    takeaway="In 3D, activations take far more GPU memory than weights. They grow with batch size times the cube of the patch edge, and AMP roughly halves them for many networks, but not all. Pick patch and batch size by measuring a few real training steps under your real limit, then leave some headroom."
  />
);

const W6_Divider5: Page = () => (
  <SectionDividerPage
    week={W6_LESSON.week}
    n={5}
    total={W6_SECTIONS.length}
    title={W6_SECTIONS[4]}
    sub="The full recipe on MSD Task04 Hippocampus, saved for Week 7."
    items={['Case-level split', 'CacheDataset', 'Sanity checks', 'AMP', 'DiceMetric', 'Checkpoint']}
  />
);

W6_Divider5.transition = bloom;

const W6_Recipe: Page = () => (
  <ConceptPage {...W6_S5} eyebrow="Training the hippocampus UNet" title="Eight steps from files to a saved model.">
    <W6_RecipeFlow />
    <Callout title="The course's run reached a mean validation Dice of 0.863 (anterior 0.870, posterior 0.855).">
      The split is by case, so patient overlap cannot be excluded, and the best of 50 epochs was chosen on the same validation cases. Both make the score a little optimistic.
    </Callout>
  </ConceptPage>
);

const W6_SplitPage: Page = () => (
  <ConceptPage
    {...W6_S5}
    eyebrow="Splits"
    title="Split by patient, or say why you cannot."
    left={
      <div>
        <KV kw={330} k="Cases" v="260 labelled crops" />
        <KV kw={330} k="Train / val / test" v="182 / 39 / 39" />
        <KV kw={330} k="partition_dataset" v="shuffle=True, seed=0" />
        <KV kw={330} k="Audit" v="no case in two splits" />
        <KV kw={330} k="Test cases" v="kept for Week 7" />
      </div>
    }
    right={
      <Callout kicker="A stated limitation" title="Task04 has 195 people, probably one crop per side.">
        The release has no patient IDs (Simpson et al. 2019). A validation case whose partner crop is labelled has it in training with probability about 0.70, so possibly most do. We have not measured the effect on Dice.
      </Callout>
    }
  />
);

const W6_PredictInitLoss: Page = () => (
  <PredictPage
    {...W6_S5}
    question="What loss should the untrained UNet give?"
    context={
      <>
        <div>3 classes, 4 training patches of 32³, the DiceCELoss tested earlier.</div>
        <div style={{ marginTop: 22 }}>Hint: compare it with all-zero logits, which give every class the same probability.</div>
      </>
    }
    answer="About 1.9. Measured: 2.14 untrained, 1.91 for all-zero logits."
    why="Cross-entropy of a uniform prediction is ln 3 = 1.10 (Week 5), and the Dice part adds about 0.8. A loss within 30% passes Audit.loss_at_init; then a copy must overfit one batch."
  />
);

const W6_Walk1: Page = () => (
  <CodePage
    {...W6_S5}
    eyebrow="Walkthrough · Train and validate"
    title="Step 1 · Cache the fixed steps, crop at random."
    file={W6_NB(5)}
    hl={[3, 4, 5, 7]}
    steps
    rail={{ id: 'loop', steps: W6_WALK, at: 0 }}
    code={`
PAD_SIZE, PATCH = (48, 64, 48), (32, 32, 32)
prep_steps = list(make_mr_pipeline(spatial_size=PAD_SIZE).transforms)
crop = RandCropByPosNegLabeld(keys, label_key="label",
                              spatial_size=PATCH, pos=1, neg=1,
                              num_samples=pick(profile, gpu=4, cpu=2))
workers = profile.num_workers
train_ds = CacheDataset(train_items, Compose(prep_steps + [crop]),
                        num_workers=workers, progress=False)
val_ds = CacheDataset(val_items, Compose(prep_steps),
                      num_workers=workers, progress=False)
train_loader = DataLoader(train_ds, batch_size=4, shuffle=True,
                          num_workers=workers)
val_loader = DataLoader(val_ds, batch_size=8, num_workers=0)
`}
    explain={[
      ['2', 'Week 2\'s MR pipeline, padding to 48 × 64 × 48, as a flat list of steps.'],
      ['3-5', 'Half the patches centre on hippocampus voxels, half on background.'],
      ['7', 'One flat list, because caching stops at the first random step. A nested Compose caches only file paths.'],
      ['9', 'Validation uses whole padded volumes, no crop.'],
    ]}
  />
);

W6_Walk1.transition = morph;

const W6_Walk2: Page = () => (
  <CodePage
    {...W6_S5}
    eyebrow="Walkthrough · Train and validate"
    title="Step 2 · One epoch on patches, with AMP."
    file={W6_NB(5)}
    hl={[9, 10, 11, 12, 13]}
    steps
    rail={{ id: 'loop', steps: W6_WALK, at: 1 }}
    code={`
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
scaler = torch.amp.GradScaler(device.type, enabled=profile.amp)

def train_epoch():
    model.train()
    losses = []
    for batch in train_loader:
        x, y = batch["image"].to(device), batch["label"].to(device)
        optimizer.zero_grad(set_to_none=True)
        with torch.autocast(device.type, enabled=profile.amp):
            loss = loss_fn(model(x), y)
        scaler.scale(loss).backward()
        scaler.step(optimizer)
        scaler.update()
        losses.append(loss.item())
    return sum(losses) / len(losses)
`}
    explain={[
      ['8', 'A batch of 4 volumes gives 16 patches of 32³ on gpu-8gb.'],
      ['10-11', <>Forward pass in 16-bit where safe; <Code>loss_fn</Code> is DiceCELoss with <Code>to_onehot_y</Code> and <Code>softmax</Code>.</>],
      ['12-14', 'The scaler keeps small 16-bit gradients from underflowing (Week 5).'],
    ]}
  />
);

W6_Walk2.transition = morph;

const W6_Walk3: Page = () => (
  <CodePage
    {...W6_S5}
    eyebrow="Walkthrough · Train and validate"
    title="Step 3 · Validate whole volumes with DiceMetric."
    file={W6_NB(5)}
    hl={[1, 2, 10, 11, 12, 13]}
    steps
    rail={{ id: 'loop', steps: W6_WALK, at: 2 }}
    code={`
dice_metric = DiceMetric(include_background=False,
                         reduction="mean_batch")

def validate():
    model.eval()
    with torch.no_grad():
        for batch in val_loader:
            with torch.autocast(device.type, enabled=profile.amp):
                logits = model(batch["image"].to(device))
            labels = batch["label"].to(device)
            dice_metric(
                y_pred=[post_pred(p) for p in decollate_batch(logits)],
                y=[post_label(t) for t in decollate_batch(labels)])
    anterior, posterior = dice_metric.aggregate().tolist()
    dice_metric.reset()
    return anterior, posterior
`}
    explain={[
      ['1-2', 'Foreground only, one value per class: anterior and posterior.'],
      ['11-13', 'Per item after decollate_batch: argmax and one-hot for the prediction, one-hot for the label.'],
      ['14-15', 'Aggregate over all batches, then reset for the next epoch.'],
    ]}
  />
);

W6_Walk3.transition = morph;

const W6_CurvesPage: Page = () => (
  <ConceptPage
    {...W6_S5}
    eyebrow="Reading the curves"
    title="Loss falls fast, then Dice levels off near 0.86."
    sub="gpu-8gb run: 182 training cases, 50 epochs in about 80 s, peak GPU memory 0.26 GB."
  >
    <CkShot
      src={W6_imgCurves}
      w={1440}
      h={536}
      fit="contain"
      dark
      alt="Training loss and validation Dice per class over 50 epochs"
      caption="History stored in the Week 6 checkpoint. Best mean validation Dice 0.863 at epoch 33: anterior 0.870, posterior 0.855."
    />
  </ConceptPage>
);

const W6_PredictionPage: Page = () => (
  <ConceptPage
    {...W6_S5}
    eyebrow="Look at the prediction"
    title="Look at the prediction as well as its Dice."
    split={820}
    gap={70}
    left={<CkShot src={W6_imgPred} w={820} h={612} fit="contain" dark alt="Ground truth and UNet prediction for hippocampus_264, three planes each, cut through the same voxel" />}
    right={
      <div>
        <KV kw={310} k="Case" v="hippocampus_264" />
        <KV kw={310} k="Dice anterior" v="0.867" />
        <KV kw={310} k="Dice posterior" v="0.836" />
        <KV kw={310} k="Audit" v="same grid, values 0 to 2" />
        <div style={{ marginTop: 32, fontSize: 26, lineHeight: 1.45, color: C.muted }}>
          Both rows cut through the centre of the ground truth. Most disagreement is a voxel or two at the boundary; the predicted outline is smoother. The grey border is the padding.
        </div>
      </div>
    }
  />
);

const W6_SavePage: Page = () => (
  <ConceptPage
    {...W6_S5}
    eyebrow="For Week 7"
    title="Save the model with how it was made."
    split={1010}
    gap={60}
    left={
      <CkCodeBlock
        w={1010}
        title={`${W6_NB(5)} (shortened)`}
        size={21}
        code={`
ckpt_path = data_root() / "checkpoints" / pick(
    profile, gpu="week06_hippocampus_unet.pt",
    cpu="week06_hippocampus_unet_cpu.pt")
ckpt_path.parent.mkdir(parents=True, exist_ok=True)
torch.save({"state_dict": best["state"], "unet_config": UNET_CONFIG,
            "pad_size": PAD_SIZE,
            "preprocessing": [type(t).__name__ for t in prep_steps],
            "splits": splits, "val_dice": best["per_class"],
            "epoch": best["epoch"], "history": history,
            "profile": profile.name,
            "monai_version": monai.__version__}, ckpt_path)
`}
      />
    }
    right={
      <div>
        <KV kw={250} k="Weights" v="best epoch" />
        <KV kw={250} k="Config" v="UNet arguments" />
        <KV kw={250} k="Splits" v="train, val, test IDs" />
        <KV kw={250} k="Check" v="reload, same output" />
      </div>
    }
    takeaway="A trustworthy segmentation run has a split by patient, or by case with the limitation stated; two sanity checks before training; a per-class Dice without background; a look at the prediction; and a checkpoint that records how it was made."
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: From classification to dense prediction
  W6_Divider1: `This section moves from one answer per image to one answer per voxel. We meet label maps and one-hot labels, the encoder-decoder shape, and the class imbalance of real hippocampus data. About 10 minutes for this section.`,
  // Segmentation gives one answer per voxel
  W6_OneAnswerPerVoxel: `In Week 5 a classifier turned a batch of 2D images into one score vector per image. A segmentation network keeps the spatial axes and gives a score vector at every voxel, so the output has the same grid as the input. C counts the classes, and background is one of them.`,
  // Predict: one_hot
  W6_PredictOneHot: `Ask learners to write down the shape before you reveal it. The label map has a single channel of integers; one_hot gives one channel per class, so three channels here, and each voxel is 1 in exactly one of them. Point out how much of the toy volume is background: 31,361 of 32,768 voxels.`,
  // The encoder shrinks, the decoder grows back
  W6_EncoderDecoder: `This is BasicUNet on the toy volume, with the sizes the notebook's hooks printed. The encoder halves the size four times and adds channels, so the deep layers see a large region and learn what is there. The decoder grows the features back to 32 cubed, and the dashed skip connections pass the encoder features at each size to the decoder so the edges stay sharp. UNet and BasicUNet concatenate those features; SegResNet adds them.`,
  // A forward hook prints each block's output
  W6_HooksCode: `A forward hook is a function PyTorch calls with a module's output during the forward pass. We attach one to each named block of BasicUNet and print the shapes, which is where the numbers on the previous page come from. Note line 1: BasicUNet defaults to two output channels, so we set three.`,
  // Each hippocampus part is 2 to 3% of the crop
  W6_ImbalancePage: `MSD Task04 has 260 labelled training MR crops around the hippocampus at 1 millimetre, with label 1 for the anterior part and label 2 for the posterior part. We audit the grid and the label values before using it, as in Weeks 1 and 2. Each part covers only 2 to 3% of the crop. The losses and metrics later in this volume take this class imbalance into account.`,
  // Divider: Segmentation networks in MONAI
  W6_Divider2: `This section compares four MONAI networks that cover the main designs. They share one interface but differ in where they down-sample, how they join skip connections, and which input sizes they accept. About 12 minutes for this section.`,
  // Four networks, one interface
  W6_FourNets: `All four take spatial_dims, in_channels and out_channels, and map a batch of single-channel volumes to three class scores per voxel, one for the background and one for each part of the hippocampus. UNet has no defaults for channels and strides, and it needs one fewer stride than channels. BasicUNet and SegResNet default to two outputs, so set three. SwinUNETR no longer takes img_size in MONAI 1.6.1, so older tutorials that pass it fail, and its feature_size must divide by 12. Setting spatial_dims to 2 builds the same design in 2D.`,
  // UNet and BasicUNet
  W6_UNetCards: `MONAI's UNet puts the stride-2 convolution at the start of each block, so the full-resolution feature maps are few and small. BasicUNet is the classic layout, with two 32-channel convolutions at full resolution at both ends. Of its 1,700 bytes per voxel, 516 come from the first level and 896 from the last. MONAI's UNet ends with an up-sampling layer of only 3 channels, so it keeps about a ninth of BasicUNet's bytes per voxel, as the memory section measures. The trade-off is that UNet runs no feature convolution at full resolution, which is cheap but can give coarser boundaries.`,
  // SegResNet and SwinUNETR
  W6_ResSwinCards: `SegResNet uses residual blocks, which add a block's input to its output, and group normalization, which works with the small batches that fit in memory for 3D volumes. Its skip connections are added, not concatenated. SwinUNETR replaces the convolutional encoder with a Swin transformer that attends within 7 by 7 by 7 windows; it has far more parameters and usually starts from pretrained weights. Its input sizes must be multiples of 32, but not 32 in every axis. A 32 cubed input fails in training and in evaluation, although the docstring lists it as valid, and that matters for sliding windows in Week 7.`,
  // Parameters do not predict memory
  W6_AtAGlance: `Read the table across. UNet and BasicUNet have similar parameter counts, yet BasicUNet keeps about nine times the bytes per voxel. It runs two 32-channel convolutions at full resolution at both ends, while MONAI's UNet down-samples in its first convolution, which is cheap but can give coarser boundaries.

Input size rules differ too. On hippocampus_001, which is 35 by 51 by 35 voxels, only BasicUNet runs, because it pads inside. UNet and SegResNet raise a size-mismatch RuntimeError at a skip connection, and SwinUNETR raises a ValueError asking for multiples of 32. Padding to 64 cubed with SpatialPadd makes all four run. So choose a network on all three columns, and pad volumes to a size it accepts.`,
  // Predict: which networks fail on 35 x 51 x 35
  W6_PredictSizes: `Give learners a moment to decide for each network, and to guess the kind of error. Only BasicUNet runs, because its up-sampling blocks pad to match. UNet and SegResNet fail at a skip connection with a size mismatch, which is the error learners will meet most, and SwinUNETR checks its input and asks for multiples of 32. Padding with SpatialPadd to 64 cubed makes all four run.`,
  // Divider: Losses and metrics for overlap
  W6_Divider3: `This section is about losses that still work when the structure is a few percent of the volume, and about testing a loss before trusting it. We also separate the loss you train with from the metric you report. About 14 minutes for this section.`,
  // Dice measures how well two masks overlap
  W6_DicePicture: `Dice compares a prediction with the ground truth. It is twice the overlap divided by the total size of both. Written in counts it is 2 TP over 2 TP plus FP plus FN, where TP are correctly marked voxels, FP marked but wrong, and FN missed. The background count does not appear, which is why Dice suits small structures.`,
  // Soft Dice turns overlap into a loss
  W6_SoftDice: `To train with Dice we need a gradient, so the loss uses probabilities instead of hard masks. That is soft Dice, from the V-Net paper. DiceLoss is 1 minus soft Dice, averaged over classes, with small smoothing terms to avoid dividing zero by zero. Cross-entropy counts every voxel equally, which is mostly background here, but it gives smooth gradients early, so the two are often combined.`,
  // Each overlap loss adds one idea to Dice
  W6_LossFamily: `DiceLoss is one minus soft Dice. Soft Dice computes the overlap from probabilities instead of hard masks, so the loss has a gradient, as in the V-Net paper by Milletari and colleagues. DiceCELoss adds cross-entropy, which gives smooth gradients early in training, and it's the usual default. nnU-Net, a widely used self-configuring segmentation pipeline, trains with Dice plus cross-entropy. DiceFocalLoss replaces the cross-entropy with a focal term that down-weights voxels the model already gets right. TverskyLoss weights false positives by alpha and false negatives by beta. With beta above alpha, missing tissue costs more than marking too much.`,
  // Three arguments decide what the loss does
  W6_ThreeArgs: `DiceLoss, DiceCELoss, DiceFocalLoss and TverskyLoss all default to to_onehot_y False, softmax False and include_background True. Set to_onehot_y and softmax to True for integer label maps and logits. If you forget to_onehot_y, the loss raises an AssertionError because the shapes differ. include_background is a choice in the loss. In DiceCELoss it changes only the Dice part. MONAI's tutorials keep it True, and nnU-Net leaves the background out. In the metric you report it must be False, as the next slide shows.`,
  // Test a loss on predictions you can reason about
  W6_KnownAnswers: `These are the notebook's known answers on the toy volume. Every loss is near zero for the perfect prediction, and dropping the background turns the all-background score into 1.0, the right score for a prediction that finds nothing. Missing 256 voxels costs more than adding 256 under Dice, and Tversky with beta 0.7 widens that gap to about three times. A loss must also depend on the label, so the notebook checks that the perfect prediction scores badly against a different label. With the default batch=False, a class missing from a patch's label keeps a soft Dice loss near 0.87 even when the prediction is right, so expect a floor above zero and NaN from DiceMetric for that class.`,
  // Predict: an all-background prediction's Dice
  W6_PredictBackground: `toy_label is a small toy label map with background and two classes, and all_bg holds logits that predict background at every voxel. Ask for both numbers before revealing them.

With reduction mean_batch, DiceMetric returns one Dice per class, and the last line also prints their mean. With the background included, a model that finds nothing gets a mean of 0.33, because the background Dice of 0.98 sits next to two zeros. Without the background, both classes score 0. DiceMetric defaults to include_background True, so set it to False and report each class, as the Metrics Reloaded recommendations advise.`,
  // Divider: Patches, batch size and GPU memory
  W6_Divider4: `This section is about GPU memory, the resource 3D segmentation runs out of first. We count what a training step keeps, measure it under the 8 GB cap, and record what does not fit. About 14 minutes for this section.`,
  // A whole CT needs 24 GB of activations in BasicUNet
  W6_WholeCT: `This is why 3D training uses patches. The course measured its numbers under an 8 GB GPU memory cap, the smallest GPU it supports. One spleen CT from MSD Task09, resampled to 1.5 by 1.5 by 2 millimetres, has 15.2 million voxels. At BasicUNet's 1,700 bytes per voxel from the previous table, that is 24 GB of activations for a single volume, and 46 GB for SwinUNETR. The lean UNet needs 2.5 GB, about a tenth of that, but BasicUNet and SwinUNETR don't fit in 8 GB. So training uses patches cut with RandCropByPosNegLabeld, which also balances foreground and background, and inference runs the whole volume in windows.`,
  // Activations take far more GPU memory than weights
  W6_MemoryParts: `Training memory has three parts. Weights, gradients and the two Adam moments cost 16 bytes per parameter, under 0.1 GB for BasicUNet. Activations are the tensors autograd keeps for the backward pass, and they scale with batch size times voxels, so doubling the patch edge multiplies them by eight. The backward pass adds activation gradients and temporary buffers, and the allocator keeps spare blocks, so real training steps reserve 1.6 to 1.9 times the estimate. Treat the estimate as a lower bound, measure a few real steps, and leave headroom for the CUDA context and other programs on the card.`,
  // A 96 cubed patch still holds the spleen
  W6_SpleenPatch: `This is one 96 cubed patch from the resampled spleen CT. At 1.5 millimetres in-plane and 2 millimetres along the body, it spans 14 by 14 by 19 centimetres, which covers most of the spleen and its neighbours. Patch size is a trade-off between this context and memory.`,
  // AMP halves activations in two of the four networks
  W6_AmpTable: `Inside torch.autocast most convolutions run in 16-bit floats, so their activations take 2 bytes instead of 4. On the GPU that halves the bytes per voxel for UNet and BasicUNet, from 1,700 to 869 for BasicUNet. SwinUNETR saves about 7%, and SegResNet grows, because their normalization layers stay in 32-bit and autocast keeps both copies. Each figure is the slope between two patch sizes, so constant costs drop out.

The course measured real training steps of BasicUNet at batch size 2 under the 8 GB cap, at 64, 96, 128 and 160 cubed. In 32-bit the largest that fit was 96 cubed, and with AMP it was 128 cubed. Measure your own network on your own card, and leave headroom.`,
  // Predict: memory at 64 and 128 cubed
  W6_PredictMemory: `Let learners do the arithmetic from the bytes per voxel. Batch 2 at 64 cubed is about 0.8 GB of activations plus 0.09 GB static, and 128 cubed is eight times the voxels, about 6.7 GB. Those are lower bounds. Three real steps reserve 1.5 GB at 64 cubed, and 128 cubed in fp32 runs out of memory under the 8 GB cap.`,
  // AMP buys one patch size under 8 GB
  W6_MemoryChart: `Each point is the peak reserved memory of three real training steps of BasicUNet at batch size 2, with Adam and a GradScaler, under the gpu-8gb cap; the crosses are out of memory. The dashed line is the cap. A real card also holds the CUDA context and maybe other programs, so a step that just fits under the cap is too close; how much headroom to keep is a decision you make in Exercise 3. With AMP the largest patch that fits goes up one size: 96 cubed in fp32 and 128 cubed with AMP stay under the cap. Batch size 1 is left for Exercise 3, and on another GPU the answers can move by a step, so the audit measures yours.`,
  // Out of memory is a result, not a crash
  W6_OomCode: `The notebook's helpers live in course_utils.memory. estimate_step_gb counts what autograd keeps and works on a CPU, but it is a lower bound. measure_step_gb runs three real training steps and reads the memory PyTorch reserves, which is what the cap limits; it returns infinity when they do not fit, so "out of memory" becomes a value you can compare. With report_oom it says what the step asked for, how much PyTorch held, and the profile's 8 GB cap, not the whole card.`,
  // Divider: Training and validating a 3D UNet
  W6_Divider5: `This section puts everything together on the hippocampus data and saves the model for Week 7. The loop is the Week 5 loop with patches, AMP and a per-class Dice. About 15 minutes for this section.`,
  // Eight steps from files to a saved model
  W6_Recipe: `This is the course's training recipe for the hippocampus UNet. Split first, by case, into 182, 39 and 39. Task04 has no patient IDs and probably holds one crop per side for each person, so some validation cases may share a person with training. Cache the deterministic steps once. Keep the transform list flat, because CacheDataset stops caching at the first random step and counts a nested Compose as random. Then crop 32-cubed patches at random every epoch, half centred on the hippocampus.

Step 4 runs two sanity checks before any real training. The untrained loss should be close to the loss of all-zero logits, 2.14 against 1.91 here, and a fresh copy of the model must overfit one batch. Then train with DiceCELoss and AMP, validate whole volumes with DiceMetric without the background, look at a prediction, and save the weights with the network arguments, the preprocessing and the split IDs.

The run reached a mean validation Dice of 0.863. The course chose that epoch on the same validation cases, and the split can't exclude patient overlap, so the figure is a little optimistic.`,
  // Split by patient, or say why you cannot
  W6_SplitPage: `Split by patient whenever patient IDs exist; Task04 does not have them. Its 260 labelled and 130 unlabelled crops make 390, twice the 195 people of the study, and the dataset describes left and right hippocampus, so most likely each person gave one crop per side. With a random split, a validation case whose partner crop is labelled has that partner in training with a probability of about 0.70, so possibly most validation cases share a person with training. We split the 260 labelled cases 182, 39 and 39, audit that no case is in two splits, and state the leak instead of claiming a patient-level split, without measuring its effect on Dice. The 39 test cases stay untouched for Week 7.`,
  // Predict: loss at initialisation
  W6_PredictInitLoss: `Week 5 checked that an untrained classifier's cross-entropy is ln of C. Here we generalize it. We compute the loss of all-zero logits, which predict equal probabilities, and compare. The course measured 1.91 for the all-zero logits and 2.14 for the untrained UNet, within the 30% tolerance. The second check is that a fresh copy can overfit one batch.`,
  // Walkthrough step 1: cache, then crop
  W6_Walk1: `The pipeline is Week 2's MR pipeline from course_utils.pipelines, padding to 48 by 64 by 48, then a random crop of 32 cubed patches, half centred on the hippocampus. CacheDataset caches everything before the first random transform, so the list must be flat. The course authors checked in MONAI 1.6.1 that a nested Compose leaves only file paths in the cache, so every epoch would reload every file.`,
  // Walkthrough step 2: one epoch
  W6_Walk2: `This is the Week 5 training loop with AMP. The forward pass runs under autocast, and the GradScaler scales the loss so small 16-bit gradients do not underflow before the optimizer step. On gpu-8gb one epoch over 182 cases takes under two seconds on the course machine.`,
  // Walkthrough step 3: validate
  W6_Walk3: `Validation runs whole padded volumes through the model and accumulates DiceMetric over all batches. The loop turns each prediction into a one-hot mask after decollate_batch, and the metric leaves out the background and reports anterior and posterior separately. We keep the weights from the epoch with the best mean validation Dice.`,
  // Loss falls fast, then Dice levels off near 0.86
  W6_CurvesPage: `The training loss falls most in the first five epochs and then slowly. Validation Dice rises with it and levels off near 0.86 for both classes; the noise comes from different random patches each epoch. The best epoch is 33, with a mean validation Dice of 0.863, which is a little optimistic because we chose that epoch on the validation set.`,
  // Numbers are not enough: look at the output
  W6_PredictionPage: `Both rows cut through the same voxel, the centre of the ground truth. The prediction follows the shape and splits anterior from posterior at about the same place; most disagreement is a voxel or two at the boundary, and the predicted outline is smoother than the hand-drawn one. The audit checks that the prediction is on the image grid and holds only the labels 0, 1 and 2.`,
  // Save the model with how it was made
  W6_SavePage: `A checkpoint is more useful when it says how we made the model: the UNet arguments, the preprocessing, the case IDs of each split, and the training history. The cpu profile writes its own file so a quick CPU run never replaces a GPU-trained model. The notebook loads the file back and checks that it gives the same prediction.`,
};
// </notes>
