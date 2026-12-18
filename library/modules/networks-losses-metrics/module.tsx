/**
 * Module networks-losses-metrics: Networks, losses, metrics and the training loop
 *
 * Copied from the MONAI Core course, week 5 sections 1-4 (pages 3-36), commit 9083afd by tools/import_course.py. Week names carry the `W5_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W5_imgAmp from '@assets/course/w05/amp_compare.png';
import W5_imgAugmented from '@assets/course/w05/augmented.png';
import W5_imgClasses from '@assets/course/w05/mednist_classes.png';
import W5_imgFocal from '@assets/course/w05/focal_vs_ce.png';
import W5_imgOverfit from '@assets/course/w05/overfit_curve.png';

const W5_S1 = sectionChrome(W5_LESSON.week, 1, W5_SECTIONS[0]);

const W5_S2 = sectionChrome(W5_LESSON.week, 2, W5_SECTIONS[1]);

const W5_S3 = sectionChrome(W5_LESSON.week, 3, W5_SECTIONS[2]);

const W5_S4 = sectionChrome(W5_LESSON.week, 4, W5_SECTIONS[3]);

const W5_fadeIn = (d: number) => ({ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: `${d}ms` });

/** One square of a kernel drawing. */
const W5_Cell = ({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) => (
  <rect x={x} y={y} width={s} height={s} fill={fill} stroke={C.blue} strokeWidth={2} />
);

/** A 3 x 3 kernel and a 3 x 3 x 3 kernel (820 x 470). */
const W5_KernelDiagram = () => {
  const s = 62;
  const flat = (x0: number, y0: number, fill: string) => (
    <g>
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <W5_Cell x={x0} y={y0 + r * s} s={s} fill={fill} />
          <W5_Cell x={x0 + s} y={y0 + r * s} s={s} fill={fill} />
          <W5_Cell x={x0 + 2 * s} y={y0 + r * s} s={s} fill={fill} />
        </g>
      ))}
    </g>
  );
  return (
    <svg width={820} height={470} viewBox="0 0 820 470" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={W5_fadeIn(150)}>
        {flat(40, 110, C.light)}
        <text x={133} y={70} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.ink}>
          spatial_dims=2
        </text>
        <text x={133} y={360} textAnchor="middle" fontSize={24} fontFamily={MONO} fill={C.ink}>
          Conv2d, 3 × 3
        </text>
        <text x={133} y={396} textAnchor="middle" fontSize={22} fill={C.muted}>
          9 weights per kernel
        </text>
      </g>
      <g className="mc-a" style={W5_fadeIn(550)}>
        {flat(560, 150, '#CFE8EF')}
        {flat(530, 130, '#DDEFF4')}
        {flat(500, 110, C.light)}
        <text x={623} y={70} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.ink}>
          spatial_dims=3
        </text>
        <text x={623} y={400} textAnchor="middle" fontSize={24} fontFamily={MONO} fill={C.ink}>
          Conv3d, 3 × 3 × 3
        </text>
        <text x={623} y={436} textAnchor="middle" fontSize={22} fill={C.muted}>
          27 weights per kernel
        </text>
        <SvgArrow x1={280} y1={203} x2={470} y2={203} color={C.tealText} />
      </g>
    </svg>
  );
};

/** Training images per class in the imbalanced set (780 x 420). */
const W5_ImbalanceBars = () => {
  const names = ['AbdomenCT', 'BreastMRI', 'CXR', 'ChestCT', 'Hand', 'HeadCT'];
  const h = (n: number) => (n / 1000) * 300;
  return (
    <svg width={780} height={430} viewBox="0 0 780 430" aria-hidden style={{ display: 'block' }}>
      <line x1={20} y1={340} x2={760} y2={340} stroke={C.rule} strokeWidth={2} />
      {names.map((name, i) => {
        const n = name === 'ChestCT' ? 10 : 1000;
        const x = 30 + i * 124;
        return (
          <g key={name} className="mc-a" style={W5_fadeIn(120 + i * 90)}>
            <rect x={x} y={340 - h(n) - 2} width={96} height={h(n) + 2} rx={4} fill={name === 'ChestCT' ? C.coral : C.blue} />
            <text x={x + 48} y={340 - h(n) - 16} textAnchor="middle" fontSize={22} fontFamily={MONO} fill={C.ink}>
              {n.toLocaleString('en')}
            </text>
            <text x={x + 48} y={378} textAnchor="middle" fontSize={19} fill={C.muted}>
              {name}
            </text>
          </g>
        );
      })}
      <text x={20} y={420} fontSize={20} fill={C.muted}>
        training images per class, GPU profiles (cpu: 500 and 5)
      </text>
    </svg>
  );
};

/** One-vs-rest counts for class c (780 x 470). */
const W5_OneVsRest = () => (
  <svg width={780} height={470} viewBox="0 0 780 470" aria-hidden style={{ display: 'block' }}>
    <text x={470} y={34} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.tealText} letterSpacing="0.1em">
      PREDICTED
    </text>
    <text x={350} y={74} textAnchor="middle" fontSize={22} fill={C.muted}>
      class c
    </text>
    <text x={600} y={74} textAnchor="middle" fontSize={22} fill={C.muted}>
      another class
    </text>
    <text x={110} y={168} textAnchor="middle" fontSize={22} fill={C.muted}>
      truly c
    </text>
    <text x={110} y={338} textAnchor="middle" fontSize={22} fill={C.muted}>
      truly other
    </text>
    <g className="mc-a" style={W5_fadeIn(150)}>
      <SvgNode x={230} y={92} w={240} h={150} title="TP" sub="found" tone="teal" />
      <SvgNode x={480} y={92} w={240} h={150} title="FN" sub="missed" tone="white" />
      <SvgNode x={230} y={262} w={240} h={150} title="FP" sub="false alarm" tone="white" />
      <SvgNode x={480} y={262} w={240} h={150} title="TN" sub="rightly not c" tone="tint" />
    </g>
    <text x={475} y={456} textAnchor="middle" fontSize={21} fill={C.muted}>
      one class at a time: c against all the others
    </text>
  </svg>
);

/** The post-transform chain from a batch of logits to the two metrics (1680 x 470). */
const W5_PostChain = () => (
  <svg width={1680} height={470} viewBox="0 0 1680 470" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W5_fadeIn(100)}>
      <SvgNode x={0} y={40} w={300} h={110} title="(B, 6) logits" sub="one batch" tone="navy" mono />
      <SvgArrow x1={304} y1={95} x2={386} y2={95} />
      <SvgNode x={390} y={40} w={330} h={110} title="decollate_batch" sub="B tensors of shape (6,)" tone="tint" mono />
      <SvgArrow x1={724} y1={95} x2={806} y2={95} />
    </g>
    <g className="mc-a" style={W5_fadeIn(400)}>
      <SvgNode x={810} y={40} w={420} h={110} title="Activations(softmax=True)" sub="probabilities per case" mono />
      <SvgArrow x1={1234} y1={95} x2={1306} y2={95} />
      <SvgNode x={1310} y={40} w={370} h={110} title="ROCAUCMetric" sub="needs scores" tone="blue" mono />
      <SvgArrow x1={1020} y1={154} x2={1020} y2={206} />
      <SvgNode x={810} y={210} w={420} h={110} title="AsDiscrete(argmax=True," sub="to_onehot=6): a decision" mono />
      <SvgArrow x1={1234} y1={265} x2={1306} y2={265} />
      <SvgNode x={1310} y={210} w={370} h={110} title="ConfusionMatrixMetric" sub="needs one-hot decisions" tone="blue" mono />
    </g>
    <g className="mc-a" style={W5_fadeIn(700)}>
      <SvgNode x={0} y={350} w={300} h={110} title="(B,) labels" sub="class numbers" tone="navy" mono />
      <SvgArrow x1={304} y1={405} x2={386} y2={405} />
      <SvgNode x={390} y={350} w={420} h={110} title="AsDiscrete(to_onehot=6)" sub="one-hot labels: y for both" mono />
      <path d="M814 405 H1495 V324" fill="none" stroke={C.dim} strokeWidth={3} />
      <SvgArrow x1={1495} y1={340} x2={1495} y2={324} />
    </g>
  </svg>
);

/** The seven steps of the loop, two rows (1680 x 420). */
const W5_LoopSteps = () => {
  const steps: [string, string][] = [
    ['1 · Seed', 'set_determinism'],
    ['2 · Data', 'augment training only'],
    ['3 · Model', 'loss, optimizer, scaler'],
    ['4 · Check', 'loss at init, overfit'],
    ['5 · Epochs', 'train, then validate'],
    ['6 · Test once', 'best weights'],
    ['7 · Save', 'weights and how'],
  ];
  const pos = (i: number) => ({ x: (i % 4) * 440, y: i < 4 ? 30 : 270 });
  return (
    <svg width={1680} height={480} viewBox="0 0 1680 480" aria-hidden style={{ display: 'block' }}>
      {steps.map(([t, s], i) => {
        const { x, y } = pos(i);
        return (
          <g key={t} className="mc-a" style={W5_fadeIn(100 + i * 120)}>
            <SvgNode x={x} y={y} w={360} h={120} title={t} sub={s} tone={i === 3 ? 'teal' : i === 6 ? 'navy' : 'tint'} />
            {i % 4 !== 3 && i !== 6 && <SvgArrow x1={x + 364} y1={y + 60} x2={x + 436} y2={y + 60} />}
          </g>
        );
      })}
      <path d="M1500 154 V212 H180 V262" fill="none" stroke={C.dim} strokeWidth={3} />
      <SvgArrow x1={180} y1={240} x2={180} y2={266} />
      <path d="M90 392 C90 440, 270 440, 270 400" fill="none" stroke={C.tealText} strokeWidth={3} strokeDasharray="8 8" />
      <SvgArrow x1={270} y1={410} x2={270} y2={394} color={C.tealText} />
      <text x={0} y={462} fontSize={21} fill={C.tealText}>
        repeat: train_one_epoch, then evaluate; keep the best weights
      </text>
    </svg>
  );
};

const W5_Divider1: Page = () => (
  <SectionDividerPage
    week={W5_LESSON.week}
    n={1}
    total={W5_SECTIONS.length}
    title={W5_SECTIONS[0]}
    sub="Ready-made architectures as nn.Modules, and the three arguments you set yourself."
    items={['MedNIST', 'ImageDataset', 'DenseNet121', 'spatial_dims', 'ResNet', 'EfficientNetBN']}
  />
);

W5_Divider1.transition = bloom;

const W5_MedNistPage: Page = () => (
  <ConceptPage {...W5_S1} eyebrow="The data" title="MedNIST has six classes, split per class." sub="64 × 64 grayscale JPEGs, about 59,000 in all. We use a few thousand, the same number per class.">
    <CkShot src={W5_imgClasses} w={1680} h={330} fit="contain" dark alt="One MedNIST test image per class: AbdomenCT, BreastMRI, CXR, ChestCT, Hand and HeadCT" />
    <div style={{ display: 'flex', gap: 80 }}>
      <div style={{ width: 800 }}>
        <KV kw={340} k="Train / val / test" v="1,000 / 200 / 200 per class" />
        <KV kw={340} k="cpu profile" v="500 / 100 / 200 per class" />
      </div>
      <div style={{ width: 800 }}>
        <Callout kicker="Data card" title="Shuffle, then hash the pixels.">
          A pixel hash skips blank frames and exact copies. It is still a split by image: 3% of test images have a near-copy in training.
        </Callout>
      </div>
    </div>
  </ConceptPage>
);

const W5_ImageDatasetCode: Page = () => (
  <CodePage
    {...W5_S1}
    eyebrow="monai.data.ImageDataset"
    title="ImageDataset pairs image files with labels."
    file={W5_NB(1)}
    hl={[1, 5, 6, 7]}
    code={`
eval_tf = Compose([EnsureChannelFirst(), ScaleIntensity()])

def image_set(part, transform):
    """An ImageDataset of (image, label) pairs for one split."""
    files = [it["image"] for it in part]
    labels = [it["label"] for it in part]
    return ImageDataset(files, labels=labels, transform=transform)

show_set = image_set(first, eval_tf)
x6 = torch.stack([show_set[i][0] for i in range(6)])
print(tuple(x6.shape), x6.dtype)
# (6, 1, 64, 64) torch.float32
`}
    explain={[
      ['1', <>An <Em>array</Em> transform: one image in, one image out (Week 2).</>],
      ['5-7', <>ImageDataset loads each item with <Code>LoadImage</Code>, transforms it, and returns <Code>(image, label)</Code>.</>],
      ['1', <><Code>ScaleIntensity</Code> rescales each image to [0, 1], image by image.</>],
      ['10-12', 'A channel axis appears: (64, 64) becomes (1, 64, 64).'],
    ]}
    note="Shortened from the notebook, without the split code."
  />
);

const W5_ModulePage: Page = () => (
  <CodePage
    {...W5_S1}
    eyebrow="monai.networks.nets"
    title="A MONAI network is an nn.Module."
    file={W5_NB(1)}
    hl={[4]}
    code={`
def n_params(model):
    return sum(p.numel() for p in model.parameters())

net = DenseNet121(spatial_dims=2, in_channels=1, out_channels=6)
net.eval()
with torch.no_grad():
    logits6 = net(x6)
print(isinstance(net, nn.Module), tuple(logits6.shape))
print(f"{n_params(net) / 1e6:.2f} M parameters")
print([round(v, 2) for v in logits6[0].tolist()])

# True (6, 6)
# 6.95 M parameters
# [0.11, 0.02, -0.06, -0.09, 0.09, -0.15]
`}
    explain={[
      ['4', <>Three arguments with no default: <Code>spatial_dims</Code>, <Code>in_channels</Code>, <Code>out_channels</Code>.</>],
      ['5', <><Code>eval()</Code>: DenseNet121 has batch normalization, which behaves differently in training.</>],
      ['8, 12', 'Everything from Week 0 applies: parameters, train(), eval(), state_dict().'],
      ['14', <>One row per image, one <Em>logit</Em> per class: raw scores, any real number.</>],
    ]}
  />
);

const W5_SpatialDimsPage: Page = () => (
  <ConceptPage
    {...W5_S1}
    eyebrow="spatial_dims"
    title="spatial_dims picks the building blocks."
    sub="The same design, built from 2D or 3D convolutions, pooling and batch normalization."
    split={820}
    left={<W5_KernelDiagram />}
    right={
      <div>
        <DataTable
          columns={['Argument', 'MedNIST']}
          widths={['1.4fr', '1fr']}
          mono={[0]}
          rows={[
            ['spatial_dims', '2 (3 for volumes)'],
            ['in_channels', '1 (grayscale)'],
            ['out_channels', '6 (one per class)'],
          ]}
        />
        <div style={{ marginTop: 30, fontSize: 28, lineHeight: 1.45, color: C.soft }}>
          The layers and how they connect stay the same; only the kernels gain an axis.
        </div>
      </div>
    }
  />
);

const W5_PredictParams: Page = () => (
  <PredictPage
    {...W5_S1}
    question="Does 3D give more, fewer or the same parameters?"
    file={W5_NB(1)}
    code={`
net3d = DenseNet121(spatial_dims=3, in_channels=1,
                    out_channels=6)
print(f"2D: {n_params(net) / 1e6:.2f} M parameters   "
      f"3D: {n_params(net3d) / 1e6:.2f} M")
`}
    context="The 2D DenseNet121 for MedNIST has 6.95 M parameters. Only spatial_dims changes."
    answer="More: 6.95 M in 2D, 11.25 M in 3D"
    why="Each 3 × 3 kernel becomes 3 × 3 × 3 (27 weights instead of 9). The 1 × 1 convolutions and the final linear layer do not grow, so the total grows by less than three times."
  />
);

const W5_VolumePage: Page = () => (
  <CodePage
    {...W5_S1}
    eyebrow="From 2D to 3D"
    title="The same class runs on a hippocampus volume."
    file={W5_NB(1)}
    hl={[4, 6]}
    code={`
hippo_items = sorted(decathlon_datalist("msd_task04_hippocampus"),
                     key=lambda d: case_id(d["image"]))
load = Compose([LoadImage(image_only=True), EnsureChannelFirst()])
volume = load(hippo_items[0]["image"])
net3d_2 = DenseNet121(spatial_dims=3, in_channels=1,
                      out_channels=2).eval()
with torch.no_grad():
    out3d = net3d_2(volume.unsqueeze(0))   # (1, 1, 35, 51, 35)
print(tuple(volume.shape), "->", tuple(out3d.shape))

# (1, 35, 51, 35) -> (1, 2)
`}
    explain={[
      ['3-4', 'hippocampus_001, the MR crop from Weeks 1 to 4.'],
      ['5-6', 'A 3D DenseNet121 with two outputs. It is untrained; the point is that it runs.'],
      ['8', 'Add a batch axis: (1, 1, 35, 51, 35).'],
      ['11', <>An <Em>adaptive pooling</Em> layer at the end averages any spatial size to one value per feature map.</>],
    ]}
    note="MONAI's docstring warns that the 3D DenseNet is not deterministic on a GPU."
  />
);

const W5_FamiliesPage: Page = () => (
  <ConceptPage {...W5_S1} eyebrow="Three families" title="Three families, and defaults to watch for." sub="Read the signature before you build one; two have surprising defaults.">
    <DataTable
      columns={['Network', 'Idea', 'Dims', 'Inputs', 'Outputs', 'Weights']}
      widths={['1.25fr', '1.6fr', '1.05fr', '1.15fr', '1.15fr', '1.1fr']}
      mono={[0, 2, 3, 4, 5]}
      size={26}
      rows={[
        ['DenseNet121', 'dense connections inside blocks', 'required', 'required', 'required', 'random'],
        ['ResNet', 'residual blocks: input added to output', '3', '3', '400', 'random'],
        ['EfficientNetBN', 'depth, width and size scaled together', '2', '3', '1000', 'pretrained (2D)'],
      ]}
    />
    <div style={{ display: 'flex', gap: 48 }}>
      <CkCard kicker="ResNet" title="Defaults from 3D video models." h={210}>
        <div style={{ marginTop: 10, fontSize: 28, lineHeight: 1.4, color: C.muted }}>Hara et al. 2018. Set spatial_dims, n_input_channels and num_classes yourself.</div>
      </CkCard>
      <CkCard kicker="EfficientNetBN" title="Downloads ImageNet weights." accent={C.coral} h={210}>
        <div style={{ marginTop: 10, fontSize: 28, lineHeight: 1.4, color: C.muted }}>In 2D. Layers whose shape differs keep random weights, without a warning. Pass pretrained=False.</div>
      </CkCard>
    </div>
  </ConceptPage>
);

const W5_DefaultsPage: Page = () => (
  <ConceptPage
    {...W5_S1}
    eyebrow="Surprising defaults"
    title="ResNet with only its architecture set."
    split={1000}
    gap={60}
    left={
      <CkCodeBlock
        w={1000}
        title={W5_NB(1)}
        size={22}
        code={`
resnet_default = ResNet(block="basic", layers=[2, 2, 2, 2],
                        block_inplanes=[64, 128, 256, 512])
print(resnet_default.conv1, resnet_default.fc, sep="\\n")
try:
    resnet_default.eval()(x6)
except RuntimeError as err:
    print("RuntimeError:", str(err)[:100])
# Conv3d(3, 64, kernel_size=(7, 7, 7), ...)
# Linear(in_features=512, out_features=400, bias=True), RuntimeError
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkNum n="01" title="ResNet-18" body="block='basic', layers [2, 2, 2, 2], widths 64 to 512." />
        <CkNum n="02" title="3D, 3 channels, 400 classes" body="The defaults, not MedNIST's." />
        <CkNum n="03" title="This one fails loudly" body="A wrong class count that runs fails silently." />
      </div>
    }
    takeaway="A MONAI network is an nn.Module with three arguments you must set yourself: spatial_dims, the number of input channels and the number of outputs. Read the defaults of every other argument before you rely on them."
  />
);

const W5_Divider2: Page = () => (
  <SectionDividerPage
    week={W5_LESSON.week}
    n={2}
    total={W5_SECTIONS.length}
    title={W5_SECTIONS[1]}
    sub="The loss at initialisation, class weights, and focal loss in MONAI."
    items={['Cross-entropy', 'ln C', 'Class weights', 'FocalLoss', 'use_softmax']}
  />
);

W5_Divider2.transition = bloom;

const W5_CrossEntropyPage: Page = () => (
  <ConceptPage
    {...W5_S2}
    eyebrow="Cross-entropy"
    title="An untrained model should start near ln C."
    sub="A softmax turns logits into probabilities; the loss is minus the log of the true class's."
    left={
      <div>
        <div style={{ fontFamily: MONO, fontSize: 34, fontWeight: 600, color: C.ink, lineHeight: 1.6 }}>CE = -log p_true</div>
        <div style={{ fontFamily: MONO, fontSize: 28, color: C.soft, lineHeight: 1.6 }}>p_c = exp(z_c) / sum_k exp(z_k)</div>
        <div style={{ marginTop: 28, fontSize: 27, lineHeight: 1.45, color: C.soft }}>
          <Code>nn.CrossEntropyLoss</Code> takes the logits and the class numbers and does both steps itself (Week 0).
        </div>
      </div>
    }
    right={
      <CkCard kicker="Measured in the notebook" title="Six images, six classes.">
        <div style={{ marginTop: 16 }}>
          <KV kw={380} k="untrained DenseNet121" v="1.813" />
          <KV kw={380} k="all-zero logits" v="1.792" />
          <KV kw={380} k="ln 6" v="1.792" />
        </div>
        <div style={{ marginTop: 16, fontSize: 28, lineHeight: 1.4, color: C.muted }}>It knows nothing, so about 1/6 per class and a loss near ln 6.</div>
      </CkCard>
    }
  />
);

const W5_RarePage: Page = () => (
  <ConceptPage
    {...W5_S2}
    eyebrow="Imbalance"
    title="When one class is rare, give it weight."
    sub="The same split, but ChestCT keeps only 1 image in 100: 10 on the GPU profiles, 5 on cpu."
    split={780}
    gap={90}
    left={<W5_ImbalanceBars />}
    right={
      <div>
        <div style={{ fontFamily: MONO, fontSize: 34, fontWeight: 600, color: C.ink }}>w_c = N / (C × n_c)</div>
        <div style={{ marginTop: 22 }}>
          <KV kw={330} k="ChestCT weight" v="83.5" />
          <KV kw={330} k="every other class" v="0.835" />
          <KV kw={330} k="images × weight" v="835 for every class" />
        </div>
        <div style={{ marginTop: 24, fontSize: 28, lineHeight: 1.45, color: C.soft }}>
          With <Code>nn.CrossEntropyLoss(weight=w)</Code>, each class counts equally in total. The weights change the loss, not the data.
        </div>
      </div>
    }
  />
);

const W5_FocalPage: Page = () => (
  <ConceptPage
    {...W5_S2}
    eyebrow="Focal loss"
    title="Focal loss makes easy examples count less."
    sub="Each image's cross-entropy times (1 - p_true)^gamma (Lin et al. 2017). Four toy images, true class 0."
    split={1060}
    gap={60}
    left={<CkShot src={W5_imgFocal} w={1060} h={520} fit="contain" dark alt="Bar chart: cross-entropy and focal loss for four toy images" />}
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkNum n="01" title="Confident and right" body="Keeps 0.7% of its loss." />
        <CkNum n="02" title="Confident and wrong" body="Keeps 97%." />
        <CkNum n="03" title="gamma = 0" body="Cross-entropy per image; MONAI then divides by C." />
      </div>
    }
  />
);

const W5_PredictFocal: Page = () => (
  <PredictPage
    {...W5_S2}
    question="What does FocalLoss give for all-zero logits?"
    file={W5_NB(2)}
    code={`
focal = FocalLoss(use_softmax=True, to_onehot_y=True,
                  gamma=2.0)
zeros, labels_b1 = torch.zeros(6, 6), y6[:, None]  # (B, 1)
print(f"{focal(zeros, labels_b1).item():.4f}")
`}
    context="Six classes. CrossEntropyLoss on the same zeros gives ln 6 = 1.79."
    answer="0.2074, not 1.79"
    why="Two things shrink it: the focal factor (1 - 1/6)² and MONAI's mean over the batch and the 6 classes. So (5/6)² × ln 6 / 6 = 0.2074."
  />
);

const W5_FocalMonaiPage: Page = () => (
  <ConceptPage
    {...W5_S2}
    eyebrow="FocalLoss in MONAI"
    title="Set FocalLoss's arguments for one label per image."
    sub="MONAI's FocalLoss also handles segmentation and multi-label problems, so its defaults differ."
    takeaway="For one label per image, set use_softmax=True and to_onehot_y=True. When a class is rare, measure that class on its own."
  >
    <DataTable
      columns={['Argument', 'Default', 'One label per image']}
      widths={['1fr', '2fr', '1.6fr']}
      mono={[0]}
      size={26}
      rows={[
        ['use_softmax', 'False: a sigmoid per class (several labels)', 'True'],
        ['to_onehot_y', 'False', 'True, labels of shape (B, 1)'],
        ['alpha', 'None; a number weights class 0 by 1 - alpha', 'None'],
        ['include_background', 'True; False drops class 0', 'True'],
        ['weight', 'None', 'class weights, unnormalised'],
      ]}
    />
  </ConceptPage>
);

const W5_Divider3: Page = () => (
  <SectionDividerPage
    week={W5_LESSON.week}
    n={3}
    total={W5_SECTIONS.length}
    title={W5_SECTIONS[2]}
    sub="What accuracy hides, metrics per class, and the post transforms that feed them."
    items={['Sensitivity', 'Specificity', 'ROC AUC', 'Activations', 'AsDiscrete', 'decollate_batch']}
  />
);

W5_Divider3.transition = bloom;

const W5_AccuracyPage: Page = () => (
  <ConceptPage
    {...W5_S3}
    eyebrow="What accuracy hides"
    title="A model with 95% accuracy finds no rare case."
    sub="A lazy classifier that always answers class 0, on 95 images of class 0 and 5 of class 1."
    split={860}
    left={
      <CkCodeBlock
        w={860}
        title={W5_NB(3)}
        code={`
truth = np.array([0] * 95 + [1] * 5)
lazy = np.zeros(100, dtype=int)     # always class 0
print("accuracy:", (lazy == truth).mean())
print("share of class 1 found:",
      (lazy[truth == 1] == 1).mean())

# accuracy: 0.95
# share of class 1 found: 0.0
`}
      />
    }
    right={
      <Callout kicker="Per class" title="Measure each class on its own.">
        Accuracy averages over images. A class with few images can barely move it, however badly the model misses it.
      </Callout>
    }
  />
);

const W5_SensSpecPage: Page = () => (
  <ConceptPage
    {...W5_S3}
    eyebrow="One-vs-rest"
    title="Sensitivity and specificity, per class."
    split={780}
    gap={90}
    left={<W5_OneVsRest />}
    right={
      <div>
        <DataTable
          columns={['Metric', 'Formula']}
          widths={['1.2fr', '1fr']}
          mono={[1]}
          rows={[
            ['Sensitivity', 'TP / (TP + FN)'],
            ['Specificity', 'TN / (TN + FP)'],
          ]}
        />
        <div style={{ marginTop: 26, fontSize: 28, lineHeight: 1.45, color: C.soft }}>
          Sensitivity is the share of class-c images we found. Specificity is the share of the others we did not call c.
        </div>
        <div style={{ marginTop: 20, fontSize: 28, lineHeight: 1.45, color: C.soft }}>
          In medicine the <Em>rare class's sensitivity</Em> is often the number that matters.
        </div>
      </div>
    }
  />
);

const W5_AucPage: Page = () => (
  <ConceptPage {...W5_S3} eyebrow="ROC AUC" title="AUC measures ranking, not decisions." sub="The ROC curve of class c: sensitivity against 1 - specificity as the threshold moves from 1 to 0.">
    <div style={{ display: 'flex', gap: 48 }}>
      <CkCard kicker="Definition" title="P(a class-c image scores above another)." h={240}>
        <div style={{ marginTop: 12, fontSize: 28, lineHeight: 1.45, color: C.muted }}>1.0 is a perfect ranking, 0.5 is chance. Macro AUC is the mean over classes.</div>
      </CkCard>
      <CkCard kicker="The catch" title="A perfect ranking can still lose the argmax." accent={C.coral} h={240}>
        <div style={{ marginTop: 12, fontSize: 28, lineHeight: 1.45, color: C.muted }}>Every ChestCT image can rank above the rest (AUC 1.0) and still lose the argmax to another class.</div>
      </CkCard>
    </div>
    <Callout kicker="Exercise 3" title="You will measure that on an imbalanced training set." />
  </ConceptPage>
);

const W5_PostChainPage: Page = () => (
  <ConceptPage {...W5_S3} eyebrow="Post transforms" title="Post transforms work on one case." sub="MONAI's metrics take one-hot tensors. Decollate first, because dim=0 is the class axis of one case.">
    <W5_PostChain />
  </ConceptPage>
);

const W5_MetricCode: Page = () => (
  <CodePage
    {...W5_S3}
    eyebrow="Metrics in code"
    title="Collect cases, then aggregate and reset."
    file={W5_NB(3)}
    hl={[1, 2, 3, 6, 7]}
    code={`
probs = [post_prob(z) for z in decollate_batch(syn_logits)]
preds = [post_pred(p) for p in probs]
onehot = [post_label(t) for t in decollate_batch(syn_labels)]
auc_metric = ROCAUCMetric(average="macro")
cm_metric = ConfusionMatrixMetric(
    metric_name=["sensitivity", "specificity"],
    reduction="mean_batch")
auc_metric(y_pred=probs, y=onehot)
cm_metric(y_pred=preds, y=onehot)
syn_auc = auc_metric.aggregate()
syn_sens, syn_spec = cm_metric.aggregate()
auc_metric.reset()
cm_metric.reset()
`}
    explain={[
      ['1-3', 'Decollate, then run the post chain on each case. The scores are synthetic: 20 cases per class, noise plus 2 for the true class.'],
      ['6', 'With a list of names, aggregate() returns one tensor per name.'],
      ['7', <><Code>mean_batch</Code> gives one value per class. <Code>mean</Code> pools all classes; pooled sensitivity then equals the accuracy.</>],
      ['10-13', 'Metrics collect over calls; reset() before the next evaluation.'],
    ]}
    note="post_prob, post_pred and post_label are the Activations and two AsDiscrete transforms of the post chain. Keep include_background=True, because in classification channel 0 is a real class."
  />
);

const W5_CrossCheckPage: Page = () => (
  <ConceptPage
    {...W5_S3}
    eyebrow="Check once"
    title="Check a metric once against an independent count."
    sub="An unchecked metric may be wrong. Count by hand from the argmax; get AUC from scikit-learn."
    split={1000}
    gap={60}
    left={
      <CkCodeBlock
        w={1000}
        title={W5_NB(3)}
        size={21}
        code={`
hand_sens, hand_spec = count_rates(syn_probs.argmax(dim=1),
                                   syn_labels)
sk_auc = roc_auc_score(syn_labels.numpy(), syn_probs.numpy(),
                       multi_class="ovr")
audit = Audit("MONAI metrics vs independent counts")
audit.matches("sensitivity per class vs hand count",
              syn_sens, hand_sens, tol=1e-6)
audit.matches("specificity per class vs hand count",
              syn_spec, hand_spec, tol=1e-6)
audit.matches("macro AUC vs scikit-learn", syn_auc, sk_auc,
              tol=1e-4)
audit.report()
`}
      />
    }
    right={
      <CkTerminal
        w={620}
        title="output"
        size={21}
        cmd="audit.report()"
        output={['> PASS  sensitivity vs hand count', '  [0.75, 0.9, 0.75, 0.75, 0.85, 0.65]', '> PASS  specificity vs hand count', '> PASS  macro AUC vs scikit-learn', '  0.9612 = 0.9612', '  3/3 checks passed']}
      />
    }
  />
);

const W5_PredictBatch: Page = () => (
  <PredictPage
    {...W5_S3}
    question="With softmax on the whole batch, do rows sum to 1?"
    file={W5_NB(3)}
    code={`
whole = post_prob(syn_logits)     # not decollated
print("row sums:   ", whole.sum(dim=1)[:4])
print("column sums:", whole.sum(dim=0)[:4])
`}
    context="post_prob is Activations(softmax=True). Each row is one case, each column one class."
    answer="No. The columns sum to 1, the rows do not (0.018, 0.023, ...)"
    why="Activations works along dim=0, the class axis of one decollated case. On a (120, 6) batch, dim=0 is the batch axis, so the softmax runs down each column."
  />
);

const W5_MistakesPage: Page = () => (
  <ConceptPage
    {...W5_S3}
    eyebrow="Silent mistakes"
    title="Three metric mistakes that run without an error."
    sub="The course measured these on the synthetic scores, 20 cases for each of six classes."
    takeaway="Report per-class sensitivity and specificity next to accuracy and AUC, compute them per case after decollating, and cross-check a metric once against an independent count."
  >
    <DataTable
      columns={['Mistake', 'What you get']}
      widths={['1.3fr', '1.7fr']}
      size={26}
      rows={[
        ['Post transforms on the whole batch', 'the softmax runs down the columns, across cases'],
        ['Probabilities into ConfusionMatrixMetric', 'every sensitivity and specificity 0.0'],
        ['include_background=False, a segmentation habit', 'five values, without class 0'],
      ]}
    />
  </ConceptPage>
);

const W5_Divider4: Page = () => (
  <SectionDividerPage
    week={W5_LESSON.week}
    n={4}
    total={W5_SECTIONS.length}
    title={W5_SECTIONS[3]}
    sub="Sanity checks first, then train with mixed precision, validate, test once and save."
    items={['Augmentation', 'Loss at init', 'Overfit one batch', 'torch.autocast', 'GradScaler', 'Checkpoint']}
  />
);

W5_Divider4.transition = bloom;

const W5_LoopPage: Page = () => (
  <ConceptPage {...W5_S4} eyebrow="The loop" title="Seven steps, and the checks come before the epochs." sub="The example: a 2D DenseNet121 for MedNIST, six classes of 64 × 64 images.">
    <W5_LoopSteps />
  </ConceptPage>
);

const W5_AugmentPage: Page = () => (
  <ConceptPage
    {...W5_S4}
    eyebrow="Data and loaders"
    title="Augment the training images only."
    sub="RandRotate (up to 15 degrees), RandFlip(spatial_axis=0) and RandZoom, each with probability 0.5."
    takeawayAt="bottom"
  >
    <CkShot src={W5_imgAugmented} w={1680} h={300} fit="contain" dark alt="Eight augmented MedNIST training images" />
    <div style={{ display: 'flex', gap: 48 }}>
      <Callout kicker="Week 3 plausibility test" title="Does the flip change what the label means?">
        A mirrored hand or chest X-ray is still a hand or a chest X-ray, so the flip is safe here, but not for a task about the side of the body.
      </Callout>
      <CkCard kicker="Loaders" title="Batches of 64.">
        <div style={{ marginTop: 10, fontSize: 28, lineHeight: 1.4, color: C.muted }}>profile.num_workers processes load and augment.</div>
      </CkCard>
    </div>
  </ConceptPage>
);

const W5_SanityPage: Page = () => (
  <ConceptPage
    {...W5_S4}
    eyebrow="Sanity checks"
    title="Two checks take seconds and catch wiring bugs."
    sub="Run them before any long run (Karpathy 2019). The overfit check trains its model, so use a fresh copy."
  >
    <div style={{ display: 'flex', gap: 48 }}>
      <CkCard kicker="Check 1" title="Loss at initialisation." h={330}>
        <div style={{ marginTop: 14, fontSize: 28, lineHeight: 1.45, color: C.muted }}>A fresh model's loss is close to what a model that knows nothing gets: ln C for cross-entropy.</div>
        <div style={{ marginTop: 14 }}>
          <KV kw={260} k="measured" v="1.825 (ln 6 = 1.792)" />
        </div>
      </CkCard>
      <CkCard kicker="Check 2" title="Overfit one batch." accent={C.blue} h={330}>
        <div style={{ marginTop: 14, fontSize: 28, lineHeight: 1.45, color: C.muted }}>Train on 24 fixed images (4 per class) for 50 steps; the loss falls to almost zero.</div>
        <div style={{ marginTop: 14 }}>
          <KV kw={260} k="measured" v="0.0002 after 50 steps" />
        </div>
      </CkCard>
    </div>
    <Callout title="If it cannot memorize 24 images, it will not learn 6,000." />
  </ConceptPage>
);

const W5_PredictOverfit: Page = () => (
  <PredictPage
    {...W5_S4}
    question="What is the loss after 50 steps on one batch?"
    file={W5_NB(4)}
    code={`
set_determinism(seed=0)
model = make_model()
with torch.no_grad():
    init_loss = ce(model(xb), yb).item()
probe = make_model()          # a separate copy
probe_history = overfit_one_batch(probe, xb, yb, ce,
                                  steps=50, lr=1e-3)
`}
    context="A correctly wired DenseNet121, 24 MedNIST images (4 per class), Adam with learning rate 1e-3."
    answer="Close to zero, from 1.874 to 0.0002"
    why="A correctly wired model and loss can memorize one small batch. If the loss stalls well above zero, something is wired wrong, and you found out in seconds."
  />
);

const W5_OverfitPage: Page = () => (
  <ConceptPage
    {...W5_S4}
    eyebrow="Overfit one batch"
    title="Write the checks as an audit."
    sub="Exercise 2's Checks first starts from these and adds what they miss."
    split={980}
    gap={60}
    left={<CkShot src={W5_imgOverfit} w={980} h={390} fit="contain" dark alt="Overfit-one-batch loss of a healthy DenseNet121 falling from 1.8 to 0.0002 over 50 steps, log scale" />}
    right={
      <CkCodeBlock
        w={640}
        title="notebook · Section 4 (names shortened)"
        size={20}
        code={`
audit = Audit("sanity checks")
audit.loss_at_init(init_loss,
                   expected_ce_loss(6))
audit.decreases(probe_history,
                factor=0.1)
audit.check("final loss < 0.05",
            probe_history[-1] < 0.05)
audit.report()
`}
      />
    }
    takeaway="A training loop is ready only when its sanity checks pass. The loss at initialisation is about ln(C), and a fresh model can overfit one batch. Write those checks before the loop."
  />
);

const W5_AmpCode: Page = () => (
  <CodePage
    {...W5_S4}
    eyebrow="Mixed precision"
    title="Mixed precision in four lines."
    file={W5_NB(4)}
    hl={[7, 9, 10, 11]}
    code={`
def train_one_epoch(model, loader, loss_fn, optimizer, scaler):
    model.train()
    total, count = 0.0, 0
    for x, y in loader:
        x, y = x.as_tensor().to(device), y.to(device)
        optimizer.zero_grad(set_to_none=True)
        with torch.autocast(device.type, enabled=use_amp):
            loss = loss_fn(model(x), y)
        scaler.scale(loss).backward()
        scaler.step(optimizer)
        scaler.update()
        total, count = total + loss.item() * len(y), count + len(y)
    return total / count

use_amp = device.type == "cuda"
scaler = torch.amp.GradScaler(device.type, enabled=use_amp)
`}
    explain={[
      ['5', <><Code>as_tensor()</Code> drops the image&apos;s metadata, which the classifier doesn&apos;t need; about 40% faster here.</>],
      ['7', <>Under <Code>torch.autocast</Code>, most operations run in float16 on the GPU.</>],
      ['9', 'Scale the loss up so small gradients do not round to zero.'],
      ['10-11', 'Unscale and step, or skip the step if the gradients overflowed; then adjust the factor.'],
    ]}
    note="With use_amp False, as on a CPU, both pieces do nothing."
  />
);

const W5_AmpPage: Page = () => (
  <ConceptPage
    {...W5_S4}
    eyebrow="What AMP saves"
    title="Measure what mixed precision saves."
    sub="20 training steps of a batch of 64 MedNIST images, gpu-8gb profile, median of 3 runs."
    split={1100}
    gap={60}
    left={<CkShot src={W5_imgAmp} w={1100} h={440} fit="contain" dark alt="Bar charts of peak GPU memory and training speed, fp32 and AMP" />}
    right={
      <Callout kicker="On the course GPU" title="Here AMP saves memory but not time.">
        The baseline already runs convolutions in TF32, and small images keep the GPU busy starting operations. In 3D (Week 6) AMP matters more.
      </Callout>
    }
  />
);

const W5_TrainingRunPage: Page = () => (
  <ConceptPage
    {...W5_S4}
    eyebrow="The training run"
    title="Keep the best epoch; test once, at the end."
    sub="fit() validates with plain cross-entropy after every epoch and deep-copies the best weights."
  >
    <DataTable
      columns={['Epoch', 'Train loss', 'Val loss', 'Val accuracy', 'Val AUC']}
      mono={[0, 1, 2, 3, 4]}
      size={26}
      rows={[
        ['1', '0.2874', '0.0515', '0.9892', '0.99990'],
        ['2', '0.0405', '0.0381', '0.9892', '0.99998'],
        ['3', '0.0232', '0.0079', '0.9983', '1.00000'],
        ['4 (best)', '0.0179', '0.0068', '0.9992', '1.00000'],
      ]}
    />
    <div style={{ display: 'flex', gap: 80 }}>
      <div style={{ width: 800 }}>
        <KV kw={360} k="test accuracy" v="0.9992" />
        <KV kw={360} k="misclassified" v="1 CXR image (as Hand)" />
      </div>
      <div style={{ width: 800 }}>
        <Callout kicker="Shortcut learning" title="MedNIST accuracy is a toy result.">
          Each class comes from a different collection, so source cues help the model as much as anatomy.
        </Callout>
      </div>
    </div>
  </ConceptPage>
);

const W5_CheckpointPage: Page = () => (
  <CodePage
    {...W5_S4}
    eyebrow="Checkpoint"
    title="A checkpoint records how the model was made."
    file={W5_NB(4)}
    code={`
state = {k: v.cpu() for k, v in best_state.items()}
torch.save({
    "state_dict": state,
    "network": {"class": "DenseNet121",
                "kwargs": {"spatial_dims": 2, "in_channels": 1,
                           "out_channels": 6}},
    "output": "logits (B, 6); softmax over dim 1",
    "class_names": class_names,
    "preprocessing": ["EnsureChannelFirst", "ScaleIntensity"],
    "datalist": "datalist.json",
    "monai_version": monai.__version__,
}, "mednist_densenet121.pt")

ckpt = torch.load("mednist_densenet121.pt", weights_only=True)
model = DenseNet121(**ckpt["network"]["kwargs"])
model.load_state_dict(ckpt["state_dict"])
`}
    hl={[4, 5, 6, 14]}
    explain={[
      ['1', <><Code>best_state</Code> is a deep copy of the best epoch&apos;s <Code>state_dict()</Code>. This line moves it to the CPU.</>],
      ['4-6', 'The network as a name and its arguments, so anyone can rebuild it.'],
      ['7-10', 'What it returns, the class names in label order, the preprocessing and the split.'],
      ['14', <><Code>weights_only=True</Code> accepts tensors and plain Python values only.</>],
    ]}
    note="Anyone can rebuild and inspect the model from this file, without the training code."
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Networks and spatial_dims
  W5_Divider1: `This section is about the network library. MONAI's networks are ordinary PyTorch modules with a few arguments you must set yourself, and some defaults that surprise people. About 15 minutes for this section.`,
  // MedNIST
  W5_MedNistPage: `MedNIST has six classes of 64 by 64 grayscale medical images. We take the same number of images per class and split them with partition_dataset, after skipping blank frames and exact copies by a hash of the pixels, because MedNIST contains both and a split by file could put one picture in two splits. MedNIST has no patient IDs, so this is a split by image, not by patient, which belongs on the data card.`,
  // ImageDataset
  W5_ImageDatasetCode: `ImageDataset pairs a list of image files with a list of labels. For each item it loads the file with LoadImage, applies an array transform, and returns the image and the label. Our evaluation transform adds the channel axis and rescales each image to the range zero to one.`,
  // nn.Module
  W5_ModulePage: `DenseNet121 takes three arguments with no default: the number of spatial dimensions, the input channels and the outputs. It is an ordinary nn.Module, so everything from Week 0 applies. The output has one row per image and one logit per class; logits are raw scores, and probabilities come later, for the metrics.`,
  // spatial_dims
  W5_SpatialDimsPage: `spatial_dims decides which PyTorch layers MONAI builds. With 2 you get Conv2d, 2D pooling and 2D batch normalization; with 3 the same design is built from 3D layers. The layers and their connections stay the same; only the kernels gain an axis.`,
  // Predict: parameters
  W5_PredictParams: `Ask learners to write down whether the 3D version has more, fewer or the same parameters before you reveal the answer. Many say the same, because the design is the same. It grows from 6.95 to 11.25 million, because every 3 by 3 kernel becomes 3 by 3 by 3, but less than three times, since the 1 by 1 convolutions and the last layer do not grow.`,
  // hippocampus volume
  W5_VolumePage: `The same class runs on a volume: hippocampus_001 from the case study, through a 3D DenseNet121 with two outputs. The adaptive pooling layer at the end averages whatever spatial size is left, so the 35 by 51 by 35 volume works. The network is untrained; the point is only that it runs.`,
  // Three families
  W5_FamiliesPage: `MONAI's networks take three arguments that describe the data: the number of spatial dimensions, 2 or 3, the number of input channels, and the number of outputs. DenseNet121, the network in this loop, has no defaults for them, so you set all three, which is safest.

ResNet defaults to 3D, three input channels and 400 classes, taken from 3D video models, and it calls the last two n_input_channels and num_classes. EfficientNetBN downloads ImageNet weights by default and, without a warning, keeps random weights wherever a layer's shape differs. Pass pretrained=False unless you want them.`,
  // Defaults that bite
  W5_DefaultsPage: `Here is what ResNet builds when you set only its architecture: a 3D first convolution for three channels, and a last layer with 400 outputs. Our 2D batch fails loudly, which is the lucky case. A model with the wrong number of classes that happens to run would fail silently, so read the defaults before you rely on them.`,
  // Divider: Losses
  W5_Divider2: `This section is about losses, and what happens when one class is rare. We start from cross-entropy and its value at initialisation, then class weights and focal loss. About 15 minutes for this section.`,
  // Cross-entropy
  W5_CrossEntropyPage: `Cross-entropy is minus the log of the probability the softmax gives to the true class. nn.CrossEntropyLoss takes the logits and the class numbers and does both steps itself. An untrained model knows nothing, so it gives about one sixth to every class and the loss is about ln 6, 1.79; the notebook measured 1.813.`,
  // Rare class and weights
  W5_RarePage: `To study imbalance we keep only 10 ChestCT training images, while every other class keeps 1,000 (5 and 500 on the cpu profile). Cross-entropy averages over images, so ChestCT has almost no say in the loss. Class weights of N over C times n_c make every class count equally in total: 83.5 for ChestCT, 0.835 for the others. They make the gradient spiky, because a batch of 64 holds a ChestCT image only about one time in eight and that image then carries most of the batch loss; oversampling with WeightedRandomSampler is the standard alternative.`,
  // Focal loss
  W5_FocalPage: `Focal loss multiplies each image's cross-entropy by one minus the true-class probability, raised to gamma. A confident right answer keeps less than one percent of its loss, while a confident wrong answer keeps 97 percent. With many easy images, the hard ones get a larger share of the gradient.`,
  // Predict: FocalLoss
  W5_PredictFocal: `Ask learners to predict the focal loss for all-zero logits before revealing it. Most say 1.79, the cross-entropy value. MONAI's FocalLoss gives 0.2074. The focal factor and the mean over six classes both shrink it, so the ln C rule is for cross-entropy only.`,
  // FocalLoss arguments
  W5_FocalMonaiPage: `Focal loss multiplies each image's cross-entropy by one minus the true-class probability, raised to gamma, so easy, confident examples count less (Lin et al. 2017). It's one option when a class is rare.

MONAI's FocalLoss also handles segmentation and multi-label problems, so by default it applies a sigmoid per class. For one label per image, set use_softmax and to_onehot_y to True and pass labels of shape B by 1. Leave alpha at None and include_background at True, because both treat class 0 as background. Unlike CrossEntropyLoss, its class weights aren't normalised, so they change the loss scale.

Know what your loss should be at initialisation. For cross-entropy it's ln C. FocalLoss starts lower: with gamma 2 and six classes, all-zero logits give 0.2074, because of the focal factor and the mean over classes.`,
  // Divider: Metrics
  W5_Divider3: `This section is about metrics: what accuracy hides, sensitivity and specificity per class, AUC, and the post transforms that feed MONAI's metrics. About 15 minutes for this section.`,
  // What accuracy hides
  W5_AccuracyPage: `A lazy classifier that always answers the common class scores 95 percent on this toy set and finds none of the rare cases. Accuracy averages over images, so a class with few images can barely move it. Measure each class on its own.

For one class, sensitivity is the share of its images the model finds, and specificity is the share of the other images it doesn't assign to that class. ROC AUC is the chance that an image of the class gets a higher score for it than an image of another class.`,
  // Sensitivity and specificity
  W5_SensSpecPage: `One-vs-rest treats each class in turn as positive and every other class as negative, then counts true and false positives and negatives. Sensitivity is the share of that class we found; specificity is the share of the others we did not call that class. In medicine the sensitivity of the rare class is often the number that matters.`,
  // AUC
  W5_AucPage: `AUC is the probability that a random image of the class gets a higher score for that class than a random other image. It looks only at the ranking. A model can rank every ChestCT image above the rest and still lose the argmax for many of them, and Exercise 3 measures that.`,
  // Post transforms
  W5_PostChainPage: `MONAI's metrics take one-hot tensors. Decollate the batch first, because these transforms treat dim 0 as the class axis of one case. Then use Activations with softmax for probabilities, AsDiscrete with argmax and to_onehot for decisions, and AsDiscrete with to_onehot for the labels. ROCAUCMetric needs the probabilities, and ConfusionMatrixMetric needs the one-hot decisions.`,
  // Metric code
  W5_MetricCode: `The metrics collect cases over calls. aggregate gives the result, and reset clears them for the next evaluation. post_prob, post_pred and post_label are the Activations and the two AsDiscrete transforms of the post chain, and syn_logits are synthetic scores for six classes, 20 cases each.

With a list of metric names, aggregate returns one tensor per name, and mean_batch gives one value per class. The mean reduction pools the counts of all classes, and for one label per image the pooled sensitivity is then the accuracy. Keep include_background at its default of True, because in classification channel 0 is a real class.`,
  // Cross-check
  W5_CrossCheckPage: `Until you check a metric, you do not know that it is right. We check MONAI's sensitivity against a hand count from the argmax and its AUC against scikit-learn, once, on synthetic scores where we can reason about the answer. All three match, so we can use the same post transforms and metrics on real data.`,
  // Predict: batch softmax
  W5_PredictBatch: `Ask learners whether each row will sum to one before revealing it. The post transforms work along dim 0, the class axis of one decollated case. On a whole batch, dim 0 is the batch axis, so the softmax runs down the columns instead, and the first rows sum to only 0.018 to 0.058.`,
  // Silent mistakes
  W5_MistakesPage: `Each of these three mistakes runs without an error and gives a wrong number. With the post transforms on a whole batch, dim 0 is the batch axis, so the softmax runs down each column, across cases. Probabilities passed to ConfusionMatrixMetric never count as a true positive or a true negative, so every sensitivity and specificity comes out as zero. And include_background False, a habit from segmentation, drops class 0.

Report per-class sensitivity and specificity next to accuracy and AUC, and compute them per case after decollating. Check a metric once against an independent count, for example a hand count from the argmax, and scikit-learn's roc_auc_score for AUC.`,
  // Divider: Training loop
  W5_Divider4: `This section builds the complete loop: data and augmentation, two sanity checks, mixed precision, validation, a single test pass and a checkpoint for Week 9. About 18 minutes for this section.`,
  // Loop steps
  W5_LoopPage: `These are the seven steps, in order. Seed everything with MONAI's set_determinism, and augment only the training data. The sanity checks come before the epochs, so a broken set-up fails within seconds of starting. Each epoch trains, then validates, and keeps the weights of the best epoch. Use the test set once, at the end. Then save the weights together with what it takes to rebuild the model: the network's name and arguments, the class names and the preprocessing.`,
  // Augmentation
  W5_AugmentPage: `Training images get a small rotation, a mirror image and a small zoom, each with probability one half; validation and test images get none. Apply Week 3's plausibility test to the flip. A mirrored hand or chest X-ray is still the same class here, but not for a task about the side of the body.`,
  // Sanity checks
  W5_SanityPage: `Two checks take seconds. First, the loss at initialisation should be close to what a model that knows nothing gets. For cross-entropy over six classes that's ln 6, 1.79, and the course measured 1.825 for a fresh DenseNet121.

Second, a fresh model trained on one small fixed batch, here 24 images, 4 per class, for 50 steps, should drive the loss to almost zero. The course got 0.0002. If the loss stalls well above zero, something is wired wrong, such as the labels, the loss or the model's outputs. The overfit check trains the model it's given, so run it on a separate fresh copy.`,
  // Predict: overfit
  W5_PredictOverfit: `Ask learners what loss they expect after 50 steps on one batch of 24 images. A correctly wired model memorizes it, and the loss falls from 1.87 to 0.0002. If it stalls well above zero, something is wired wrong, and the check found it before a long run.`,
  // Overfit audit
  W5_OverfitPage: `The curve falls by four orders of magnitude in 50 steps. The audit on the right states the same facts as checks: the loss at initialisation, the fall and the final loss. Exercise 2's Checks first starts from these and adds what they miss. The takeaway is that a training loop is ready only when its sanity checks pass, so write those checks before the loop.`,
  // Mixed precision code
  W5_AmpCode: `Mixed precision takes two pieces. torch.autocast runs most of the forward pass in float16 on the GPU. The GradScaler scales the loss up before backward so small gradients don't round to zero, then unscales before the step and skips the step if the gradients overflowed. With enabled set to False, as on a CPU, both pieces do nothing.

The images come from MONAI's ImageDataset, which loads them as MetaTensors, so on line 5 as_tensor drops metadata the classifier doesn't need. Measure what AMP saves on your own setup. On the course's GPU it cut peak memory by about a quarter for these 64 by 64 images but barely changed the speed. 3D volumes have far larger activations, so the saving matters more there. For faster loading, more DataLoader workers or MONAI's ThreadDataLoader help, and the tutorials' fast training guide covers both.`,
  // What AMP saves
  W5_AmpPage: `On the course GPU, AMP cut the peak memory by about a quarter but barely changed the speed. The float32 baseline already runs its convolutions in TF32, PyTorch's default on this GPU, and a 64 by 64 image is so small that the GPU spends its time starting many small operations. In 3D next week the activations are far larger and AMP matters much more, so measure before you assume.`,
  // Training run
  W5_TrainingRunPage: `The validation loss, always plain cross-entropy whatever the training loss, was lowest at epoch 4, so fit kept those weights; copy.deepcopy matters, because state_dict returns the live weights. With the best weights, one pass over the test set gave 0.9992 accuracy, with one chest X-ray called a hand. Part of that is a shortcut: each MedNIST class comes from a different source collection, so the network can use source cues as well as anatomy, and its accuracy is a toy result.`,
  // Checkpoint
  W5_CheckpointPage: `A checkpoint is more useful when it records how the model was made. Besides the weights, this one stores the network's name and arguments, what the output means, the class names in label order, the preprocessing, the datalist it was trained on, and the MONAI version.

best_state is a deep copy of the model's state_dict from the best epoch. Copy it, because state_dict returns the live weights, which keep changing as training goes on. Load the file with weights_only True, which accepts tensors and plain Python values only. Then anyone can rebuild the network from the file and inspect it without the training code.`,
};
// </notes>
