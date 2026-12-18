/**
 * Module one-pagers: One slide per project
 *
 * Written for the library. Each project in one slide for introductory talks: what it does, who it's for, and how
 * to start. Facts come from the 1.0 deck's chapters (MONAI Core, Label, foundation models, Deploy) and versions
 * from assets/stats.json.
 */
import stats from '@assets/stats.json';
import imgBtcvGrid from '@assets/img/btcv-multiorgan-grid.jpg';
import imgLabelSlicer from '@assets/img/label-slicer.jpg';
import imgMayoMarketplace from '@assets/site/mayo-siemens-marketplace.jpg';
import imgSegAxial from '@assets/gen/nv-segment-ct-axial.png';

/** One capability: a short name and a line on what it means. */
const OnePoint = ({ title, body, d }: { title: string; body: string; d: number }) => (
  <A k="left" d={d} dur={600}>
    <div style={{ paddingLeft: 26, borderLeft: `5px solid ${C.teal}` }}>
      <div style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.25, color: C.ink }}>{title}</div>
      <div style={{ marginTop: 6, fontSize: 27, lineHeight: 1.45, color: C.muted }}>{body}</div>
    </div>
  </A>
);

/** Right column: who the project is for, and the first thing to run or open. */
const OneStart = ({ who, start, d }: { who: string; start: string; d: number }) => (
  <A k="fade" d={d}>
    <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.tealText }}>For</div>
        <div style={{ marginTop: 6, fontSize: 27, lineHeight: 1.4, color: C.ink }}>{who}</div>
      </div>
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.tealText }}>Start here</div>
        <div style={{ marginTop: 10, display: 'inline-block', padding: '10px 18px', borderRadius: 10, background: C.navy, color: '#DCE7F2', fontFamily: MONO, fontSize: 24 }}>
          {start}
        </div>
      </div>
    </div>
  </A>
);

const CoreOnePage: Page = () => (
  <Frame chapter="The projects">
    <Header eyebrow={`MONAI Core · ${stats.pypi.core.version}`} title="Medical imaging building blocks for PyTorch." sub="Load, transform, train and evaluate on 3D medical images, keeping their physical geometry." />
    <Box x={120} y={330} w={900} style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <OnePoint d={100} title="Medical image I/O" body="Reads DICOM, NIfTI, whole-slide images and video, and keeps spacing and orientation through every step." />
      <OnePoint d={180} title="Transforms" body="Orientation, spacing, intensity windows, patch sampling and augmentation, for image and label together." />
      <OnePoint d={260} title="Networks, losses and metrics" body="UNet, SegResNet and SwinUNETR; Dice and focal losses; Dice, Hausdorff and surface distance." />
      <OnePoint d={340} title="Bundles and Auto3DSeg" body="Pretrained models packaged with their configs, and automated segmentation pipelines." />
    </Box>
    <Box x={1100} y={330} w={700}>
      <A k="right" d={200}>
        <Shot src={imgBtcvGrid} w={700} h={212} fit="contain" caption="Multi-organ segmentation results from the Swin UNETR BTCV tutorial." />
      </A>
      <OneStart d={420} who="ML engineers and researchers who train models on medical images." start="pip install monai" />
    </Box>
  </Frame>
);

const LabelOnePage: Page = () => (
  <Frame chapter="The projects">
    <Header eyebrow={`MONAI Label · ${stats.pypi.label.version}`} title="AI-assisted annotation inside the viewers clinicians use." sub="A server that runs models, retrains on corrections, and picks the next case to label." />
    <Box x={120} y={330} w={900} style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <OnePoint d={100} title="Works in your viewer" body="3D Slicer, OHIF, QuPath, Digital Slide Archive and CVAT connect to the same server." />
      <OnePoint d={180} title="Three imaging domains" body="Sample apps for radiology, pathology and endoscopy video." />
      <OnePoint d={260} title="Retrains on corrections" body="Clinicians fix the model's suggestion; the server retrains on the corrected cases." />
      <OnePoint d={340} title="Active learning" body="Ranks cases by how uncertain the model is, so experts need to label fewer cases." />
    </Box>
    <Box x={1100} y={330} w={700}>
      <A k="right" d={200}>
        <Shot src={imgLabelSlicer} w={700} h={356} caption="MONAI Label in 3D Slicer, with auto-segmentation and interactive refinement." />
      </A>
      <OneStart d={420} who="Annotation teams, clinicians, and the engineers who support them." start="pip install monailabel" />
    </Box>
  </Frame>
);

const DeployOnePage: Page = () => (
  <Frame chapter="The projects">
    <Header eyebrow={`MONAI Deploy App SDK · ${stats.pypi.deploy.version}`} title="Turn a trained model into a clinical application." sub="Build an app that takes DICOM in and returns DICOM out, and package it to run on the hospital's platforms." />
    <Box x={120} y={330} w={900} style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <OnePoint d={100} title="Operators in a graph" body="Python operators load the DICOM series, run the model, and write results such as DICOM SEG." />
      <OnePoint d={180} title="One package" body="A MONAI Application Package (MAP) bundles the app, its model and its dependencies in a container." />
      <OnePoint d={260} title="Platforms that run MAPs" body="Siemens Healthineers syngo.via and Syngo Carbon, and the open-source mercure DICOM orchestrator." />
      <OnePoint d={340} title="In production" body="A Mayo Clinic app is on the Siemens Healthineers Digital Marketplace, and AIDE runs across NHS trusts." />
    </Box>
    <Box x={1100} y={330} w={700}>
      <A k="right" d={200}>
        <Shot src={imgMayoMarketplace} w={700} h={380} caption="A Mayo Clinic app built with MONAI Core and Deploy, on the Siemens Healthineers Digital Marketplace." />
      </A>
      <OneStart d={420} who="Engineers who take models into hospital systems." start="pip install monai-deploy-app-sdk" />
    </Box>
  </Frame>
);

const NvModelsOnePage: Page = () => (
  <Frame chapter="The projects">
    <Header eyebrow="NVIDIA Open Models" title="Foundation models built on MONAI." sub="Segment, generate and reason over medical images. Check each model's licence before you build on it." />
    <Box x={120} y={330} w={900} style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <OnePoint d={100} title="NV-Segment" body="Promptable 3D segmentation for CT, now also MR. Segment by class or by click." />
      <OnePoint d={180} title="NV-Generate" body="Generates synthetic 3D CT from an anatomy mask, so each CT comes with its labels. The MR models generate images only." />
      <OnePoint d={260} title="NV-Reason" body="NV-Reason-CXR and NV-Reason-CT reason step by step over chest X-rays and CT volumes." />
      <OnePoint d={340} title="Licences differ" body="Some weights allow commercial use and some are non-commercial only. Read every model card." />
    </Box>
    <Box x={1100} y={330} w={700}>
      <A k="right" d={200}>
        <Shot src={imgSegAxial} w={700} h={400} dark caption="NV-Segment-CT labels on an axial slice of a public CT (MSD Task09)." />
      </A>
      <OneStart d={420} who="Anyone who needs a pretrained starting point." start="huggingface.co/nvidia" />
    </Box>
  </Frame>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // MONAI Core in one slide
  CoreOnePage: `MONAI Core is the main library. It adds medical imaging components to PyTorch: readers for DICOM and NIfTI that keep the physical geometry, transforms that work on image and label together, and reference networks, losses and metrics.

Bundles package a trained model with the config files to run it, and Auto3DSeg builds a segmentation pipeline from a list of your images. Your training loop stays plain PyTorch.

To start, pip install monai and open the monai_101 notebook in the tutorials repo.`,
  // MONAI Label in one slide
  LabelOnePage: `MONAI Label is a server. Clinicians keep working in 3D Slicer, OHIF, QuPath, the Digital Slide Archive or CVAT, and the viewer connects to the server.

The server suggests a segmentation, the clinician corrects it, and the server retrains on the corrections. Active learning ranks the unlabeled cases by how uncertain the model is, so experts label those first instead of labeling everything.

There are sample apps for radiology, pathology and endoscopy.`,
  // MONAI Deploy in one slide
  DeployOnePage: `A trained model isn't a clinical application yet. Something has to receive DICOM from the scanner or PACS, run the model, and send results back in a form the hospital's systems accept.

The MONAI Deploy App SDK builds that app from Python operators and packages it as a MONAI Application Package. Platforms such as Siemens Healthineers syngo.via and the open-source mercure orchestrator run MAPs, and MONAI apps are in production at Mayo Clinic and across NHS trusts through AIDE.`,
  // NVIDIA Open Models in one slide
  NvModelsOnePage: `NVIDIA has built several foundation models on MONAI and publishes them as open models.

NV-Segment segments 3D CT, and now MR, by class name or by clicking on a structure. NV-Generate creates synthetic CT volumes from an anatomy mask, so each CT comes with matching labels. Its MR models generate MR images without labels. NV-Reason-CXR and NV-Reason-CT explain their reasoning over chest X-rays and CT.

Each model has its own licence, and some are non-commercial only. Read the model card before you build anything on one.`,
};
// </notes>
