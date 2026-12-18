/**
 * Module sources: Sources
 *
 * 1.0 workshop deck, v1.0.0 page 69. tools/assemble.py pastes the pages a recipe picks, plus the helpers they use, into
 * slides/<deck>/index.tsx. Kit components (Frame, Header, A, Card, CodeBlock, ...) come from
 * kit/monai-kit.tsx and aren't imported here.
 */
const SourceGroup = ({ title, items }: { title: string; items: string[] }) => (
  <div style={{ marginBottom: 20 }}>
    <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: '0.14em', color: C.tealText, textTransform: 'uppercase' }}>{title}</div>
    {items.map((i) => (
      <div key={i} style={{ fontSize: 20, lineHeight: 1.5, color: C.soft, fontFamily: MONO }}>
        {i}
      </div>
    ))}
  </div>
);

const Sources: Page = () => (
  <Frame chapter="Appendix">
    <Header eyebrow="Sources" title={`Sources and data, retrieved ${RETRIEVED}.`} />
    <Box x={120} y={250} w={820}>
      <SourceGroup title="Releases + versions" items={['pypi.org/pypi/{monai,monailabel,monai-deploy-app-sdk}/json', 'github.com/Project-MONAI/MONAI docs/source/whatsnew_1_*.md', 'monai-deploy-app-sdk release notes 4.0.0', 'github.com/nvidia-holoscan/holoscan-cli#deprecations']} />
      <SourceGroup title="Usage + community" items={['api.github.com/repos/Project-MONAI/*', 'pypistats.org/api/packages/monai · static.pepy.tech/badge/monai', 'api.semanticscholar.org · arXiv 2211.02701', 'project-monai.github.io: successstories; about and working-groups retrieved Dec 11, 2026']} />
      <SourceGroup title="Code + tutorials" items={['Checked against monai 1.6.1, monailabel 0.8.5,', 'monai-deploy-app-sdk 4.0.0 source; tutorials/3d_segmentation', 'examples/apps/ai_spleen_seg_app @ 4.0.0', 'github.com/Project-MONAI/tutorials @ main']} />
    </Box>
    <Box x={1000} y={250} w={800}>
      <SourceGroup title="Foundation models" items={['huggingface.co/nvidia/NV-{Segment-CT,Segment-CTMR}', 'huggingface.co/nvidia/NV-{Generate-CT,Generate-MR-Brain}', 'huggingface.co/nvidia/NV-{Reason-CT,Reason-CXR-3B}', 'huggingface.co/MONAI/vista3d · arXiv 2406.05285', 'github.com/NVIDIA-Medtech · medical-AI-skills', 'github.com/Project-MONAI/{VISTA,multi-modal}']} />
      <SourceGroup title="Announcements" items={['blogs.nvidia.com/blog/open-models-data-ai (Oct 2025)', 'developer.nvidia.com · NV-Reason-CT (Sep 2026)', 'blogs.nvidia.com · Siemens Healthineers + MONAI (Dec 2024)']} />
      <SourceGroup title="Imagery" items={['NV-Segment-CT + NV-Generate-CT renders: tools/render_nv_*.py', 'Spleen Bundle prediction: tools/render_spleen_pair.py', 'CT data: MSD Task09 Spleen (CC-BY-SA 4.0)', '2022 MONAI deck + Sept 2026 Revamp deck', 'project-monai.github.io/assets (logos, people, figures)']} />
    </Box>
  </Frame>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  Sources: `This page lists the sources for anyone who wants to check a number. To refresh the stats before presenting, run uv run tools/refresh_stats.py. The repo's README has the details.`,
};
// </notes>
