/**
 * Module course-sources-w08: Sources: Workflows, engines, Bundles and the Model Zoo
 *
 * Copied from the MONAI Core course, week 8 (Workflows, engines, Bundles and the Model Zoo), commit 9083afd by tools/import_course.py. Week names carry the `W8_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W8_Sources: Page = () => (
  <SourcesPage
    week={W8_LESSON.week}
    sub="The course ran the code on these pages on MONAI 1.6.1, PyTorch 2.14 and pytorch-ignite 0.5.5 in October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'engines/trainer.py, evaluator.py, workflow.py',
          'handlers/checkpoint_saver.py, checkpoint_loader.py',
          'handlers/stats_handler.py, validation_handler.py',
          'handlers/earlystop_handler.py, mean_dice.py, utils.py',
          'bundle/config_parser.py, scripts.py, workflows.py',
          'handlers/mlflow_handler.py, bundle/utils.py',
        ],
      },
      {
        title: 'MONAI documentation and advisories',
        items: [
          'docs.monai.io: engines, handlers, config_syntax',
          'docs.monai.io: mb_specification (bundle format)',
          'GHSA-873f-pvrv-4x83, GHSA-wvpx-5qmp-46g3',
          'pytorch-ignite.ai/concepts (engines, events)',
          'mlflow.org: MlflowClient, SQLite store (3.17.2)',
        ],
      },
      {
        title: 'Model Zoo and the spleen bundle',
        items: [
          'github.com/Project-MONAI/model-zoo, model_info.json',
          'huggingface.co/MONAI/spleen_ct_segmentation (0.6.1)',
          'Bundle README, LICENSE (Apache-2.0), metadata.json',
          'configs/train.json, evaluate.json, inference.json',
          'Tutorial transfer_learning_with_bundle (0.9488 vs 0.9294)',
          'Kerfoot et al. Residual U-Net. STACOM 2018',
        ],
      },
      {
        title: 'Data, agents and course code',
        items: [
          'Antonelli et al. MSD. Nat Commun 2022 (CC BY-SA 4.0)',
          'agents.md: an open format for agent instructions',
          'lessons/AGENTS.md, docs/teaching-model.md, agent-kit/',
          '08_workflows_bundles notebook, figures.py, ab_lab/',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Sources
  W8_Sources: `These are the sources for the pages adapted from the course's week on engines, Bundles and the Model Zoo: the MONAI 1.6.1 source files, the documentation and security advisories, the spleen bundle's own files, and the open agents.md format. The course ran the code on these pages with MONAI 1.6.1 in October 2026.`,
};
// </notes>
