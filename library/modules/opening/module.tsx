/**
 * Module opening: Opening
 *
 * 1.0 workshop deck, v1.0.0 pages 1-2. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
import logoWhite from '@assets/brand/monai-logo-white.svg';

const Cover: Page = () => (
  <CoverLayout
    eyebrow="Medical Open Network for AI · 2026 workshop"
    title="Build medical imaging AI with MONAI."
    subtitle="Open-source, PyTorch-native tools for annotation, training, foundation models, and clinical deployment."
    tags={['MONAI Label', 'MONAI Core', 'Foundation models', 'MONAI Deploy']}
  />
);

Cover.transition = settle;

const Agenda: Page = () => (
  <Frame chapter="Agenda">
    <Header eyebrow="Agenda" title="Seven chapters, three technical walkthroughs." />
    <Box x={120} y={262} w={1680}>
      <AgendaRow d={120} n="01" title="Why MONAI" body="The problem, the project, and the numbers in 2026" />
      <AgendaRow d={180} n="02" title="The ecosystem" body="Label, Core, Deploy, and the 2026 status board" />
      <AgendaRow d={240} n="03" title="MONAI Core" body="Medical imaging building blocks for PyTorch · train a 3D segmenter" walkthrough />
      <AgendaRow d={300} n="04" title="MONAI Label" body="AI-assisted annotation in the viewers clinicians use" walkthrough />
      <AgendaRow d={360} n="05" title="Foundation models" body="NV-Segment, NV-Generate, NV-Reason, and agent skills" />
      <AgendaRow d={420} n="06" title="MONAI Deploy" body="Package a trained model as a clinical application" walkthrough />
      <AgendaRow d={480} n="07" title="Community" body="Governance, working groups, and how to get involved" />
    </Box>
  </Frame>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Cover
  Cover: `Welcome, everyone. Over the next few hours we'll look at Project MONAI as it stands in 2026: what it is, how the pieces fit together, and three technical walkthroughs of real code.

The image on the right is a real abdominal CT from a public dataset. The colours sweeping over it are NV-Segment-CT's automatic labels, which we'll come back to in chapter five.

The numbers in this deck come from GitHub, PyPI, and the MONAI website, and the code matches the current releases. Please interrupt with questions at any point.`,
  // Agenda
  Agenda: `Seven chapters. Rough timing:
- Why MONAI and the ecosystem: about 25 minutes
- MONAI Core with a technical walkthrough: about 45 minutes
- MONAI Label with a technical walkthrough: about 30 minutes
- Foundation models: about 25 minutes
- MONAI Deploy: about 15 minutes
- Community and Q&A: about 20 minutes

The three technical walkthroughs step through real, current code on the slides. There's no need to run anything during the session; every example links to a tutorial you can run afterwards.

MONAI is modular. You can use a single transform, a single network, or the whole pipeline.`,
};
// </notes>
