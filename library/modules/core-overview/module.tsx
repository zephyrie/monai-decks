/**
 * Module core-overview: MONAI Core tour
 *
 * 1.0 workshop deck, v1.0.0 pages 18-27. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import stats from '@assets/stats.json';
import imgBtcvGrid from '@assets/img/btcv-multiorgan-grid.jpg';
import imgInvertible from '@assets/img/invertible-transforms.jpg';

const DividerCore: Page = () => (
  <Divider
    num="03"
    title="MONAI Core"
    sub="Medical imaging building blocks for PyTorch. Use the ones you need and keep your own training loop."
    items={['Building blocks', 'Transforms', 'Data + caching', 'Networks', 'Losses + metrics', 'Bundles', 'Auto3DSeg', 'Generative', 'Federated', 'Walkthrough']}
  />
);

DividerCore.transition = bloom;

const CorePrimitives: Page = () => (
  <Frame chapter="03 · MONAI Core">
    <Header eyebrow="MONAI Core" title="Medical imaging building blocks for PyTorch." sub="Five groups you can use alone or combine into a full pipeline." />
    <Box x={120} y={316} w={800}>
      <Steps>
        <Step>
          <div style={{ marginBottom: 30 }}>
            <Num n="01" title="Medical image I/O" body="DICOM · NIfTI · whole-slide · video · GPU DICOM decode (new in 1.6.1)" />
          </div>
        </Step>
        <Step>
          <div style={{ marginBottom: 30 }}>
            <Num n="02" title="Transforms" body="Spacing · orientation · intensity · patch sampling · lazy resampling" />
          </div>
        </Step>
        <Step>
          <div style={{ marginBottom: 30 }}>
            <Num n="03" title="Networks" body="UNet · SegResNet · SwinUNETR · MedNeXt · VISTA3D · diffusion models" />
          </div>
        </Step>
        <Step>
          <div style={{ marginBottom: 30 }}>
            <Num n="04" title="Losses + training" body="DiceCE · focal · clDice · AMP · DDP · cached datasets" />
          </div>
        </Step>
        <Step>
          <Num n="05" title="Metrics + inference" body="Dice · Hausdorff · surface distance · sliding window" />
        </Step>
      </Steps>
    </Box>
    <Box x={990} y={330} w={810}>
      <A k="right" d={200}>
        <Shot src={imgBtcvGrid} w={810} h={245} fit="contain" caption="Multi-organ segmentation results from the Swin UNETR BTCV tutorial." />
      </A>
      <A k="right" d={350}>
        <div style={{ marginTop: 40, padding: '28px 32px', borderRadius: 'var(--osd-radius)', background: C.light, borderLeft: `8px solid ${C.teal}` }}>
          <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.tealText }}>PYTORCH NATIVE</div>
          <div style={{ marginTop: 10, fontSize: 30, lineHeight: 1.4, fontWeight: 700 }}>nn.Module, DataLoader, AMP, and DDP stay standard PyTorch.</div>
          <div style={{ marginTop: 8, fontSize: 25, lineHeight: 1.4, color: C.muted }}>MONAI adds domain components and works inside your own training loop.</div>
        </div>
      </A>
    </Box>
  </Frame>
);

const TransformGroup = ({ title, items, accent, d }: { title: string; items: string; accent: string; d: number }) => (
  <A k="left" d={d} dur={600}>
    <div style={{ padding: '22px 28px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}`, borderLeft: `8px solid ${accent}`, marginBottom: 20 }}>
      <div style={{ fontSize: 30, fontWeight: 700 }}>{title}</div>
      <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 22, lineHeight: 1.5, color: C.soft }}>{items}</div>
    </div>
  </A>
);

const Transforms: Page = () => (
  <Frame chapter="03 · MONAI Core" tone="tint">
    <Header eyebrow="Transforms" title="Transforms that work in physical space." sub="Every transform tracks the affine, so Invertd can map predictions back to the original scan." />
    <Box x={120} y={318} w={820}>
      <TransformGroup d={100} accent={C.teal} title="Medical domain-specific" items="LoadImage · Orientation · Spacing · ScaleIntensityRange · CropForeground" />
      <TransformGroup d={200} accent={C.blue} title="Augmentation (CPU or GPU)" items="RandAffine · Rand3DElastic · RandGaussianNoise · RandCropByPosNegLabel" />
      <TransformGroup d={300} accent={C.indigo} title="Pipelines + metadata" items="Dictionary (…d) variants · MetaTensor · Invertd · Compose(lazy=True)" />
    </Box>
    <Box x={990} y={318} w={810}>
      <A k="right" d={250}>
        <CodeBlock
          w={810}
          size={22}
          title="invertible.py"
          code={`
from monai.transforms import (Compose, Invertd,
    LoadImaged, Spacingd)
k = ["image"]
pre = Compose([LoadImaged(k, ensure_channel_first=True),
               Spacingd(k, pixdim=(1.5, 1.5, 2))],
              lazy=True)
post = Invertd("pred", transform=pre, orig_keys="image")
`}
        />
      </A>
      <A k="rise" d={450}>
        <div style={{ marginTop: 28 }}>
          <Shot src={imgInvertible} w={810} h={240} fit="contain" caption="Augment, predict, then invert to the original space, for test-time augmentation and uncertainty." />
        </div>
      </A>
    </Box>
  </Frame>
);

const TChip = ({ children, cached, d }: { children: ReactNode; cached: boolean; d: number }) => (
  <A k="pop" d={d} dur={500}>
    <div
      style={{
        padding: '14px 18px',
        borderRadius: 14,
        fontFamily: MONO,
        fontSize: 21,
        fontWeight: 600,
        background: cached ? C.light : '#FDF1DE',
        color: cached ? C.blueDark : '#8A5300',
        border: `2px solid ${cached ? '#B7DCE8' : '#F5D29B'}`,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  </A>
);

const DatasetCard = ({ name, body, d }: { name: string; body: string; d: number }) => (
  <A d={d}>
    <div style={{ height: 196, boxSizing: 'border-box', padding: '24px 26px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}` }}>
      <div style={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, color: C.blue }}>{name}</div>
      <div style={{ marginTop: 10, fontSize: 24, lineHeight: 1.42, color: C.soft }}>{body}</div>
    </div>
  </A>
);

const DataCaching: Page = () => (
  <Frame chapter="03 · MONAI Core">
    <Header eyebrow="Data + caching" title="Cache the deterministic work once. Randomize the rest." sub="Loading and resampling a CT volume is expensive, and it doesn't change between epochs." />
    <Box x={120} y={330} w={1680} style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
      <div>
        <div style={{ display: 'flex', gap: 12 }}>
          <TChip cached d={100}>LoadImaged</TChip>
          <TChip cached d={160}>Orientationd</TChip>
          <TChip cached d={220}>Spacingd</TChip>
          <TChip cached d={280}>ScaleIntensityRanged</TChip>
          <TChip cached d={340}>CropForegroundd</TChip>
        </div>
        <A k="grow-x" d={600} style={{ transformOrigin: 'left center', marginTop: 18 }}>
          <div style={{ height: 8, borderRadius: 4, background: C.blue }} />
        </A>
        <A k="fade" d={800}>
          <div style={{ marginTop: 12, fontSize: 24, color: C.blue, fontWeight: 700 }}>Computed once, then cached in RAM, on disk, or on GPU</div>
        </A>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <TChip cached={false} d={420}>RandCropByPosNegLabeld</TChip>
          <TChip cached={false} d={480}>RandFlipd</TChip>
        </div>
        <A k="grow-x" d={900} style={{ transformOrigin: 'left center', marginTop: 18 }}>
          <div style={{ height: 8, borderRadius: 4, background: C.amber }} />
        </A>
        <A k="fade" d={1000}>
          <div style={{ marginTop: 12, fontSize: 24, color: '#8A5300', fontWeight: 700 }}>Re-run every epoch</div>
        </A>
      </div>
    </Box>
    <Box x={120} y={590} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 22 }}>
      <DatasetCard d={900} name="Dataset" body="Plain map-style dataset; no caching." />
      <DatasetCard d={960} name="CacheDataset" body="Deterministic transforms cached in memory." />
      <DatasetCard d={1020} name="PersistentDataset" body="Cached to disk; survives restarts." />
      <DatasetCard d={1080} name="SmartCacheDataset" body="Rolling cache for data bigger than RAM." />
      <DatasetCard d={1140} name="ThreadDataLoader" body="Low-overhead loading for GPU-cached data." />
    </Box>
  </Frame>
);

const NetCard = ({ name, body, tag, d }: { name: string; body: string; tag?: string; d: number }) => (
  <A k="pop" d={d} dur={550}>
    <div style={{ position: 'relative', height: 186, boxSizing: 'border-box', padding: '24px 26px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}`, boxShadow: '0 14px 30px -24px rgba(14,23,38,0.4)' }}>
      <div style={{ fontFamily: MONO, fontSize: 25, fontWeight: 600, color: C.ink }}>{name}</div>
      <div style={{ marginTop: 10, fontSize: 24, lineHeight: 1.4, color: C.muted }}>{body}</div>
      {tag && (
        <div style={{ position: 'absolute', right: 18, top: 18 }}>
          <Tag tone="amber">{tag}</Tag>
        </div>
      )}
    </div>
  </A>
);

const Networks: Page = () => (
  <Frame chapter="03 · MONAI Core" tone="tint">
    <Header eyebrow="Networks" title="Reference architectures, ready for 2D and 3D." sub="Every network is a standard nn.Module. Swap it into any training loop." />
    <Box x={120} y={312} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22 }}>
      <NetCard d={80} name="UNet · BasicUNet" body="Encoder-decoder baselines for 2D and 3D." />
      <NetCard d={130} name="SegResNet" body="Residual 3D segmentation; an Auto3DSeg default." />
      <NetCard d={180} name="DynUNet" body="nnU-Net-style, configurable U-Net." />
      <NetCard d={230} name="MedNeXt" body="ConvNeXt blocks for 3D segmentation." />
      <NetCard d={280} name="UNETR" body="Vision-transformer encoder for 3D volumes." />
      <NetCard d={330} name="SwinUNETR" body="Swin transformer encoder; self-supervised ready." />
      <NetCard d={380} name="VISTA3D" body="The promptable network behind NV-Segment." />
      <NetCard d={430} name="DiffusionModelUNet" body="Generative models, merged from MONAI Generative." />
      <NetCard d={480} name="NaViT" tag="1.6.1" body="Vision transformer at native resolution." />
      <NetCard d={530} name="HyenaNDUNETR" tag="1.6.1" body="Hyena long-convolution UNETR variant." />
      <NetCard d={580} name="DenseNet · ResNet · ViT" body="Classification and regression backbones." />
      <NetCard d={630} name="your nn.Module" body="Bring any PyTorch model; keep MONAI's I/O and metrics." />
    </Box>
  </Frame>
);

/** Sliding-window inference: a patch window sweeps the volume, the model runs per
 *  window, and overlapping outputs are blended into one full-size prediction. */
const SlidingWindow = () => (
  <svg width={640} height={200} viewBox="0 0 640 200" style={{ flex: 'none', borderRadius: 12, background: C.white }} aria-hidden>
    <defs>
      <marker id="sw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M 0 0 L 10 5 L 0 10 z" fill={C.blue} />
      </marker>
    </defs>
    <rect x={20} y={20} width={220} height={140} rx={10} fill={C.navy} />
    {[64, 108, 152, 196].map((x) => (
      <line key={x} x1={x} y1={20} x2={x} y2={160} stroke="#ffffff" strokeOpacity={0.08} />
    ))}
    {[55, 90, 125].map((y) => (
      <line key={y} x1={20} y1={y} x2={240} y2={y} stroke="#ffffff" strokeOpacity={0.08} />
    ))}
    <rect className="mw-loop" x={20} y={20} width={88} height={70} rx={5} fill={C.teal} fillOpacity={0.28} stroke={C.teal} strokeWidth={3} style={{ animation: 'mw-window 6s ease-in-out infinite' }} />
    <text x={130} y={186} textAnchor="middle" fontSize={16} fill={C.muted}>full volume + window</text>
    <line x1={250} y1={90} x2={292} y2={90} stroke={C.blue} strokeWidth={3} markerEnd="url(#sw-arrow)" />
    <rect x={300} y={55} width={110} height={70} rx={14} fill={C.blue} />
    <text x={355} y={96} textAnchor="middle" fontSize={20} fontWeight={700} fill="#ffffff">model</text>
    <line x1={418} y1={90} x2={460} y2={90} stroke={C.blue} strokeWidth={3} markerEnd="url(#sw-arrow)" />
    <rect x={470} y={20} width={150} height={140} rx={10} fill={C.navy} />
    <rect x={480} y={30} width={80} height={70} rx={5} fill={C.teal} fillOpacity={0.3} />
    <rect x={530} y={30} width={80} height={70} rx={5} fill={C.teal} fillOpacity={0.3} />
    <rect x={480} y={80} width={80} height={70} rx={5} fill={C.teal} fillOpacity={0.3} />
    <rect x={530} y={80} width={80} height={70} rx={5} fill={C.teal} fillOpacity={0.3} />
    <text x={545} y={186} textAnchor="middle" fontSize={16} fill={C.muted}>blended output</text>
  </svg>
);

const LossesMetrics: Page = () => (
  <Frame chapter="03 · MONAI Core">
    <Header eyebrow="Losses, metrics, inference" title="Losses and metrics for medical image segmentation." sub="The losses handle class imbalance, and the metrics are the standard ones for segmentation." />
    <Box x={120} y={318} w={815}>
      <A d={100}>
        <Card kicker="monai.losses" title="Losses" h={420}>
          <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <MonoChip>DiceLoss</MonoChip>
            <MonoChip>DiceCELoss</MonoChip>
            <MonoChip>DiceFocalLoss</MonoChip>
            <MonoChip>GeneralizedDiceLoss</MonoChip>
            <MonoChip>TverskyLoss</MonoChip>
            <MonoChip>HausdorffDTLoss</MonoChip>
            <MonoChip>SoftclDiceLoss</MonoChip>
            <MonoChip isNew="1.6">AUCMLoss</MonoChip>
            <MonoChip isNew="1.6">MCCLoss</MonoChip>
          </div>
        </Card>
      </A>
    </Box>
    <Box x={985} y={318} w={815}>
      <A d={200}>
        <Card kicker="monai.metrics" title="Metrics" accent={C.blue} h={420}>
          <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <MonoChip>DiceMetric</MonoChip>
            <MonoChip>HausdorffDistanceMetric</MonoChip>
            <MonoChip>SurfaceDiceMetric</MonoChip>
            <MonoChip>SurfaceDistanceMetric</MonoChip>
            <MonoChip>ROCAUCMetric</MonoChip>
            <MonoChip>PSNR · SSIM · FID</MonoChip>
            <MonoChip isNew="1.6">EmbeddingCollapseMetric</MonoChip>
            <MonoChip isNew="1.6.1">AbsoluteVolumeDifferenceMetric</MonoChip>
          </div>
        </Card>
      </A>
    </Box>
    <Box x={120} y={762} w={1680}>
      <A d={320}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, padding: '20px 28px', borderRadius: 'var(--osd-radius)', background: C.panel }}>
          <SlidingWindow />
          <div>
            <div style={{ fontFamily: MONO, fontSize: 25, fontWeight: 600, color: C.blue }}>sliding_window_inference</div>
            <div style={{ marginTop: 10, fontSize: 26, lineHeight: 1.45, color: C.soft }}>Runs a patch-trained model over a full volume in overlapping windows, with Gaussian blending and bounded GPU memory.</div>
          </div>
        </div>
      </A>
    </Box>
  </Frame>
);

const TreeLine = ({ indent, name, note, dir = false }: { indent: number; name: string; note?: string; dir?: boolean }) => (
  <div style={{ display: 'flex', gap: 18, paddingLeft: indent * 40, fontFamily: MONO, fontSize: 25, lineHeight: 1.75 }}>
    <span style={{ color: dir ? C.blue : C.ink, fontWeight: dir ? 600 : 400 }}>{name}</span>
    {note && <span style={{ fontFamily: 'var(--osd-font-body)', color: C.muted, fontSize: 23 }}>{note}</span>}
  </div>
);

const Bundles: Page = () => (
  <Frame chapter="03 · MONAI Core">
    <Header eyebrow="MONAI Bundles + Model Zoo" title="Models packaged with their configs and metadata." sub={`A Bundle is a folder of weights, configs, metadata, and docs. huggingface.co/MONAI hosts ${stats.models.model_zoo} Bundles.`} />
    <Box x={120} y={318} w={640}>
      <A k="left" d={100}>
        <div style={{ padding: '28px 32px', borderRadius: 'var(--osd-radius)', background: C.panel, border: `1.5px solid ${C.rule}` }}>
          <TreeLine indent={0} dir name="spleen_ct_segmentation/" />
          <TreeLine indent={1} dir name="configs/" />
          <TreeLine indent={2} name="metadata.json" note="versions, I/O spec" />
          <TreeLine indent={2} name="train.json" note="training config" />
          <TreeLine indent={2} name="inference.json" note="inference config" />
          <TreeLine indent={1} dir name="models/" />
          <TreeLine indent={2} name="model.pt" note="weights" />
          <TreeLine indent={1} dir name="docs/" />
          <TreeLine indent={2} name="README.md" note="data, metrics, license" />
        </div>
      </A>
    </Box>
    <Box x={810} y={318} w={990}>
      <A k="right" d={250}>
        <CodeBlock
          w={990}
          size={22}
          lang="sh"
          title="bash"
          code={`
$ pip install \\
    "monai[fire,huggingface_hub,ignite,nibabel,requests]"
$ python -m monai.bundle download \\
    --name spleen_ct_segmentation --bundle_dir bundles
$ cd bundles/spleen_ct_segmentation
$ python -m monai.bundle run \\
    --config_file configs/inference.json \\
    --dataset_dir /data/Task09_Spleen
`}
        />
      </A>
      <A k="right" d={400}>
        <div style={{ marginTop: 22 }}>
          <CodeBlock w={990} size={20} title="python" code={`model = monai.bundle.load("spleen_ct_segmentation", bundle_dir="bundles")`} />
        </div>
      </A>
      <A d={550}>
        <div style={{ marginTop: 22, fontSize: 23, lineHeight: 1.45, color: C.muted }}>
          The default source, <code style={{ fontFamily: MONO }}>monaihosting</code>, tries Hugging Face first. Set <code style={{ fontFamily: MONO }}>BUNDLE_DOWNLOAD_SRC</code> to change it.
        </div>
      </A>
    </Box>
  </Frame>
);

const AutoStage = ({ n, title, body, d }: { n: string; title: string; body: string; d: number }) => (
  <A k="pop" d={d} dur={550}>
    <div style={{ width: 360, height: 178, boxSizing: 'border-box', padding: '22px 26px', borderRadius: 16, background: C.white, border: `2px solid ${C.rule}` }}>
      <div style={{ fontFamily: MONO, fontSize: 21, color: C.tealText, fontWeight: 600 }}>{n}</div>
      <div style={{ marginTop: 6, fontSize: 30, fontWeight: 700 }}>{title}</div>
      <div style={{ marginTop: 6, fontSize: 22, lineHeight: 1.35, color: C.muted }}>{body}</div>
    </div>
  </A>
);

const Auto3DSeg: Page = () => (
  <Frame chapter="03 · MONAI Core" tone="tint">
    <Header eyebrow="Auto3DSeg" title="Auto3DSeg turns a datalist into a tuned ensemble." sub="Analyse the data, generate algorithms, train and tune them, then ensemble the best." />
    <Box x={120} y={316} w={1680} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <AutoStage d={100} n="01" title="Data analysis" body="Spacing, intensity, shapes, label stats" />
      <Arrow w={48} color={C.blue} dashed />
      <AutoStage d={250} n="02" title="Algorithm gen" body="Templates configured from the analysis" />
      <Arrow w={48} color={C.blue} dashed />
      <AutoStage d={400} n="03" title="Train + tune" body="Multi-GPU, multi-node, hyperparameter search" />
      <Arrow w={48} color={C.blue} dashed />
      <AutoStage d={550} n="04" title="Ensemble" body="Best folds combined for inference" />
    </Box>
    <Box x={120} y={546} w={900}>
      <A d={700}>
        <CodeBlock
          w={900}
          size={22}
          title="autorunner.py"
          code={`
from monai.apps.auto3dseg import AutoRunner
runner = AutoRunner(work_dir="./work", input={
    "modality": "CT", "datalist": "datalist.json",
    "dataroot": "data"})
runner.run()
`}
        />
      </A>
      <A d={800}>
        <div style={{ marginTop: 16 }}>
          <CodeBlock w={900} size={20} lang="sh" title="or from the shell" code={`$ python -m monai.apps.auto3dseg AutoRunner run --input=./task.yaml`} />
        </div>
      </A>
    </Box>
    <Box x={1070} y={546} w={730}>
      <A k="right" d={900}>
        <Card kicker="Default algorithm templates" h={396}>
          <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <MonoChip>segresnet</MonoChip>
            <MonoChip>segresnet2d</MonoChip>
            <MonoChip>dints</MonoChip>
            <MonoChip>swinunetr</MonoChip>
          </div>
          <div style={{ marginTop: 22, fontSize: 24, lineHeight: 1.45, color: C.muted }}>
            For nnU-Net, <code style={{ fontFamily: MONO, color: C.ink }}>monai.apps.nnunet.nnUNetV2Runner</code> runs it with the same datalist.
          </div>
          <div style={{ marginTop: 14, fontSize: 22, lineHeight: 1.4, color: C.muted }}>Since 1.6, Auto3DSeg saves state as JSON instead of pickle.</div>
        </Card>
      </A>
    </Box>
  </Frame>
);

const GenCol = ({ title, items, d, accent }: { title: string; items: string[]; d: number; accent: string }) => (
  <A d={d}>
    <div style={{ padding: '22px 26px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}`, borderTop: `6px solid ${accent}`, height: 300, boxSizing: 'border-box' }}>
      <div style={{ fontSize: 28, fontWeight: 700 }}>{title}</div>
      {items.map((it) => (
        <div key={it} style={{ marginTop: 8, fontFamily: MONO, fontSize: 21, color: C.soft }}>
          {it}
        </div>
      ))}
    </div>
  </A>
);

const Generative: Page = () => (
  <Frame chapter="03 · MONAI Core">
    <Header eyebrow="Generative AI in Core" title="Diffusion models are part of MONAI Core." sub="MONAI Generative merged into Core between 1.3 and 1.5. NV-Generate uses the same parts." />
    <Box x={120} y={316} w={960}>
      <A k="left" d={100}>
        <CodeBlock
          w={960}
          size={21}
          title="ddpm.py"
          code={`
from monai.inferers import DiffusionInferer
from monai.networks.nets import DiffusionModelUNet
from monai.networks.schedulers import DDPMScheduler
net = DiffusionModelUNet(spatial_dims=2, in_channels=1,
    out_channels=1, channels=(128, 256, 256),
    attention_levels=(False, True, True),
    num_res_blocks=1, num_head_channels=256).cuda()
inferer = DiffusionInferer(DDPMScheduler(num_train_timesteps=1000))
noise = torch.randn_like(x)              # x: B×1×64×64
t = torch.randint(0, 1000, (x.shape[0],), device=x.device)
loss = F.mse_loss(inferer(x, net, noise, t), noise)
img = inferer.sample(torch.randn(1, 1, 64, 64, device="cuda"), net)
`}
        />
      </A>
    </Box>
    <Box x={1130} y={316} w={670} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
      <GenCol d={250} accent={C.teal} title="Networks" items={['DiffusionModelUNet', 'AutoencoderKL', 'VQVAE', 'ControlNet', 'SPADE…UNet']} />
      <GenCol d={330} accent={C.blue} title="Schedulers" items={['DDPMScheduler', 'DDIMScheduler', 'PNDMScheduler', 'RFlowScheduler']} />
    </Box>
    <Box x={1130} y={642} w={670}>
      <A d={420}>
        <div style={{ padding: '22px 26px', borderRadius: 16, background: C.navy, color: C.white }}>
          <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.16em', color: C.teal }}>INFERERS</div>
          <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 21, lineHeight: 1.6 }}>DiffusionInferer · LatentDiffusionInferer · ControlNet variants</div>
          <div style={{ marginTop: 12, fontSize: 23, lineHeight: 1.4, color: 'rgba(255,255,255,0.75)' }}>NV-Generate uses RFlowScheduler for ~33× faster sampling (chapter 05).</div>
        </div>
      </A>
    </Box>
  </Frame>
);

const Site = ({ x, y, label, d }: { x: number; y: number; label: string; d: number }) => (
  <Box x={x - 130} y={y - 70} w={260} h={140}>
    <A k="pop" d={d} dur={500}>
      <div style={{ width: 260, height: 140, boxSizing: 'border-box', padding: '18px 22px', borderRadius: 18, background: C.white, border: `2px solid ${C.rule}`, textAlign: 'center' }}>
        <div style={{ fontSize: 28, fontWeight: 700 }}>{label}</div>
        <div style={{ marginTop: 8, fontSize: 21, color: C.muted }}>private data stays here</div>
        <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 19, color: C.tealText }}>MonaiAlgo · Bundle</div>
      </div>
    </A>
  </Box>
);

const Federated: Page = () => {
  const hub = { x: 580, y: 640 };
  const sites = [
    { x: 280, y: 400, label: 'Hospital A' },
    { x: 880, y: 400, label: 'Hospital B' },
    { x: 580, y: 880, label: 'Research site' },
  ];
  return (
    <Frame chapter="03 · MONAI Core" tone="tint">
      <Header eyebrow="Federated learning" title="Train across institutions without moving the data." />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        {sites.map((s) => (
          <line key={s.label} x1={hub.x} y1={hub.y} x2={s.x} y2={s.y} stroke={C.blue} strokeOpacity={0.35} strokeWidth={4} strokeDasharray="10 10" className="mw-loop" style={{ animation: 'mw-march 1.6s linear infinite' }} />
        ))}
      </svg>
      {sites.map((s, i) => (
        <Traveller key={`up-${s.label}`} path={`M ${s.x} ${s.y} L ${hub.x} ${hub.y}`} dur={2600} delay={800 + i * 500} color={C.teal} size={14} />
      ))}
      {sites.map((s, i) => (
        <Traveller key={`down-${s.label}`} path={`M ${hub.x} ${hub.y} L ${s.x} ${s.y}`} dur={2600} delay={2100 + i * 500} color={C.blue} size={14} />
      ))}
      <Box x={hub.x - 120} y={hub.y - 70} w={240} h={140}>
        <A k="pop" d={100} dur={600}>
          <div style={{ width: 240, height: 140, borderRadius: 18, background: C.navy, color: C.white, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>FL server</div>
            <div style={{ marginTop: 6, fontSize: 21, color: C.tealSoft }}>aggregates weights</div>
          </div>
        </A>
      </Box>
      <Site x={sites[0].x} y={sites[0].y} label={sites[0].label} d={250} />
      <Site x={sites[1].x} y={sites[1].y} label={sites[1].label} d={350} />
      <Site x={sites[2].x} y={sites[2].y} label={sites[2].label} d={450} />
      <Box x={1110} y={300} w={690}>
        <A k="right" d={300}>
          <Num n="01" title="Client API in Core" body="monai.fl.client.MonaiAlgo wraps a Bundle so any FL platform can drive training and evaluation." />
        </A>
        <div style={{ height: 34 }} />
        <A k="right" d={420}>
          <Num n="02" title="Platform-agnostic" body="NVIDIA FLARE supports MONAI natively; other frameworks call the same client API." />
        </A>
        <div style={{ height: 34 }} />
        <A k="right" d={540}>
          <Num n="03" title="Community-owned" body="The Data Quality + Federated Learning working group standardizes workflows and data compatibility." />
        </A>
        <div style={{ height: 34 }} />
        <A k="right" d={660}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 23, color: C.muted }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: C.teal }} /> model updates
            <span style={{ width: 14, height: 14, borderRadius: 7, background: C.blue, marginLeft: 20 }} /> global model
          </div>
        </A>
      </Box>
    </Frame>
  );
};

// Variant of DividerCore for decks without the walkthroughs: its topic list matches what they include.
const DividerCoreTour: Page = () => (
  <Divider
    num="03"
    title="MONAI Core"
    sub="Medical imaging building blocks for PyTorch. Use the ones you need and keep your own training loop."
    items={['Building blocks', 'Transforms', 'Data + caching', 'Networks', 'Losses + metrics', 'Bundles', 'Auto3DSeg', 'Generative', 'Federated']}
  />
);

DividerCoreTour.transition = bloom;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Core
  DividerCore: `Chapter three is MONAI Core. It takes about 45 minutes, including the walkthrough.`,
  // Core primitives
  CorePrimitives: `There are five groups of building blocks. Click through them one at a time.

I/O covers DICOM, NIfTI, whole-slide images, and video. Version 1.6.1 added GPU DICOM decoding with nvImageCodec.
The other four groups are transforms, networks, losses and training utilities, and metrics and inference.

The box on the right has the main message. Your training loop stays standard PyTorch.`,
  // Transforms
  Transforms: `Every image in MONAI is a MetaTensor that carries its affine, so MONAI tracks changes to spacing and orientation. Dictionary transforms, the ones ending in "d", keep the image and label in sync.

Two features are worth pointing out. Compose(lazy=True) combines resampling steps so MONAI interpolates the image only once. Invertd maps predictions back to the original scan, which you need for test-time augmentation and for writing results back to DICOM.`,
  // Caching
  DataCaching: `This is the easiest speed-up to overlook.

Everything to the left of the divider is deterministic: loading, orienting, resampling, windowing, and cropping. Run it once and cache the result. Only the random augmentations need to run every epoch.

Choose a cache to match your setup: CacheDataset keeps data in RAM, PersistentDataset writes to disk, SmartCacheDataset handles data larger than memory, and ThreadDataLoader works well when the cache is on the GPU. The acceleration tutorials combine these with mixed precision.`,
  // Networks
  Networks: `These are reference architectures. Each one is a standard nn.Module and supports 2D and 3D.

Version 1.6.1 added NaViT and HyenaNDUNETR. HyenaNDUNETR needs the monai[hyena] extra. VISTA3D, the network behind NV-Segment, and the diffusion networks are also in Core.

The last card matters most. You can bring your own model and still use MONAI's I/O, transforms, and metrics.`,
  // Losses + metrics
  LossesMetrics: `The losses handle class imbalance. They include Dice variants, Tversky, focal loss, and Hausdorff-distance and clDice losses for thin structures. Version 1.6 added AUCMLoss (AUC-margin) and MCCLoss.

The metrics are the standard ones for evaluating segmentations: Dice, Hausdorff, surface distance, and surface Dice. Version 1.6 added EmbeddingCollapseMetric for self-supervised training, and 1.6.1 added AbsoluteVolumeDifferenceMetric.

At the bottom, sliding_window_inference runs a model trained on patches over a full volume and blends the overlapping outputs.`,
  // Bundles
  Bundles: `A Bundle is a folder that holds the training and inference configs, metadata with versions and I/O specs, the weights, and documentation including the licence.

Since 1.5, Hugging Face has hosted the Model Zoo. The default "monaihosting" source checks Hugging Face first, and you can change it with the BUNDLE_DOWNLOAD_SRC environment variable.

The install line adds the extras that downloading and running a Bundle need. monai[all] also works, but it's a large install.

monai.bundle.load gets you the network with its weights in one line.`,
  // Auto3DSeg
  Auto3DSeg: `Auto3DSeg automates the steps of building a segmentation model. It analyses the dataset, generates algorithm configs from templates, trains and tunes them across GPUs and nodes, and then builds an ensemble.

The default templates are SegResNet, SegResNet2D, DiNTS, and SwinUNETR. If your lab already uses nnU-Net, nnUNetV2Runner runs it from the same datalist.

One security note. Since 1.6, Auto3DSeg saves algorithm state as JSON instead of pickle.`,
  // Generative
  Generative: `Diffusion models are part of Core now. MONAI Generative merged in between versions 1.3 and 1.5.

The code shows a complete DDPM training step and sampling call, using a network, a scheduler, and an inferer. If you swap DDPMScheduler for RFlowScheduler you get rectified-flow sampling, the same change that made NV-Generate about 33 times faster.`,
  // Federated
  Federated: `Federated learning lets you train across institutions without moving the data.

MONAI's client API, MonaiAlgo, wraps a Bundle so an FL platform can run it. NVIDIA FLARE supports it directly, and the Data Quality and Federated Learning working group maintains standard workflows.

In the animation, blue shows the global model going out to the sites and teal shows the local updates coming back.`,
  // Divider: MONAI Core (tour only)
  DividerCoreTour: `Chapter three is MONAI Core, the building blocks you combine into a pipeline. We'll spend one page on each group.`,
};
// </notes>
