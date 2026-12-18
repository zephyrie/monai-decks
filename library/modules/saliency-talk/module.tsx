/**
 * Module saliency-talk: cover, model introduction, section dividers and sources for the topic talk "Saliency maps:
 * what they show and how to check them".
 *
 * Hand-written for the library. The talk's other pages come from the audit-saliency module (MONAI Core course,
 * week 9 section 3). Sal_Model's facts come from the course's lessons/05_classification_2d (the classifier and its
 * split), docs/datasets.md (MedNIST) and assets/course/w09/stats.json (599 of 600 held-out images correct).
 */
import Sal_imgClasses from '@assets/course/w05/mednist_classes.png';

/** A coarse heat map: 4 x 4 cells, brightest at the top left (cover motif). */
const SAL_HEAT = [
  [0.92, 0.74, 0.4, 0.16],
  [0.72, 0.56, 0.28, 0.1],
  [0.38, 0.26, 0.14, 0.06],
  [0.16, 0.1, 0.06, 0.03],
];

const Sal_HeatGrid = () => (
  <svg width={620} height={620} viewBox="0 0 620 620" aria-hidden style={{ display: 'block' }}>
    {SAL_HEAT.flatMap((row, r) =>
      row.map((v, c) => (
        <rect
          key={`${r}-${c}`}
          className="mc-a"
          style={{ animationName: 'mc-fade', animationDuration: '700ms', animationDelay: `${200 + (r + c) * 90}ms` }}
          x={c * 156 + 2}
          y={r * 156 + 2}
          width={148}
          height={148}
          rx={14}
          fill={C.teal}
          fillOpacity={v}
          stroke={C.tealSoft}
          strokeOpacity={0.55}
          strokeWidth={2.5}
        />
      )),
    )}
  </svg>
);

const SalCover: Page = () => (
  <CkFrame tone="brand">
    <CkNetworkField w={1920} h={1080} n={60} seed={211} opacity={0.45} />
    <CkRings size={1000} style={{ left: 970, top: -10 }} />
    <Box x={1150} y={180} w={620} h={620}>
      <Sal_HeatGrid />
    </Box>
    <Box x={120} y={130} w={940}>
      <CkA k="fade" dur={900}>
        <img src={logoWhite} alt="MONAI" style={{ height: 96 }} />
      </CkA>
      <CkA d={200}>
        <div style={{ marginTop: 52, fontSize: 24, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.tealSoft }}>
          MONAI topic talk
        </div>
      </CkA>
      <CkA d={280}>
        <div style={{ marginTop: 22, display: 'flex', gap: 14 }}>
          <CkTag tone="solid">About 20 minutes</CkTag>
          <CkTag tone="ghost">Assumes a trained classifier</CkTag>
        </div>
      </CkA>
      <CkA d={360}>
        <h1 style={{ margin: '30px 0 0', fontFamily: 'var(--osd-font-display)', fontSize: 120, fontWeight: 700, lineHeight: 1.02, letterSpacing: '-0.025em' }}>
          Saliency maps
        </h1>
      </CkA>
      <CkA d={480}>
        <p style={{ margin: '30px 0 0', fontSize: 38, lineHeight: 1.38, color: 'rgba(255,255,255,0.88)', maxWidth: 900 }}>
          What they show, the MONAI defaults that change them, and how to check what a map suggests.
        </p>
      </CkA>
    </Box>
    <Box x={120} y={966} w={1400} style={{ fontSize: 22, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}>
      Adapted from the MONAI Core course (not yet published) · Apache 2.0 · MONAI {COURSE.monai}
    </Box>
  </CkFrame>
);

const Sal_Model: Page = () => (
  <ConceptPage
    week={9}
    chapter="The model"
    eyebrow="The model in every example"
    title="One small classifier, trained on MedNIST."
    sub="A 2D DenseNet121 that sorts 64 x 64 images into six classes. The MONAI Core course trained it and kept its test images apart."
  >
    <CkShot src={Sal_imgClasses} w={1680} h={300} fit="contain" dark alt="One MedNIST test image per class: AbdomenCT, BreastMRI, CXR, ChestCT, Hand and HeadCT" />
    <CkA d={400}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 48 }}>
        <CkNum n="01" title="DenseNet121, in 2D" body="One channel in, six class scores out. For a 64 x 64 image its last feature map is 2 x 2." />
        <CkNum n="02" title="599 of 600 correct" body="On 100 held-out test images per class, none of them used in training." />
        <CkNum n="03" title="A known weakness" body="Each class comes from a different collection, so the source can give the class away." />
      </div>
    </CkA>
  </ConceptPage>
);

const Sal_DivShows: Page = () => (
  <SectionDividerPage
    week={9}
    n={1}
    title="What a saliency map shows"
    sub="A score per pixel for how much one class score depends on it, and two ways MONAI computes one."
    items={['What a map is', 'Grad-CAM', 'Occlusion sensitivity']}
  />
);

Sal_DivShows.transition = bloom;

const Sal_DivSettings: Page = () => (
  <SectionDividerPage
    week={9}
    n={2}
    title="Settings that change the map"
    sub="Four MONAI defaults, a toy model that exposes one of them, and the resolution behind a smooth-looking map."
    items={['Four defaults', 'A toy with known evidence', 'Resolution']}
  />
);

Sal_DivSettings.transition = bloom;

const Sal_DivCheck: Page = () => (
  <SectionDividerPage
    week={9}
    n={3}
    title="Checking what a map suggests"
    sub="Compare two methods, randomize the weights, and test a suspected shortcut by changing the image."
    items={['Two methods', 'Random weights', 'Shortcuts', 'An intervention']}
  />
);

Sal_DivCheck.transition = bloom;

const Sal_Sources: Page = () => (
  <SourcesPage
    week={9}
    sub="The figures and numbers come from the MONAI Core course's run with MONAI 1.6.1, in October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'monai/visualize/class_activation_maps.py',
          'monai/visualize/occlusion_sensitivity.py',
          'monai/networks/nets/densenet.py',
          'visualize/ unchanged in 1.6.2 (GitHub compare)',
        ],
      },
      {
        title: 'Methods',
        items: [
          'Grad-CAM: Selvaraju et al. ICCV 2017, arXiv:1610.02391',
          'Occlusion: Zeiler, Fergus. ECCV 2014, arXiv:1311.2901',
          'Sanity checks: Adebayo et al. NeurIPS 2018, arXiv:1810.03292',
        ],
      },
      {
        title: 'Shortcuts',
        items: ['Geirhos et al. Nat Mach Intell 2020;2:665', 'DeGrave et al. Nat Mach Intell 2021;3:610'],
      },
      {
        title: 'Data and figures',
        items: [
          'MedNIST (B. J. Erickson, Mayo Clinic), CC BY-SA 4.0,',
          'from TCIA, RSNA Bone Age and NIH Chest X-ray',
          'MONAI Core course, lessons 05 and 09 (figures.py)',
          'github.com/Project-MONAI/tutorials:',
          'modules/interpretability/class_lung_lesion.ipynb',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Cover
  SalCover: `This talk is about saliency maps, the heat maps that show which parts of an image a model's output depends on. People often ask what a model is looking at, and a saliency map looks like an answer. The talk covers what a map measures, which MONAI settings change it, and how to test what it suggests. It runs about 20 minutes in three sections.

Every example uses one small 2D classifier, so the maps are easy to see. MONAI's GradCAM and OcclusionSensitivity also take 3D input, and the same settings apply. The pages are adapted from a MONAI Core course that is not yet published, which ran the code and made the figures with MONAI 1.6.1. The saliency code is unchanged in MONAI 1.6.2. The code blocks are excerpts that leave out data loading.`,
  // The model in every example
  Sal_Model: `The examples use MedNIST, about 59,000 small JPEG images in six classes: abdomen CT, breast MRI, chest X-ray, chest CT, hand X-ray and head CT. The MONAI Core course trained a 2D DenseNet121 on 1,000 images per class, after it removed blank frames and duplicate images, and kept 200 test images per class apart. The model classifies 599 of 600 held-out test images correctly.

Treat that accuracy as a toy result. MedNIST has no patient IDs, so the split is by image. Each class also comes from a different source collection, so a model can tell the classes apart by how each collection looks. The last section tests whether this model does that.`,
  // Divider: What a saliency map shows
  Sal_DivShows: `The first section covers what a saliency map measures and the two ways MONAI computes one, Grad-CAM and occlusion sensitivity. About 5 minutes.`,
  // Divider: Settings that change the map
  Sal_DivSettings: `The second section covers four MONAI defaults that change a map without a warning, a toy model that shows the worst of them, and the resolution behind a map that looks detailed. About 6 minutes, with one question for the audience.`,
  // Divider: Checking what a map suggests
  Sal_DivCheck: `The last section asks how far a map can be trusted. It compares the two methods, runs a sanity check with random weights, looks at a suspected shortcut, and ends with an intervention that tests it. About 7 minutes.`,
  // Sources
  Sal_Sources: `The figures and numbers come from the MONAI Core course's run with MONAI 1.6.1. The API details come from the MONAI source, and the visualize module is unchanged in 1.6.2. DeGrave and colleagues found COVID-19 chest X-ray models that relied on cues such as text markers near the image edges in place of the lungs. Geirhos and colleagues review shortcut learning in general.`,
};
// </notes>
