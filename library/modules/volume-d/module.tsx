/**
 * Module volume-d: section dividers and the examples page for "401 · Volume D: 3D segmentation and inference".
 *
 * Hand-written for the library. Dividers use the course layer's SectionDividerPage, so they number themselves by
 * their position in the deck. The examples page introduces the two models the course pages use, with the course's
 * own figures of each dataset. VolD_Sources lists only the sources this deck cites; the full course lists stay on the
 * course-sources-w06 and -w07 pages.
 */
import VolD_imgHippo from '@assets/course/w06/hippocampus_overlay.png';
import VolD_imgSpleen from '@assets/course/w06/spleen_patch.png';

/** One of the two example models: a name, where its weights come from, a real image of its data, and four facts. */
const VolD_Model = ({
  name,
  origin,
  src,
  alt,
  caption,
  rows,
}: {
  name: string;
  origin: string;
  src: string;
  alt: string;
  caption: string;
  rows: [string, string][];
}) => (
  <div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
      <span style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.2, color: C.ink }}>{name}</span>
      <span style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.tealText }}>{origin}</span>
    </div>
    <div style={{ marginTop: 18 }}>
      <CkShot src={src} w={800} h={287} fit="contain" dark alt={alt} caption={caption} />
    </div>
    <div style={{ marginTop: 8 }}>
      {rows.map(([k, v]) => (
        <KV key={k} kw={180} k={k} v={v} />
      ))}
    </div>
  </div>
);

const VolD_Examples: Page = () => (
  <ConceptPage
    week={6}
    chapter="The examples"
    eyebrow="The examples"
    title="Most examples use one of two models."
    split={800}
    gap={80}
    left={
      <VolD_Model
        name="Hippocampus UNet"
        origin="Trained by the course"
        src={VolD_imgHippo}
        alt="hippocampus_001 in axial, coronal and sagittal planes with the anterior and posterior labels"
        caption="hippocampus_001: anterior (1) in orange, posterior (2) in yellow."
        rows={[
          ['Data', 'MSD Task04 · MR · 260 crops'],
          ['Labels', '2 parts, each 2 to 3% of voxels'],
          ['Training', 'UNet, 32³ patches, 50 epochs'],
          ['Split', '182 / 39 / 39, by case'],
        ]}
      />
    }
    right={
      <VolD_Model
        name="Spleen model"
        origin="Downloaded bundle"
        src={VolD_imgSpleen}
        alt="A 96 by 96 by 96 voxel patch around the spleen in three planes, with the spleen label"
        caption="spleen_10: one 96³ training patch, spleen in yellow."
        rows={[
          ['Data', 'MSD Task09 · CT'],
          ['Bundle', 'spleen_ct_segmentation 0.5.9'],
          ['Training', 'residual UNet, 96³ patches'],
          ['Weights', 'Model Zoo, Apache-2.0'],
        ]}
      />
    }
  />
);

const VolD_Div1: Page = () => (
  <SectionDividerPage
    week={6}
    n={1}
    title="Networks that fit in GPU memory"
    sub="Four networks share one interface. Input size rules and activation memory decide what you can train."
    items={['UNet', 'BasicUNet', 'SegResNet', 'SwinUNETR', 'Input size rules', 'Activation memory', 'AMP']}
  />
);

VolD_Div1.transition = bloom;

const VolD_Div2: Page = () => (
  <SectionDividerPage
    week={6}
    n={2}
    title="Losses and the metric you report"
    sub="Dice-family losses for structures that fill 2 to 3% of the volume, and a Dice that leaves the background out."
    items={['DiceCELoss', 'DiceFocalLoss', 'TverskyLoss', 'to_onehot_y', 'include_background', 'DiceMetric', 'Training recipe']}
  />
);

VolD_Div2.transition = bloom;

const VolD_Div3: Page = () => (
  <SectionDividerPage
    week={7}
    n={3}
    title="Sliding windows and inversion"
    sub="Run a patch-trained model over a whole CT, then bring its prediction back to the scan's own grid."
    items={['SlidingWindowInferer', 'roi_size', 'overlap', 'Invertd', 'AsDiscreted']}
  />
);

VolD_Div3.transition = bloom;

const VolD_Div4: Page = () => (
  <SectionDividerPage
    week={7}
    n={4}
    title="Evaluation per case"
    sub="Boundary distances in millimetres, the cases a metric cannot score, and the worst cases read one by one."
    items={['HausdorffDistanceMetric', 'SurfaceDistanceMetric', 'SurfaceDiceMetric', 'Empty predictions', 'blend_images']}
  />
);

VolD_Div4.transition = bloom;

const VolD_Sources: Page = () => (
  <SourcesPage
    week={7}
    sub="Numbers come from MONAI Core course runs on MONAI 1.6.1 and PyTorch 2.14, October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'networks/nets/unet.py, basic_unet.py, segresnet.py, swin_unetr.py',
          'losses/dice.py, tversky.py; metrics/meandice.py',
          'data/dataset.py (CacheDataset caching rule)',
          'inferers/inferer.py, utils.py (sliding windows)',
          'transforms/post/dictionary.py (Invertd), io/dictionary.py',
          'metrics/hausdorff_distance.py, surface_*.py',
          'visualize/utils.py (blend_images)',
        ],
      },
      {
        title: 'Networks and memory',
        items: [
          'Ronneberger et al. U-Net. MICCAI 2015',
          'Cicek et al. 3D U-Net. MICCAI 2016',
          'Kerfoot et al. Residual U-Net. STACOM 2018',
          'Myronenko. SegResNet. BrainLes 2018',
          'Hatamizadeh et al. Swin UNETR. BrainLes 2021',
          'Wu and He. Group normalization. ECCV 2018',
          'Micikevicius et al. Mixed precision. ICLR 2018',
          'PyTorch docs: AMP, CUDA memory, FAQ',
        ],
      },
      {
        title: 'Losses and metrics',
        items: [
          'Milletari et al. V-Net (soft Dice). 3DV 2016',
          'Salehi et al. Tversky loss. MLMI 2017',
          'Lin et al. Focal loss. ICCV 2017',
          'Isensee et al. nnU-Net. Nat Methods 2021',
          'Huttenlocher et al. Hausdorff. IEEE TPAMI 1993',
          'Nikolov et al. Surface Dice. J Med Internet Res 2021',
          'Taha and Hanbury. BMC Med Imaging 2015',
          'Maier-Hein, Reinke et al. Metrics Reloaded. Nat Methods 2024',
        ],
      },
      {
        title: 'Data and models',
        items: [
          'Antonelli et al. MSD. Nat Commun 2022 (CC BY-SA 4.0)',
          'Simpson et al. arXiv:1902.09063 (Task04: 195 subjects)',
          'Model Zoo spleen_ct_segmentation 0.5.9, Apache-2.0',
          'spleen bundle configs: inference.json, train.json',
          'MONAI Core course (not yet published)',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // The two example models
  VolD_Examples: `Most examples in this talk use one of two models. The metric examples use small toy volumes, so you can check them by hand.

On the left is a UNet that the MONAI Core course trained on MSD Task04, the hippocampus MR set. It has 260 labelled crops at 1 millimetre, with label 1 for the anterior part of the hippocampus and label 2 for the posterior part. In hippocampus_001 each part covers only 2 to 3% of the voxels, and that imbalance drives the choice of loss and metric later on. The course split the cases 182, 39 and 39 and trained on 32-cubed patches for 50 epochs. Task04 has no patient IDs, so the split is by case.

On the right is the spleen_ct_segmentation bundle, version 0.5.9, from the MONAI Model Zoo. It's a residual UNet trained on 96-cubed patches of CT from MSD Task09, and its weights are downloaded, under the Apache 2.0 licence. The image shows one 96-cubed patch cut from spleen_10. The inference examples use this model, because it comes with a documented inference configuration.`,
  // Divider: networks and GPU memory
  VolD_Div1: `This section chooses a network you can train. Four MONAI networks share one interface, but they accept different input sizes and keep very different amounts of memory per voxel, and that sets the patch and batch size. The examples use the hippocampus data and one spleen CT. It assumes you know what a U-Net is. About 9 minutes.`,
  // Divider: losses and the metric
  VolD_Div2: `This section covers losses that still work when the structure is 2 to 3% of the volume, the three arguments that decide what a Dice loss computes, and why the Dice you report leaves out the background. It ends with the course's training recipe for the hippocampus UNet, which puts the pieces together. It assumes the training loop from Volume C. About 7 minutes.`,
  // Divider: sliding windows and inversion
  VolD_Div3: `In this section the spleen bundle runs over whole CT volumes, and its prediction goes back to the scan's own grid. You need two things for this, a trained model and the preprocessing pipeline it was trained with, and the bundle's inference configuration supplies both. The spleen cases shown here are among the bundle's nine validation cases, which it used to choose its best checkpoint, so its scores on them are a little optimistic. One setting ruins the prediction without raising an error. About 9 minutes.`,
  // Divider: evaluation per case
  VolD_Div4: `The last section compares overlap and boundary metrics, shows what an empty prediction does to a mean, and ends with reading the worst cases. The worked numbers use small toy cubes, so you can check every value by hand, and the overlay shows the hippocampus UNet on a test case. About 7 minutes.`,
  // Sources
  VolD_Sources: `Every number in this talk comes from the MONAI Core course's runs on MONAI 1.6.1 and PyTorch 2.14, or from the sources listed here. The network, loss and metric papers are the originals behind the MONAI classes. Simpson and colleagues describe Task04, and the spleen model is the Apache-2.0 Model Zoo bundle trained on the Medical Segmentation Decathlon. To check an API claim yourself, read the MONAI 1.6.1 source files in the first group.`,
};
// </notes>
