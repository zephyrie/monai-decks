/**
 * Module learning-paths: Find your starting point
 *
 * Written for the library. One page that matches a listener's role to the MONAI project and first step that fit,
 * using resources the 1.0 deck already cites (tutorials, Hugging Face, App SDK examples, working groups).
 */

/** One row of the starting-point table. */
const PathRow = ({ you, project, step, d }: { you: string; project: string; step: string; d: number }) => (
  <A k="left" d={d} dur={600}>
    <div style={{ display: 'grid', gridTemplateColumns: '520px 400px 1fr', gap: 32, alignItems: 'center', minHeight: 104, padding: '14px 0', borderBottom: `1.5px solid ${C.rule}` }}>
      <span style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.3, color: C.ink }}>{you}</span>
      <span style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.3, color: C.tealText }}>{project}</span>
      <span style={{ fontSize: 26, lineHeight: 1.4, color: C.soft }}>{step}</span>
    </div>
  </A>
);

const PickYourPath: Page = () => (
  <Frame chapter="Get started">
    <Header eyebrow="Where to start" title="Find your starting point." sub="Pick the row that sounds like you." />
    <Box x={120} y={300} w={1680}>
      <div style={{ display: 'grid', gridTemplateColumns: '520px 400px 1fr', gap: 32, paddingBottom: 12, borderBottom: `2px solid ${C.ink}`, fontSize: 20, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.muted }}>
        <span>If you…</span>
        <span>Start with</span>
        <span>First step</span>
      </div>
      <PathRow d={100} you="train models on medical images" project="MONAI Core" step="The monai_101 notebook, then 3D spleen segmentation, in Project-MONAI/tutorials." />
      <PathRow d={170} you="need a pretrained model" project="Bundles and NVIDIA Open Models" step="Browse huggingface.co/MONAI and huggingface.co/nvidia. Read the model card first." />
      <PathRow d={240} you="run an annotation team" project="MONAI Label" step="Install monailabel and try a sample app with 3D Slicer." />
      <PathRow d={310} you="put models into hospital systems" project="MONAI Deploy" step="Run the App SDK's spleen segmentation example, then package it as a MAP." />
      <PathRow d={380} you="want to help build MONAI" project="The community" step="Join a working group (project-monai.github.io), or open a pull request." />
    </Box>
  </Frame>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Find your starting point
  PickYourPath: `Different people come to MONAI for different reasons, so here's where to start depending on yours.

If you train models, start with MONAI Core and the monai_101 notebook. If you want a model you can use today, browse the Bundles and the NVIDIA Open Models on Hugging Face, and read the licence on the model card. If you run an annotation team, try MONAI Label with 3D Slicer. If you put models into hospitals, run the App SDK's spleen example. And if you want to help build MONAI, the working groups are open to anyone.`,
};
// </notes>
