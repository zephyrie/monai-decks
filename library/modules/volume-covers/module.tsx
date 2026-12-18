/**
 * Module volume-covers: Covers for the 401 volumes
 *
 * Hand-written for the library. One cover per volume of deep dives copied from the MONAI Core course, styled like
 * the course cover (course-layer components) without the week labels.
 */

const VolumeCover = ({ letter, title, subtitle, weeks }: { letter: string; title: string; subtitle: string; weeks: string }) => (
  <CkFrame tone="brand">
    <CkNetworkField w={1920} h={1080} n={60} seed={letter.charCodeAt(0) * 13} opacity={0.45} />
    <CkRings size={1000} style={{ left: 970, top: -10 }} />
    <Box x={1120} y={140} w={700} h={700} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CkA k="fade" d={200} dur={1200}>
        <div
          aria-hidden
          style={{
            fontFamily: 'var(--osd-font-display)',
            fontSize: 520,
            fontWeight: 700,
            lineHeight: 1,
            color: 'transparent',
            WebkitTextStroke: `4px ${C.tealSoft}`,
          }}
        >
          {letter}
        </div>
      </CkA>
    </Box>
    <Box x={120} y={130} w={920}>
      <CkA k="fade" dur={900}>
        <img src={logoWhite} alt="MONAI" style={{ height: 96 }} />
      </CkA>
      <CkA d={200}>
        <div style={{ marginTop: 52, fontSize: 24, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.tealSoft }}>
          MONAI deep dives
        </div>
      </CkA>
      <CkA d={280}>
        <div style={{ marginTop: 22, display: 'flex', gap: 14 }}>
          <CkTag tone="solid">401 · Volume {letter}</CkTag>
          <CkTag tone="ghost">{weeks}</CkTag>
        </div>
      </CkA>
      <CkA d={360}>
        <h1 style={{ margin: '30px 0 0', fontFamily: 'var(--osd-font-display)', fontSize: title.length > 26 ? 84 : 100, fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.025em' }}>
          {title}
        </h1>
      </CkA>
      <CkA d={480}>
        <p style={{ margin: '30px 0 0', fontSize: 34, lineHeight: 1.4, color: 'rgba(255,255,255,0.85)', maxWidth: 880 }}>{subtitle}</p>
      </CkA>
    </Box>
    <Box x={120} y={966} w={1400} style={{ fontSize: 22, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}>
      Adapted from the MONAI Core course (not yet published) · Apache 2.0 · MONAI {COURSE.monai}
    </Box>
  </CkFrame>
);

const VolACover: Page = () => (
  <VolumeCover
    letter="A"
    title="Foundations of PyTorch and medical imaging"
    subtitle="Tensors and one training step in PyTorch, then what a medical image measures and how MONAI loads and orients it."
    weeks="Assumes basic Python"
  />
);

const VolBCover: Page = () => (
  <VolumeCover
    letter="B"
    title="Transforms"
    subtitle="Preprocessing for CT and MR, augmentation that keeps labels correct, patch sampling, seeding, and testing your own transform."
    weeks="Assumes PyTorch and image geometry"
  />
);

const VolCCover: Page = () => (
  <VolumeCover
    letter="C"
    title="Data and training"
    subtitle="Datasets and caching, patient-level splits, a training loop with sanity checks, and per-class metrics."
    weeks="Assumes PyTorch and MONAI transforms"
  />
);

const VolDCover: Page = () => (
  <VolumeCover
    letter="D"
    title="3D segmentation and inference"
    subtitle="Fit a network in GPU memory, train with Dice losses, run sliding-window inference and evaluate each case on the scan's own grid."
    weeks="Assumes the training loop and Dice"
  />
);

const VolECover: Page = () => (
  <VolumeCover
    letter="E"
    title="Bundles and reporting"
    subtitle="Read a Bundle's configs, reuse a Model Zoo model safely, and report results per case and class."
    weeks="Assumes segmentation training in MONAI"
  />
);

const VolFCover: Page = () => (
  <VolumeCover
    letter="F"
    title="Working with coding agents"
    subtitle="Write prompt cards and an AGENTS.md an agent can follow, then review and verify the MONAI code it writes."
    weeks="Assumes MONAI basics"
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Volume A cover
  VolACover: `This talk covers the foundations in five short sections. The first two cover PyTorch tensors and one training step, enough to read MONAI code. The last three cover what a medical image measures, how an affine gives the position of every voxel in the patient and how MONAI loads it, and how to reorient a volume without swapping left and right. It takes about 40 minutes.

The slides, figures and code are adapted from a MONAI Core course that is not yet published. The course ran the code with MONAI 1.6.1. The code blocks are excerpts, so they leave out imports and data setup. To run similar code, use the public MONAI tutorials on the next-step page. Each section starts with a divider, so you can also present one section on its own.`,
  // Volume B cover
  VolBCover: `This talk covers MONAI transforms in four sections. It explains why medical images need preprocessing, builds a preprocessing pipeline for CT and MR with dictionary transforms, shows augmentation that keeps labels correct, and ends with patch sampling, seeding and a random transform of your own. Plan on about 40 minutes. The two audience questions are both in the last section.

The examples use the spleen CT scans of the Medical Segmentation Decathlon. The slides, figures and code are adapted from a MONAI Core course that is not yet published, which ran the code and made the figures with MONAI 1.6.1. The code blocks are excerpts that leave out imports and data setup. The MONAI spleen tutorial on the next-step page runs a similar pipeline end to end. Inverting a pipeline and lazy resampling are left out. Volume D covers Invertd, which maps a prediction back onto the original scan.`,
  // Volume C cover
  VolCCover: `This talk covers four things, in order. First, which dataset class to use and what it caches. Second, how to split data by patient and keep the split as a file. Third, how to set up a training loop with two sanity checks before the first epoch. Fourth, how to compute metrics per class with MONAI's post transforms. It runs about 40 minutes, and each section starts with a numbered divider, so you can present one on its own.

The data and split examples use the Medical Segmentation Decathlon's Task04 hippocampus MR crops. The training examples use MedNIST, six classes of small 2D medical images, and the metric examples use a toy array and synthetic scores. The pages are adapted from the MONAI Core course, which isn't published yet, and the measured numbers come from the course's runs with MONAI 1.6.1.`,
  // Volume D cover
  VolDCover: `This talk covers 3D segmentation with MONAI in four sections, and most examples use one of two models, a hippocampus UNet and the spleen bundle from the Model Zoo. The first section chooses a network and a patch size that fit in GPU memory. The second covers the Dice-family losses and the metric to report, and ends with a training recipe. The third runs a trained model over whole scans with sliding windows and maps the prediction back to the scan's own grid. The fourth evaluates each case with boundary metrics. It runs about 40 minutes.

The slides, figures and code are adapted from a MONAI Core course that is not yet published. The course ran its code on MONAI 1.6.1, and every number comes from its runs or from the sources page at the end. The course's pages on test-time augmentation and post-processing are in the library if you want to add them.`,
  // Volume E cover
  VolECover: `This talk is about how a trained model becomes something others can find, run, check and report on, using MONAI's Bundle format and the Model Zoo. It runs about 40 minutes in four sections. First, the Bundle format: the files in the folder and how to read its configs, about 7 minutes. Second, what a Bundle's train.json runs: MONAI's engines and handlers, and the data split, about 7 minutes. Third, the Model Zoo: download a bundle with its version pinned, load its weights and run its own evaluation, about 11 minutes. Fourth, reporting results per case and class, about 8 minutes. The second section builds on the first, and the third uses the held-out cases from the second. The fourth can be shown on its own.

Most examples use one model, the spleen CT segmentation bundle from the Model Zoo. The pages are adapted from a MONAI Core course that is not yet published, which ran its code with MONAI 1.6.1. The code blocks are excerpts, rewritten where needed with released MONAI and PyTorch calls.`,
  // Volume F cover
  VolFCover: `This talk is about directing coding agents on MONAI work. It covers writing prompt cards and an instruction file an agent can follow, and reviewing and verifying the code the agent writes. It runs about 45 minutes in seven sections. Later sections refer back to earlier ones, so present them in order.

The pages were written for this library or adapted from a MONAI Core course that is not yet published, which ran its code with MONAI 1.6.1. In the one-pass example in the third section, the agent's reply and the output it pasted are constructed, and the slides say so. The output of your own run on that slide is real. With MONAI 1.6.1 the reply's code returns five values, so both tests fail. The code blocks are excerpts. Each section starts with a divider.`,
};
// </notes>
