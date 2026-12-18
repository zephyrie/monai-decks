/**
 * Module core-walkthrough: Core walkthrough: train a 3D spleen segmenter
 *
 * 1.0 workshop deck, v1.0.0 pages 28-34. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import imgSpleenPair from '@assets/img/spleen-ct-pred-pair.jpg';

// ── Walkthrough: train a 3D spleen segmenter ─────────────────────────────────

const CORE_STEPS = ['Install', 'Transforms', 'Data + model', 'Train', 'Evaluate', 'Reuse'];

const WalkCoreIntro: Page = () => (
  <WalkIntro
    product="MONAI Core"
    title="Train a 3D spleen segmenter."
    sub="Medical Segmentation Decathlon Task09 (CT). Six steps of standard PyTorch, ending with a reusable Bundle."
    steps={CORE_STEPS}
    needs={['Python ≥ 3.10', 'PyTorch ≥ 2.8', 'NVIDIA GPU', '~1.5 GB dataset']}
    link="github.com/Project-MONAI/tutorials → 3d_segmentation/spleen_segmentation_3d"
  />
);

WalkCoreIntro.transition = bloom;

const WalkCore1: Page = () => (
  <Frame chapter="03 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Core" title="Step 1 · Install and check the environment." />
    <Box x={120} y={278} w={1060}>
      <Terminal
        w={1060}
        size={23}
        cmd='pip install "monai[nibabel,tqdm,ignite,huggingface_hub,requests]"'
        output={['Successfully installed monai-1.6.1', '', '$ python -c "import monai; monai.config.print_config()"', '> MONAI version: 1.6.1', '> Numpy version: 2.x', '> Pytorch version: 2.x (≥ 2.8)']}
      />
    </Box>
    <Explain>
      <A k="right" d={300}>
        <Shot src={imgSpleenPair} w={570} h={374} caption="We'll segment the spleen on abdominal CT." dark />
      </A>
      <A k="right" d={450}>
        <div style={{ marginTop: 26, fontSize: 25, lineHeight: 1.45, color: C.soft }}>
          Extras are opt-in. <code style={{ fontFamily: MONO }}>monai[all]</code> installs every optional reader and integration.
        </div>
      </A>
    </Explain>
    <WalkRail id="core" steps={CORE_STEPS} at={0} />
  </Frame>
);

WalkCore1.transition = morph;

const WalkCore2: Page = () => (
  <Frame chapter="03 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Core" title="Step 2 · Compose medical transforms." />
    <Box x={120} y={270} w={1060}>
      <CodeBlock
        w={1060}
        size={21}
        title="transforms.py"
        hl={[6, 7, 8, 9, 10, 11, 12, 13]}
        code={`
from monai.transforms import (Compose, LoadImaged, Orientationd,
    Spacingd, ScaleIntensityRanged, CropForegroundd,
    RandCropByPosNegLabeld)
keys = ["image", "label"]
train_tf = Compose([
    LoadImaged(keys, ensure_channel_first=True),
    Orientationd(keys, axcodes="RAS"),
    Spacingd(keys, pixdim=(1.5, 1.5, 2), mode=("bilinear", "nearest")),
    ScaleIntensityRanged("image", a_min=-57, a_max=164,
                         b_min=0.0, b_max=1.0, clip=True),
    CropForegroundd(keys, source_key="image", allow_smaller=True),
    RandCropByPosNegLabeld(keys, label_key="label", image_key="image",
        spatial_size=(96, 96, 96), pos=1, neg=1, num_samples=4),
])
`}
      />
    </Box>
    <Explain>
      <Steps>
        <Step>
          <ExplainItem line="6" text="Load NIfTI or DICOM, channel first, and keep the affine." />
        </Step>
        <Step>
          <ExplainItem line="7–8" text="Put every scan in RAS at 1.5 × 1.5 × 2 mm voxels." />
        </Step>
        <Step>
          <ExplainItem line="9–10" text="Window CT to soft tissue, −57 to 164 HU, and scale to [0, 1]." />
        </Step>
        <Step>
          <ExplainItem line="11" text="Crop away air around the body." />
        </Step>
        <Step>
          <ExplainItem line="12–13" text="Sample four 96³ patches per volume, balanced between spleen and background." />
        </Step>
      </Steps>
    </Explain>
    <WalkRail id="core" steps={CORE_STEPS} at={1} />
  </Frame>
);

WalkCore2.transition = morph;

const WalkCore3: Page = () => (
  <Frame chapter="03 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Core" title="Step 3 · Cache the dataset, pick a network and a loss." />
    <Box x={120} y={270} w={1060}>
      <CodeBlock
        w={1060}
        size={21}
        title="setup.py"
        hl={[6, 7, 8, 11, 12, 13, 14]}
        code={`
import torch
from monai.apps import DecathlonDataset
from monai.data import DataLoader
from monai.losses import DiceCELoss
from monai.networks.nets import UNet
train_ds = DecathlonDataset(root_dir=".", task="Task09_Spleen",
    section="training", transform=train_tf, download=True,
    cache_rate=1.0, num_workers=4)
train_loader = DataLoader(train_ds, batch_size=2, shuffle=True,
                          num_workers=4)
model = UNet(spatial_dims=3, in_channels=1, out_channels=2,
             channels=(16, 32, 64, 128, 256), strides=(2, 2, 2, 2),
             num_res_units=2).cuda()
loss_fn = DiceCELoss(to_onehot_y=True, softmax=True)
opt = torch.optim.AdamW(model.parameters(), lr=1e-4)
`}
      />
    </Box>
    <Explain>
      <Steps>
        <Step>
          <ExplainItem line="6–8" text={<>Downloads Task09 and, with <code style={{ fontFamily: MONO }}>cache_rate=1.0</code>, caches every deterministic transform.</>} />
        </Step>
        <Step>
          <ExplainItem line="9" text="A MONAI DataLoader is a torch DataLoader that handles MetaTensors." />
        </Step>
        <Step>
          <ExplainItem line="11–13" text="Build a residual 3D U-Net. Swap in SwinUNETR or SegResNet with one line." />
        </Step>
        <Step>
          <ExplainItem line="14" text="Dice plus cross-entropy copes with the spleen being a tiny part of the volume." />
        </Step>
      </Steps>
    </Explain>
    <WalkRail id="core" steps={CORE_STEPS} at={2} />
  </Frame>
);

WalkCore3.transition = morph;

const WalkCore4: Page = () => (
  <Frame chapter="03 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Core" title="Step 4 · Train in plain PyTorch." />
    <Box x={120} y={270} w={1060}>
      <CodeBlock
        w={1060}
        size={23}
        title="train.py"
        hl={[1, 7, 8, 9, 10]}
        code={`
scaler = torch.amp.GradScaler("cuda")
for epoch in range(300):
    model.train()
    for batch in train_loader:
        x, y = batch["image"].cuda(), batch["label"].cuda()
        opt.zero_grad(set_to_none=True)
        with torch.autocast("cuda", dtype=torch.float16):
            loss = loss_fn(model(x), y)
        scaler.scale(loss).backward()
        scaler.step(opt)
        scaler.update()
`}
      />
    </Box>
    <Explain>
      <A k="right" d={200}>
        <div style={{ padding: '30px 32px', borderRadius: 'var(--osd-radius)', background: C.light, borderLeft: `8px solid ${C.teal}` }}>
          <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.25 }}>No MONAI-specific trainer required.</div>
          <div style={{ marginTop: 14, fontSize: 25, lineHeight: 1.45, color: C.soft }}>Mixed precision, DDP, torch.compile, and your loggers all work unchanged.</div>
        </div>
      </A>
      <A k="right" d={350}>
        <div style={{ marginTop: 28, fontSize: 25, lineHeight: 1.45, color: C.muted }}>
          For a managed loop, <code style={{ fontFamily: MONO, color: C.ink }}>monai.engines.SupervisedTrainer</code> adds event handlers, checkpoints, and validation. Bundles use it.
        </div>
      </A>
      <A k="right" d={500}>
        <div style={{ marginTop: 24, fontSize: 23, lineHeight: 1.45, color: C.muted }}>
          On bf16 hardware, use <code style={{ fontFamily: MONO }}>dtype=torch.bfloat16</code> and drop the scaler.
        </div>
      </A>
    </Explain>
    <WalkRail id="core" steps={CORE_STEPS} at={3} />
  </Frame>
);

WalkCore4.transition = morph;

const WalkCore5: Page = () => (
  <Frame chapter="03 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Core" title="Step 5 · Evaluate on whole volumes." />
    <Box x={120} y={270} w={1060}>
      <CodeBlock
        w={1060}
        size={21}
        title="evaluate.py"
        hl={[5, 6, 7, 12, 13, 14]}
        code={`
from monai.data import decollate_batch
from monai.inferers import sliding_window_inference
from monai.metrics import DiceMetric
from monai.transforms import AsDiscrete
dice = DiceMetric(include_background=False, reduction="mean")
post_pred = AsDiscrete(argmax=True, to_onehot=2)
post_label = AsDiscrete(to_onehot=2)
model.eval()
with torch.no_grad():
    for b in val_loader:
        x, y = b["image"].cuda(), b["label"].cuda()
        logits = sliding_window_inference(x, (160, 160, 160), 4, model)
        dice(y_pred=[post_pred(p) for p in decollate_batch(logits)],
             y=[post_label(t) for t in decollate_batch(y)])
print("mean Dice:", dice.aggregate().item())
`}
      />
    </Box>
    <Explain>
      <A k="right" d={200}>
        <Shot src={imgSpleenPair} w={570} h={374} dark caption="Case spleen_61, held out from training, and the spleen Bundle's prediction (Dice 0.97)." />
      </A>
      <A k="right" d={350}>
        <div style={{ marginTop: 22, fontSize: 24, lineHeight: 1.45, color: C.soft }}>
          <code style={{ fontFamily: MONO }}>val_loader</code> uses <code style={{ fontFamily: MONO }}>section="validation"</code>, <code style={{ fontFamily: MONO }}>batch_size=1</code>, and no random crops.
        </div>
      </A>
    </Explain>
    <WalkRail id="core" steps={CORE_STEPS} at={4} />
  </Frame>
);

WalkCore5.transition = morph;

const WalkCore6: Page = () => (
  <Frame chapter="03 · Technical walkthrough">
    <Header eyebrow="Technical walkthrough · MONAI Core" title="Step 6 · Start from a pretrained Bundle instead." />
    <Box x={120} y={270} w={1060}>
      <CodeBlock
        w={1060}
        size={22}
        title="bundle.py"
        code={`
from monai.bundle import create_workflow, download
download(name="spleen_ct_segmentation", bundle_dir="bundles")
root = "bundles/spleen_ct_segmentation"
wf = create_workflow(config_file=f"{root}/configs/inference.json",
    workflow_type="infer", bundle_root=root,
    dataset_dir="/data/Task09_Spleen")   # calls initialize()
wf.run()
wf.finalize()
`}
      />
    </Box>
    <Explain>
      <Steps>
        <Step>
          <ExplainItem line="2" text="Download a versioned model and its configs from the Model Zoo on Hugging Face." />
        </Step>
        <Step>
          <ExplainItem line="4–6" text="create_workflow runs one of the Bundle's configs: train.json to train or fine-tune, inference.json to predict. Override any key." />
        </Step>
        <Step>
          <ExplainItem line="next" text="The same Bundle loads into MONAI Label for annotation and into Deploy for clinical apps." />
        </Step>
      </Steps>
    </Explain>
    <WalkRail id="core" steps={CORE_STEPS} at={5} />
  </Frame>
);

WalkCore6.transition = morph;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Walkthrough intro: Core
  WalkCoreIntro: `This first technical walkthrough shows how to train a 3D spleen segmenter on Task 09 of the Medical Segmentation Decathlon.

We'll read through the code together rather than run it now. Everything on these slides matches MONAI 1.6.1. To run it yourself later you'll need a CUDA GPU, Python 3.10 or later, and about 1.5 GB for the dataset. The full notebook is in the tutorials repo.

There are six steps, and the bar at the bottom of each page shows where we are.`,
  // Step 1
  WalkCore1: `Install MONAI with the NIfTI reader, progress bars, the ignite engines that Bundles use, and huggingface_hub and requests for downloading Bundles in Step 6. Then run print_config to confirm the versions.

monai[all] installs every optional reader and integration. It's useful, but it's a large install.`,
  // Step 2
  WalkCore2: `Go through the transform chain line by line. Each click reveals the next note.
Load with the channel first, reorient to RAS, resample to 1.5 × 1.5 × 2 mm, window the CT to the soft-tissue range of −57 to 164 HU, crop to the body, and sample four 96-cubed patches balanced between spleen and background.

Everything up to CropForeground is deterministic, so the dataset caches those results.`,
  // Step 3
  WalkCore3: `DecathlonDataset downloads Task 09 and caches it. The root_dir has to exist already, and "." works.

A residual 3D U-Net is the standard baseline, and switching to SwinUNETR or SegResNet takes one line.

DiceCE loss copes with the imbalance, since the spleen fills only a small part of the volume.`,
  // Step 4
  WalkCore4: `This is the whole training loop, and it's ordinary PyTorch 2.8 mixed precision: GradScaler, autocast, and step.

There's nothing MONAI-specific here. If you want a managed loop with handlers and checkpoints, use SupervisedTrainer, which is what Bundles use. On bf16 hardware you can drop the scaler.`,
  // Step 5
  WalkCore5: `We evaluate on whole volumes. sliding_window_inference runs the model over 160-cubed windows, AsDiscrete applies argmax and one-hot encoding, and DiceMetric scores the result without the background channel.

Use the validation section with no random crops and a batch size of one, and reset the metric between epochs. Compare your curve with the reference run in the tutorial notebook.

The image is real output: the pretrained spleen Bundle from Step 6, which uses the same network, on spleen_61, a case its training held out. Its Dice against the expert label is 0.97.`,
  // Step 6
  WalkCore6: `You can also skip training. Download the pretrained spleen Bundle and run its inference config.

create_workflow reads the Bundle's inference config, and you can override any key, such as dataset_dir. The train.json next to it retrains or fine-tunes the model.

The same Bundle loads into MONAI Label for annotation and into Deploy for a clinical app, which leads into the next two chapters.`,
};
// </notes>
