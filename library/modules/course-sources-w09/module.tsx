/**
 * Module course-sources-w09: Sources: Audit lab and beyond the fundamentals
 *
 * Copied from the MONAI Core course, week 9 (Audit lab and beyond the fundamentals), commit 9083afd by tools/import_course.py. Week names carry the `W9_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W9_Sources: Page = () => (
  <SourcesPage
    week={W9_LESSON.week}
    sub={`MONAI code checked against MONAI 1.6.1. Web sources read ${W9_SURVEY.read}.`}
    groups={[
      { title: 'MONAI 1.6.1 source', items: ['monai/visualize/class_activation_maps.py', 'monai/visualize/occlusion_sensitivity.py', 'monai/apps/auto3dseg/ (auto_runner, bundle_gen)', 'monai/networks/nets, monai/networks/schedulers', 'MONAI 1.4.0 release notes (2024-10-16)'] },
      { title: 'Saliency', items: ['Selvaraju et al. ICCV 2017, arXiv:1610.02391', 'Zeiler, Fergus. ECCV 2014, arXiv:1311.2901', 'Adebayo et al. NeurIPS 2018, arXiv:1810.03292', 'Geirhos et al. Nat Mach Intell 2020;2:665', 'DeGrave et al. Nat Mach Intell 2021;3:610'] },
      { title: 'NVIDIA Open Models', items: ['huggingface.co/nvidia/NV-{Segment-CT,Segment-CTMR}', 'huggingface.co/nvidia/NV-{Generate-CT,Generate-MR}', 'huggingface.co/nvidia/NV-Generate-MR-Brain', 'huggingface.co/MONAI/{vista3d,maisi_ct_generative}', 'He et al. arXiv:2406.05285; Guo et al. arXiv:2409.11169'] },
      { title: 'Agent skills, Label, Deploy', items: ['project-monai.github.io/skills', 'github.com/NVIDIA-Medtech/medical-AI-skills @ b8538db', 'agentskills.io/specification', 'github.com/Project-MONAI/MONAILabel', 'github.com/Project-MONAI/monai-deploy-app-sdk', 'pypi.org: monai, monailabel, monai-deploy-app-sdk'] },
      { title: 'Data and figures', items: ['MSD Task04 (Antonelli et al. 2022), CC BY-SA 4.0', 'MedNIST (B. J. Erickson, Mayo Clinic), CC BY-SA 4.0', 'lessons/09_audit_and_beyond/figures.py'] },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W9_Sources: `Every fact on a slide has a line here. The course authors checked MONAI behaviour in the installed 1.6.1 source and read the licences, versions and catalog numbers from the primary pages on the date shown. The figures are real output from the lesson's figures.py.`,
};
// </notes>
