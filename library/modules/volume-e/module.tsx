/**
 * Module volume-e: section dividers, two framing pages and the sources page for "401 · Volume E: Bundles and
 * reporting".
 *
 * Hand-written for the library. Dividers use the course layer's SectionDividerPage, so they number themselves by
 * their position in the deck. VolE_TrainerConfig and VolE_Defaults read the spleen_ct_segmentation bundle's
 * train.json (version 0.6.1, the same configs as 0.5.9) against MONAI 1.6.1's engine and handler defaults. The
 * other pages come from the MONAI Core course modules (weeks 8 and 10).
 */

const VolE_DivBundle: Page = () => (
  <SectionDividerPage
    week={8}
    n={1}
    title="The Bundle format"
    sub="A folder of configs, weights and metadata for a whole workflow."
    items={['Bundle layout', 'metadata.json', 'Config syntax', 'Configs are code']}
  />
);

VolE_DivBundle.transition = bloom;

const VolE_DivEngine: Page = () => (
  <SectionDividerPage
    week={8}
    n={2}
    title="What train.json runs"
    sub="A training config builds an engine, adds handlers, and runs it."
    items={['SupervisedTrainer', 'Events', 'Handlers', 'Defaults', 'The data split']}
  />
);

VolE_DivEngine.transition = bloom;

const VolE_TrainerConfig: Page = () => (
  <CodePage
    week={8}
    chapter="What train.json runs"
    eyebrow="Reading train.json"
    title="train.json builds a trainer and its handlers."
    file="spleen_ct_segmentation/configs/train.json (shortened)"
    hl={[4, 5, 9, 13, 15]}
    code={`
"train": {
  "handlers": [
    {"_target_": "LrScheduleHandler", ...},
    {"_target_": "ValidationHandler",
     "validator": "@validate#evaluator", "interval": "@val_interval"},
    {"_target_": "StatsHandler", ...},
    {"_target_": "TensorBoardStatsHandler", ...}],
  "trainer": {
    "_target_": "SupervisedTrainer",
    "network": "@network", "loss_function": "@loss",
    "optimizer": "@optimizer", "max_epochs": "@epochs",
    "train_data_loader": "@train#dataloader",
    "train_handlers": "@train#handlers", "amp": true, ...}},
"validate": {"evaluator": {"_target_": "SupervisedEvaluator", ...}},
"run": ["$@train#trainer.run()"]
`}
    explain={[
      ['2-7', 'Handlers do the periodic work: the learning rate, validation and logging.'],
      ['9-13', 'The engine. The parts of a training loop are references to other items.'],
      ['14', 'validate builds the evaluator that ValidationHandler runs after each epoch.'],
      ['15', 'monai.bundle.run executes the "run" list, which starts the trainer.'],
    ]}
  />
);

const VolE_Defaults: Page = () => (
  <ConceptPage
    week={8}
    chapter="What train.json runs"
    eyebrow="Read the defaults"
    title="Check the defaults a config relies on."
    sub="Five MONAI 1.6.1 defaults, and what the spleen bundle's train.json sets."
  >
    <DataTable
      columns={['Setting', 'MONAI default', 'The spleen train.json']}
      widths={['1fr', '1.35fr', '1.65fr']}
      mono={[0, 2]}
      size={25}
      rows={[
        ['amp', 'False: no mixed precision', '"amp": true, in both engines'],
        ['CheckpointSaver', 'saves nothing until you ask', '"save_key_metric": true'],
        ['StatsHandler', 'output[0]; warns about non-scalars', "from_engine(['loss'], first=True)"],
        ['device', 'none: both engines require it', '"device": "@device" (cuda:0 if available)'],
        ['LrScheduleHandler', 'steps once per epoch', 'step_size 5000 > 800 epochs: no decay'],
      ]}
    />
    <CkA d={400}>
      <Callout kicker="One consequence" title="This train.json saves models/model.pt from the epoch with the best validation Dice." />
    </CkA>
  </ConceptPage>
);

const VolE_DivZoo: Page = () => (
  <SectionDividerPage
    week={8}
    n={3}
    title="The Model Zoo"
    sub="Download a bundle with its version pinned, load its weights, run its own evaluation, and check its claim."
    items={['Pinned versions', 'Checksums', 'load', 'run', 'Held-out cases']}
  />
);

VolE_DivZoo.transition = bloom;

const VolE_DivReport: Page = () => (
  <SectionDividerPage
    week={10}
    n={4}
    title="Reporting results"
    sub="A value for every case and class, distances in millimetres, empty classes counted, and the limits of a small test set."
    items={['Per case and class', 'HD95 in mm', 'Empty classes', 'Small test sets']}
  />
);

VolE_DivReport.transition = bloom;

const VolE_Sources: Page = () => (
  <SourcesPage
    week={8}
    sub="The spleen numbers come from the course's run with MONAI 1.6.1 in October 2026."
    groups={[
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'bundle/scripts.py (download, load, run)',
          'bundle/config_parser.py, config_item.py',
          'bundle/utils.py, workflows.py, reference_resolver.py',
          'engines/trainer.py, evaluator.py, workflow.py',
          'handlers/checkpoint_saver.py, checkpoint_loader.py',
          'handlers/lr_schedule_handler.py, stats_handler.py',
          'handlers/metrics_saver.py, validation_handler.py',
          'metrics/meandice.py, hausdorff_distance.py',
          'networks/utils.py (copy_model_state, one_hot)',
        ],
      },
      {
        title: 'Documentation and advisories',
        items: [
          'docs.monai.io: config_syntax, mb_specification',
          'docs.monai.io: engines, handlers',
          'GHSA-873f-pvrv-4x83, GHSA-wvpx-5qmp-46g3',
          'pytorch-ignite.ai/concepts (engines, events)',
        ],
      },
      {
        title: 'The spleen bundle and the Model Zoo',
        items: [
          'huggingface.co/MONAI/spleen_ct_segmentation (0.6.1)',
          'docs/README.md, LICENSE, configs/metadata.json',
          'configs/train.json, evaluate.json',
          'github.com/Project-MONAI/model-zoo: model_info.json',
          'model-zoo models/vista3d: README, LICENSE (NCLS v1)',
        ],
      },
      {
        title: 'Data and reporting',
        items: [
          'Antonelli M et al. MSD. Nat Commun 2022;13:4128',
          'Maier-Hein L et al. Metrics Reloaded. Nat Methods 2024',
        ],
      },
    ]}
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: The Bundle format
  VolE_DivBundle: `This section is about the Bundle, the format the MONAI Model Zoo publishes its models in. It covers the files in a Bundle, what metadata.json says about the model, the config syntax you need to read the rest, and why a config is code. Allow about 7 minutes. It assumes only that people have trained a model with PyTorch or MONAI.`,
  // Divider: What train.json runs
  VolE_DivEngine: `This section reads a Bundle's train.json as a program. A training config builds one of MONAI's engines, a SupervisedTrainer, gives it handlers for the periodic work, and runs it. Knowing what an engine does, and which defaults it falls back on, is what you need to read any training config. The section ends with the config's data lines, which say which cases the model never trained on. Allow about 7 minutes. It uses the config syntax from the previous section.`,
  // train.json: trainer and handlers
  VolE_TrainerConfig: `Open the spleen bundle's train.json and go to the end. The last item, run, holds one expression, which starts the trainer.

The trainer is a SupervisedTrainer, one of MONAI's engines. Its arguments are the parts of a training loop you would write by hand: the network, the loss, the optimizer, the number of epochs and the data loader. Each one is a reference to another item in the same file.

The periodic work is a list of handlers. One steps the learning rate, one runs validation after every epoch, and two log the loss. The validation handler runs an evaluator, a SupervisedEvaluator built in the validate block, which has handlers of its own.`,
  // Defaults
  VolE_Defaults: `When a config leaves a key out, the engine or handler uses its default, and a few keys have none. These five are worth checking.

Mixed precision is off unless amp is true, and the spleen config turns it on in both engines. A CheckpointSaver saves nothing until you ask for the best metric, a final save or an interval, and it doesn't warn you. The spleen config asks for the best key metric and names the file model.pt. StatsHandler's default takes the first sample's dictionary, prints the loss, and warns about every value that isn't a single number, such as the image and the prediction. The spleen config passes from_engine to pick out the loss. Neither engine has a default device, so the config sets one. And LrScheduleHandler steps its scheduler once per epoch unless you set epoch_level to false. The spleen config's StepLR waits 5000 steps, so in an 800-epoch run the learning rate never drops.

Keep one consequence in mind. This train.json saves model.pt from the epoch with the best Dice on the validation cases, and the Model Zoo section comes back to that. The README's training plots cover 1260 epochs while train.json sets 800, so the published weights came from a longer run than this file describes.`,
  // Divider: The Model Zoo
  VolE_DivZoo: `This section reuses the spleen bundle the way you would reuse any model from the Model Zoo. It downloads the bundle with its version, source and checksum pinned, shows the two ways to load its weights, runs the bundle's own evaluation, and checks the result against the claim in its metadata. MONAI's default download source looks on Hugging Face, under MONAI, and falls back to NVIDIA NGC when a version isn't there. Allow about 11 minutes. If you present this section on its own, say first that the bundle's train.json holds out nine cases for validation.`,
  // Divider: Reporting results
  VolE_DivReport: `The spleen bundle's metadata quotes one number, a mean Dice over nine cases. This section is about what to report instead: a value for every case and class, distances in millimetres, empty classes counted, and how little a small test set can show. The code uses small synthetic volumes with two foreground classes, so every number is easy to check. Allow about 8 minutes. It doesn't depend on the earlier sections.`,
  // Sources
  VolE_Sources: `Every fact on the Bundle, engine, Model Zoo and reporting pages has a source here: the MONAI 1.6.1 source files, the documentation and security advisories, the spleen bundle's own files, the Model Zoo's version list, the Decathlon paper and Metrics Reloaded. The spleen numbers come from the course's run with MONAI 1.6.1 in October 2026. The HD95 and Dice values on the reporting pages are the output of the code shown, run with MONAI 1.6.1.`,
};
// </notes>
