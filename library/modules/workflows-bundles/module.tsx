/**
 * Module workflows-bundles: Engines, handlers, Bundles, the Model Zoo and fine-tuning
 *
 * Copied from the MONAI Core course, week 8 sections 1-4 (pages 3-38, without the instruction-file lab), commit 9083afd by tools/import_course.py. Week names carry the `W8_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W8_imgCurves from '@assets/course/w08/engine_curves.png';
import W8_imgSpleen from '@assets/course/w08/bundle_prediction.png';
import W8_zoo from '@assets/course/w08/stats.json';

const W8_S1 = sectionChrome(W8_LESSON.week, 1, W8_SECTIONS[0]);

const W8_S2 = sectionChrome(W8_LESSON.week, 2, W8_SECTIONS[1]);

const W8_S3 = sectionChrome(W8_LESSON.week, 3, W8_SECTIONS[2]);

const W8_NB = (_n: number) => `python · MONAI ${COURSE.monai}`;

const W8_fadeIn = (d: number) => ({ animationName: 'mc-fade', animationDuration: '600ms', animationDelay: `${d}ms` });

/** Engine events along one run, with the handlers that listen to them (1680 x 560). */
const W8_EventTimeline = () => {
  const events: [string, number][] = [
    ['STARTED', 80],
    ['EPOCH_STARTED', 300],
    ['ITERATION_STARTED', 560],
    ['ITERATION_COMPLETED', 1140],
    ['EPOCH_COMPLETED', 1390],
    ['COMPLETED', 1600],
  ];
  const handlers: [string, string, number, number][] = [
    ['CheckpointLoader', 'loads weights', 0, 80],
    ['StatsHandler', 'logs the loss', 990, 1140],
    ['ValidationHandler', 'runs the evaluator', 1340, 1390],
  ];
  return (
    <svg width={1680} height={560} viewBox="0 0 1680 560" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={W8_fadeIn(100)}>
        <line x1={30} y1={170} x2={1650} y2={170} stroke={C.dim} strokeWidth={4} />
        {events.map(([name, x]) => (
          <g key={name}>
            <circle cx={x} cy={170} r={14} fill={C.tealText} />
            <text x={x} y={96} textAnchor="middle" fontSize={21} fontWeight={700} fill={C.ink} fontFamily={MONO}>
              {name}
            </text>
          </g>
        ))}
        <SvgNode x={590} y={128} w={520} h={84} title="forward, loss, backward, step" tone="navy" />
        <text x={850} y={250} textAnchor="middle" fontSize={21} fill={C.muted}>
          the engine's own job, once per batch
        </text>
      </g>
      <g className="mc-a" style={W8_fadeIn(500)}>
        {handlers.map(([name, does, x, dot]) => (
          <g key={name}>
            <SvgArrow x1={dot} y1={330} x2={dot} y2={190} color={C.blue} />
            <SvgNode x={x} y={340} w={300} h={110} title={name} sub={does} tone="tint" mono />
          </g>
        ))}
        <text x={840} y={530} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.tealText}>
          the engine calls a handler when its event fires
        </text>
      </g>
    </svg>
  );
};

/** What from_engine picks out of a decollated output (1680 x 470). */
const W8_FromEngineDiagram = () => (
  <svg width={1680} height={470} viewBox="0 0 1680 470" aria-hidden style={{ display: 'block' }}>
    <g className="mc-a" style={W8_fadeIn(100)}>
      <text x={0} y={30} fontSize={22} fontWeight={700} fill={C.tealText} letterSpacing="0.14em">
        ENGINE.STATE.OUTPUT: ONE DICTIONARY PER SAMPLE
      </text>
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={0} y={60 + i * 200} width={560} height={170} rx={16} fill={C.light} stroke="#B7DCE8" strokeWidth={2} />
          <text x={24} y={100 + i * 200} fontSize={22} fontWeight={700} fill={C.ink} fontFamily={MONO}>
            {`output[${i}]`}
          </text>
          {['image', 'label', 'pred', 'loss'].map((k, j) => (
            <g key={k}>
              <rect x={24 + j * 132} y={124 + i * 200} width={120} height={70} rx={10} fill={k === 'loss' ? C.tealSoft : C.white} stroke={C.rule} strokeWidth={2} />
              <text x={84 + j * 132} y={168 + i * 200} textAnchor="middle" fontSize={21} fill={C.ink} fontFamily={MONO}>
                {k}
              </text>
            </g>
          ))}
        </g>
      ))}
    </g>
    <g className="mc-a" style={W8_fadeIn(500)}>
      <SvgArrow x1={580} y1={120} x2={900} y2={105} color={C.tealText} />
      <SvgArrow x1={580} y1={175} x2={900} y2={340} color={C.blue} />
      <SvgArrow x1={580} y1={345} x2={900} y2={375} color={C.blue} />
      <SvgNode x={920} y={40} w={740} h={130} title='from_engine(["loss"], first=True)' sub="the first dictionary's loss, for logging" tone="navy" mono />
      <SvgNode x={920} y={290} w={740} h={130} title='from_engine(["pred", "label"])' sub="a list of preds and a list of labels, for metrics" tone="blue" mono />
    </g>
  </svg>
);

/** The folder layout of a bundle (760 x 560). */
const W8_BundleTree = () => {
  const rows: [string, string, number, string][] = [
    ['spleen_ct_segmentation/', '', 0, C.ink],
    ['configs/', '', 1, C.ink],
    ['metadata.json', 'describes the model', 2, C.tealText],
    ['train.json', 'a workflow', 2, C.blue],
    ['inference.json', 'a workflow', 2, C.blue],
    ['evaluate.json', 'overrides train.json', 2, C.blue],
    ['logging.conf', 'logging setup', 2, C.muted],
    ['models/', '', 1, C.ink],
    ['model.pt', 'weights (state_dict)', 2, C.tealText],
    ['model.ts', 'TorchScript', 2, C.muted],
    ['docs/README.md', 'how it was made', 1, C.muted],
    ['LICENSE', 'Apache-2.0', 1, C.muted],
  ];
  return (
    <svg width={760} height={560} viewBox="0 0 760 560" aria-hidden style={{ display: 'block' }}>
      {rows.map(([name, note, depth, colour], i) => (
        <g key={`${name}-${i}`} className="mc-a" style={W8_fadeIn(80 + i * 60)}>
          <text x={depth * 44} y={36 + i * 44} fontSize={24} fontWeight={depth < 2 ? 700 : 500} fill={colour} fontFamily={MONO}>
            {name}
          </text>
          {note && (
            <text x={430} y={36 + i * 44} fontSize={21} fill={C.muted}>
              {note}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
};

/** sorted(glob(...)) of the 41 labelled spleen cases and the [:-9] / [-9:] rule (1680 x 380). */
const W8_SplitStrip = () => {
  const ids = [
    10, 12, 13, 14, 16, 17, 18, 19, 2, 20, 21, 22, 24, 25, 26, 27, 28, 29, 3, 31, 32, 33, 38, 40, 41, 44, 45, 46, 47, 49, 52, 53, 56, 59, 6, 60, 61, 62, 63, 8, 9,
  ];
  const w = 40;
  return (
    <svg width={1680} height={380} viewBox="0 0 1680 380" aria-hidden style={{ display: 'block' }}>
      <g className="mc-a" style={W8_fadeIn(100)}>
        {ids.map((n, i) => (
          <g key={n}>
            <rect x={i * w + 2} y={90} width={w - 6} height={120} rx={6} fill={i < 32 ? C.light : C.tealSoft} stroke={i < 32 ? '#B7DCE8' : C.tealText} strokeWidth={2} />
            <text x={i * w + 2 + (w - 6) / 2} y={160} textAnchor="middle" fontSize={20} fill={C.ink} fontFamily={MONO}>
              {n}
            </text>
          </g>
        ))}
      </g>
      <g className="mc-a" style={W8_fadeIn(500)}>
        <line x1={2} y1={60} x2={32 * w - 6} y2={60} stroke={C.blue} strokeWidth={4} />
        <text x={(32 * w) / 2} y={42} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.blue} fontFamily={MONO}>
          images[:-9]: 32 training cases
        </text>
        <line x1={32 * w + 2} y1={60} x2={41 * w - 6} y2={60} stroke={C.tealText} strokeWidth={4} />
        <text x={36.5 * w} y={42} textAnchor="middle" fontSize={24} fontWeight={700} fill={C.tealText} fontFamily={MONO}>
          images[-9:]
        </text>
        <text x={0} y={262} fontSize={22} fill={C.muted}>
          spleen_N, in the order sorted() gives: strings sort character by character, so 10 comes before 2
        </text>
        <text x={36.5 * w} y={262} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.tealText}>
          held out
        </text>
        <text x={0} y={330} fontSize={24} fontWeight={700} fill={C.ink}>
          The nine held-out cases: spleen_56, 59, 6, 60, 61, 62, 63, 8 and 9.
        </text>
      </g>
    </svg>
  );
};

const W8_Divider1: Page = () => (
  <SectionDividerPage
    week={W8_LESSON.week}
    n={1}
    total={W8_SECTIONS.length}
    title={W8_SECTIONS[0]}
    sub="Let MONAI run the loop, and attach the periodic work to its events."
    items={['SupervisedTrainer', 'SupervisedEvaluator', 'Events', 'from_engine', 'Handlers', 'Known answers']}
  />
);

W8_Divider1.transition = bloom;

const W8_FourJobs: Page = () => (
  <ConceptPage
    {...W8_S1}
    eyebrow="A hand-written loop"
    title="A training loop does four jobs at once."
    split={900}
    gap={70}
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkNum n="01" title="Iterate" body="Loop over epochs and batches." />
        <CkNum n="02" title="Step" body="Forward, loss, backward, optimizer step, mixed precision." />
        <CkNum n="03" title="Periodic work" body="Validate, log, save the best model, stop early." />
        <CkNum n="04" title="Bookkeeping" body="Keep losses and metrics, remember the best epoch." />
      </div>
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkCard kicker="Engine" title="Runs jobs 1 and 2." h={250}>
          <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.45, color: C.muted }}>SupervisedTrainer and SupervisedEvaluator, built on PyTorch Ignite.</div>
        </CkCard>
        <CkCard kicker="Handlers" title="Do jobs 3 and 4." accent={C.blue} h={250}>
          <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.45, color: C.muted }}>Small objects the engine calls when a named event fires.</div>
        </CkCard>
      </div>
    }
  />
);

const W8_EventsPage: Page = () => (
  <ConceptPage {...W8_S1} eyebrow="Engines and events" title="An engine runs the loop and fires events." sub="Ignite's events for one run; handlers attach to the ones they need.">
    <W8_EventTimeline />
  </ConceptPage>
);

const W8_TrainerCode: Page = () => (
  <CodePage
    {...W8_S1}
    eyebrow="SupervisedTrainer"
    title="The same loop, run by an engine."
    file={W8_NB(1)}
    hl={[2, 3, 4, 5, 8, 9, 10]}
    code={`
net = toy_net()
trainer = SupervisedTrainer(
    device=device, max_epochs=6, train_data_loader=toy_loader,
    network=net, loss_function=dice_ce,
    optimizer=torch.optim.Adam(net.parameters(), lr=1e-2))
engine_losses = []

@trainer.on(Events.ITERATION_COMPLETED)
def record_loss(engine):
    engine_losses.append(engine.state.output[0]["loss"])

trainer.run()
print(engine_losses == hand_losses)    # True
`}
    explain={[
      ['2-5', 'The pieces of the loop become arguments. amp=False is the default.'],
      ['8-10', 'A plain function becomes a handler for one event.'],
      ['12', 'run() does the iterating and the steps.'],
      ['13', 'With the same seed and data order, every loss matches the hand-written loop.'],
    ]}
  />
);

const W8_PredictOutput: Page = () => (
  <PredictPage
    {...W8_S1}
    question="What does trainer.state.output hold?"
    context={
      <>
        <div>After the run, the engine keeps what the last iteration produced. The last batch had 2 volumes.</div>
        <div style={{ marginTop: 22 }}>A tensor, a dictionary or a list? How many entries, and which keys?</div>
      </>
    }
    answer="A list of 2 dictionaries: image, label, pred, loss"
    why="decollate=True splits the batch back into one dictionary per sample. The engine copies the batch loss (0.1109) into each one."
  />
);

const W8_FromEngine: Page = () => (
  <ConceptPage {...W8_S1} eyebrow="from_engine" title="from_engine picks values out of that list." sub="Handlers and metrics take an output_transform; from_engine builds the usual ones.">
    <W8_FromEngineDiagram />
  </ConceptPage>
);

const W8_HandlerTable: Page = () => (
  <ConceptPage {...W8_S1} eyebrow="monai.handlers" title="Each handler attaches to an event." sub="Pass them in when the engine is built, or call handler.attach(engine) later.">
    <DataTable
      columns={['Handler', 'Attach to', 'Runs', 'Does']}
      widths={['1.45fr', '1.55fr', '1.25fr', '1.25fr']}
      mono={[0]}
      size={23}
      rows={[
        ['ValidationHandler', 'trainer', 'every interval epochs', 'runs the evaluator'],
        ['StatsHandler', 'either', 'iterations, epochs', 'logs loss or metrics'],
        ['TensorBoardStatsHandler', 'either', 'iterations, epochs', 'writes TensorBoard files'],
        ['CheckpointSaver', 'evaluator (best) or trainer (final, interval)', 'only when you ask', 'saves weights'],
        ['CheckpointLoader', 'trainer; an evaluator only when it runs alone', 'every time that engine starts', 'loads weights'],
        ['EarlyStopHandler', 'evaluator', 'after each validation', 'stops the trainer'],
      ]}
    />
  </ConceptPage>
);

const W8_PredictSaver: Page = () => (
  <PredictPage
    {...W8_S1}
    question="How many files does this saver write?"
    file={`${W8_NB(1)} (shortened)`}
    code={`
saver = dict(save_dict={"net": net})
CheckpointSaver(save_dir=str(toy_dir / "default"),
                **saver).attach(evaluator)
CheckpointSaver(save_dir=str(toy_dir / "best"),
                save_key_metric=True,
                **saver).attach(evaluator)
...                  # logging, early stopping, history
trainer.run()        # 6 epochs, validation after each
`}
    context="The first saver gets only its two required arguments."
    answer={'default/: none.  best/: net_key_metric=0.9471.pt'}
    why="CheckpointSaver saves only what you ask for: save_key_metric, save_final and save_interval are all off by default, and nothing warns you."
  />
);

const W8_Defaults: Page = () => (
  <ConceptPage
    {...W8_S1}
    eyebrow="Read the defaults"
    title="Defaults to check before you trust a run."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <CkNum n="01" title="amp=False" body="Mixed precision is off in both engines unless you pass amp=True." />
        <CkNum n="02" title="A saver that saves nothing" body="Ask for save_key_metric=True, a final save or an interval." />
        <CkNum n="03" title="StatsHandler's output_transform" body="Takes the first dictionary and warns about tensors. Pass from_engine." />
      </div>
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <CkNum n="04" title="device has no default" body="SupervisedEvaluator needs it, like the trainer." />
        <CkNum n="05" title="Handler order" body="Handlers on one event run in the order they were attached." />
      </div>
    }
  />
);

const W8_Curves: Page = () => (
  <ConceptPage {...W8_S1} eyebrow="Bookkeeping as a handler" title="Two small handlers record the curves." sub="The toy run: the last training loss of each epoch, and the key metric after each validation.">
    <CkShot
      src={W8_imgCurves}
      w={1400}
      h={512}
      fit="contain"
      dark
      alt="Training loss falling from 0.90 to 0.11 over six epochs, and validation Dice rising from 0.47 to 0.95 with the best epoch 5 marked"
      caption="Toy run with seed 0, re-run by the course's figures.py. The best epoch is the one CheckpointSaver kept (Dice 0.947)."
    />
  </ConceptPage>
);

const W8_KnownAnswers: Page = () => (
  <CodePage
    {...W8_S1}
    eyebrow="Test the evaluator"
    title="Test an evaluator with answers you know."
    file={`${W8_NB(1)} (shortened)`}
    hl={[4, 5, 6, 7]}
    code={`
class KnownAnswerNet(torch.nn.Module):
    """A stand-in network: a perfect answer, or background."""
    def forward(self, x):          # x is the label map here
        labels = x if self.answer == "perfect" else \\
            torch.zeros_like(x)
        return 20.0 * one_hot(labels.round().long(),
                              self.num_classes) - 10.0

answers = key_metric_answers(dice_key_metric,
                             make_toy(4, seed=2), num_classes=2)
# perfect prediction scores 1           PASS
# all-background prediction scores 0    PASS
`}
    explain={[
      ['3', 'Feed the label in place of the image, so the stand-in can copy it.'],
      ['4-7', 'Confident logits for the chosen answer, as in Week 6.'],
      ['9-10', 'Run a real SupervisedEvaluator with the stand-in, for each answer.'],
      ['11-12', 'A key metric you can trust gives 1 and 0 here.'],
    ]}
  />
);

const W8_Week6Eval: Page = () => (
  <CodePage
    {...W8_S1}
    eyebrow="Real data"
    title="The Week 6 model, evaluated with engines."
    file={W8_NB(1)}
    hl={[5, 6, 8, 9, 10]}
    code={`
week6_net = UNet(**ckpt["unet_config"]).to(device)
week6_eval = SupervisedEvaluator(
    device=device, val_data_loader=val_loader,
    network=week6_net, amp=profile.amp,
    inferer=SlidingWindowInferer(roi_size=(32, 32, 32),
                                 sw_batch_size=4),
    postprocessing=post(3), key_val_metric=dice_key_metric(),
    val_handlers=[CheckpointLoader(
        load_path=str(ckpt["path"]), map_location=device,
        load_dict={"state_dict": week6_net})])
week6_eval.run()
# Dice per class: [0.884, 0.869]; checkpoint: [0.870, 0.855]
`}
    explain={[
      ['5-6', 'A sliding window of the 32³ training patch (Week 7).'],
      ['7', 'post(3): softmax, then one-hot prediction and label.'],
      ['8-10', <>The loader runs at <Code>STARTED</Code>; its key names the entry in the file.</>],
      ['12', 'metric_details keeps one Dice per case and class.'],
    ]}
  />
);

const W8_Divider2: Page = () => (
  <SectionDividerPage
    week={W8_LESSON.week}
    n={2}
    total={W8_SECTIONS.length}
    title={W8_SECTIONS[1]}
    sub="A folder of configs, weights and metadata that describes a whole workflow."
    items={['Bundle layout', 'metadata.json', 'ConfigParser', '@ $ % :: +', 'train.json', 'Configs are code']}
  />
);

W8_Divider2.transition = bloom;

const W8_BundleLayout: Page = () => (
  <ConceptPage
    {...W8_S2}
    eyebrow="What is in a Bundle"
    title="A Bundle is a folder you can run."
    split={760}
    gap={100}
    left={<W8_BundleTree />}
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Callout kicker="Definition" title="Bundle: a model plus everything needed to use it.">
          The Model Zoo publishes models in this format. The examples here use spleen_ct_segmentation 0.6.1.
        </Callout>
        <Bullets size={28} gap={18} items={['configs: complete workflows', 'models: the weights', 'docs: how it was made, the data licence']} />
      </div>
    }
  />
);

const W8_MetadataPage: Page = () => (
  <ConceptPage
    {...W8_S2}
    eyebrow="metadata.json"
    title="metadata.json describes what the model expects."
    sub="Inputs, outputs, claimed metric and intended use. Values from the spleen bundle."
    left={
      <div>
        <KV kw={330} k="version" v="0.6.1" />
        <KV kw={330} k="input" v="CT, 1 channel, 96³ patches" />
        <KV kw={330} k="output" v="0 background, 1 spleen" />
        <KV kw={330} k="claimed" v="mean_dice 0.961" />
        <KV kw={330} k="schema" v="URL of a JSON schema" />
      </div>
    }
    right={
      <Callout kicker="intended_use" title="This is an example, not to be used for diagnostic purposes.">
        A bundle states its own limits. Read them, and the licence, before you build on it.
      </Callout>
    }
  />
);

const W8_SyntaxTable: Page = () => (
  <ConceptPage {...W8_S2} eyebrow="Config syntax" title="The config syntax on one page." sub="A config is a dictionary of named items; ConfigParser reads, edits and builds them.">
    <DataTable
      columns={['Syntax', 'Meaning', 'Example']}
      widths={['1fr', '2.2fr', '1.7fr']}
      mono={[0, 2]}
      size={24}
      rows={[
        ['"_target_"', 'build an object of this class, or call this function', '"UNet"'],
        ['"@id"', 'the object built for another item (shared)', '"@network"'],
        ['"$..."', 'a Python expression, evaluated', '"$@bundle_root + \'/models\'"'],
        ['"%id"', 'a copy of another item\'s raw text (a new object)', '"%train::preprocessing"'],
        ['a::b::0', 'an id inside nested items (# in older files)', '"train::dataset::data"'],
        ['"+key"', 'when files merge: merge into the existing key', '"+handlers"'],
        ['"_disabled_"', 'do not build this item', 'true'],
      ]}
    />
  </ConceptPage>
);

const W8_RefsMacros: Page = () => (
  <CodePage
    {...W8_S2}
    eyebrow="ConfigParser"
    title="@ references share an object; % macros copy it."
    file={`${W8_NB(2)} (shortened)`}
    hl={[6, 7]}
    code={`
parser = ConfigParser({
    "spacing": [1.5, 1.5, 2.0], "n_classes": 2,
    "voxel_mm3": "$float(@spacing[0] * @spacing[1] * @spacing[2])",
    "net": {"_target_": "UNet", "spatial_dims": 3, "in_channels": 1,
            "out_channels": "@n_classes", ...},
    "same_net": "@net", "copied_net": "%net",
    "unused": {"_target_": "UNet", "_disabled_": True}})
# raw: @n_classes | parsed: 4.5
# @ shares: True | % copies: False | disabled: None
`}
    explain={[
      ['3', <><Code>$</Code> evaluates Python; <Code>@spacing</Code> is another item.</>],
      ['5', <>Raw text until <Code>get_parsed_content</Code> resolves it.</>],
      ['6', <><Code>@net</Code> is the same object; <Code>%net</Code> builds a second one.</>],
      ['7', <><Code>_disabled_</Code> items parse to None.</>],
    ]}
  />
);

const W8_PredictMerge: Page = () => (
  <PredictPage
    {...W8_S2}
    question='What is parser["x"] after merging?'
    context={
      <>
        <div>File 1 sets "x": {'{"a": 1}'} and file 2 sets "x": {'{"b": 2}'}. Then read_config([file1, file2]).</div>
        <div style={{ marginTop: 22 }}>What changes if file 2 uses "+x", or "x::b"?</div>
      </>
    }
    answer={'{"b": 2}; with "+x" or "x::b": {"a": 1, "b": 2}'}
    why="A later file replaces a whole top-level item. Name the nested id to change one value; start the key with + to merge. That is how evaluate.json overrides train.json."
  />
);

const W8_SplitRule: Page = () => (
  <ConceptPage {...W8_S2} eyebrow="train.json as a specification" title="train.json says which cases the model trained on." sub="Its data lines: images[:-9] for training, images[-9:] for validation, on sorted(glob(...)).">
    <W8_SplitStrip />
    <Callout kicker="Why it matters" title="Reading the config shows which nine cases the model never trained on.">
      The README agrees: "32 training images and 9 validation images". The bundle's evaluation runs on that list. The Medical Segmentation Decathlon (MSD) has no patient IDs, so the bundle splits by case.
    </Callout>
  </ConceptPage>
);

const W8_ConfigsAreCode: Page = () => (
  <ConceptPage
    {...W8_S2}
    eyebrow="Security"
    title="A bundle config is code."
    left={
      <Callout kicker="MONAI 1.6.1: ConfigParser, load and run" title="Any _target_ is called with no allow list; any $ value goes to eval().">
        run, and load without model=, warn: "Only proceed if this config is from a source you trust." ConfigParser runs the same code without a warning.
      </Callout>
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <CkNum n="01" title="Read before you run" body="Treat a downloaded config like a downloaded script." />
        <CkNum n="02" title="Read without running" body="eval_expr=False, instantiate=False, or MONAI_EVAL_EXPR=0 before import." />
        <CkNum n="03" title="Advisories" body="GHSA-873f-pvrv-4x83 (_target_, $); GHSA-wvpx-5qmp-46g3 (logging.conf)." />
      </div>
    }
    takeaway="A bundle config is an executable specification. Read it to learn what the model was trained on and expects. Run it only from a source you trust."
  />
);

const W8_Divider3: Page = () => (
  <SectionDividerPage
    week={W8_LESSON.week}
    n={3}
    total={W8_SECTIONS.length}
    title={W8_SECTIONS[2]}
    sub="Pin the version and the source, verify, run the bundle's own evaluation, and check its claims."
    items={['model_info.json', 'download', 'verify_metadata', 'load', 'run', 'MLflow', 'Held-out cases']}
  />
);

W8_Divider3.transition = bloom;

const W8_ZooToday: Page = () => (
  <ConceptPage
    {...W8_S3}
    eyebrow="The MONAI Model Zoo"
    title={`${W8_zoo.bundles} bundles, ${W8_zoo.bundle_versions} versions.`}
    sub={`models/model_info.json on the Zoo's dev branch, read ${W8_zoo.read}.`}
    left={
      <div>
        <KV kw={360} k="spleen_ct_segmentation" v={`${W8_zoo.spleen_versions} versions, ${W8_zoo.spleen_first} to ${W8_zoo.spleen_last}`} />
        <KV kw={360} k="segmentation" v="whole body CT, BraTS, prostate" />
        <KV kw={360} k="foundation" v="vista3d, maisi_ct_generative" />
        <KV kw={360} k="also" v="pathology, generative, templates" />
      </div>
    }
    right={
      <CkCard kicker="Where the files are" title="Three hosts in 2026." tone="tint">
        <div style={{ marginTop: 16 }}>
          <Bullets size={27} gap={14} items={['Hugging Face: MONAI/<name>, newest', 'NVIDIA NGC: older versions', 'GitHub release: the oldest']} />
        </div>
      </CkCard>
    }
  />
);

const W8_SourcesTable: Page = () => (
  <ConceptPage {...W8_S3} eyebrow="download(source=...)" title="Each download source needs a different package." sub="MONAI 1.6.1, monai/bundle/scripts.py; checked for spleen_ct_segmentation in October 2026.">
    <DataTable
      columns={['source', 'Where it looks', 'Needs']}
      widths={['1.2fr', '2.6fr', '1.1fr']}
      mono={[0, 2]}
      size={24}
      rows={[
        ['"monaihosting"', 'Hugging Face MONAI/<name> (the default); NGC only if Hugging Face reports it missing', 'huggingface_hub'],
        ['"huggingface_hub"', 'Hugging Face, with repo="MONAI/<name>"', 'huggingface_hub'],
        ['"ngc"', 'NGC, file by file: spleen up to 0.5.9', 'requests'],
        ['"github"', 'the Zoo release hosting_storage_v1: up to 0.5.3', 'requests'],
        ['url=...', 'any zip you name', ''],
      ]}
    />
  </ConceptPage>
);

const W8_PredictVersion: Page = () => (
  <PredictPage
    {...W8_S3}
    question="Which vista3d does an unpinned download get?"
    file={W8_NB(3)}
    code={`
from monai.bundle import get_bundle_versions

v = get_bundle_versions("vista3d")  # reads model_info.json
as_numbers = lambda s: tuple(int(p) for p in s.split("."))
print(v["latest_version"],
      max(v["all_versions"], key=as_numbers))
`}
    context={`In model_info.json on ${W8_zoo.read}, vista3d had versions 0.4.1 to ${W8_zoo.vista3d_newest}. Without a version, download takes latest_version.`}
    answer={`${W8_zoo.vista3d_string_last}; the newest is ${W8_zoo.vista3d_newest}`}
    why="get_bundle_versions sorts the versions as text, and the character 8 comes after 1. Pin the version, and the source, in every download."
  />
);

const W8_PinCode: Page = () => (
  <CodePage
    {...W8_S3}
    eyebrow="Download once, then check"
    title="Pin the version, the source and the checksum."
    file={W8_NB(3)}
    hl={[5, 6, 8, 9, 12]}
    code={`
import hashlib
from pathlib import Path
from monai.bundle import download

NAME, VERSION = "spleen_ct_segmentation", "0.6.1"
PRETRAINED_MD5 = "be4fa95e236df91766147c112ee6fafd"

download(name=NAME, version=VERSION, source="monaihosting",
         bundle_dir="bundles", progress=False)
weights = Path("bundles") / NAME / "models" / "model.pt"
digest = hashlib.md5(weights.read_bytes()).hexdigest()
assert digest == PRETRAINED_MD5, f"model.pt changed: {digest}"
`}
    explain={[
      ['5', 'The newest version on Hugging Face in October 2026.'],
      ['6', 'The checksum of model.pt, the same file in 0.5.3, 0.5.9 and 0.6.1.'],
      ['8-9', 'The default source asks Hugging Face and needs huggingface_hub.'],
      ['10-12', 'Stop if the weights are not the file you checked.'],
    ]}
  />
);

const W8_VerifyPage: Page = () => (
  <ConceptPage
    {...W8_S3}
    eyebrow="verify_metadata"
    title="verify_metadata validates metadata.json."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <CkNum n="01" title="It reads the schema URL" body="metadata.json names its JSON schema; 0.6.1 uses meta_schema_20240725." />
        <CkNum n="02" title="It downloads that schema" body="A few kB, unless a file is already at filepath." />
        <CkNum n="03" title="It validates every field" body="A missing or misnamed key fails with its name." />
      </div>
    }
    right={
      <Callout kicker="Trap" title="It reuses an existing filepath without a URL check.">
        A schema saved for one bundle can silently validate another. The notebook passes the course's checksummed copy of the schema the file names, which also works offline.
      </Callout>
    }
  />
);

const W8_LoadTwoWays: Page = () => (
  <ConceptPage
    {...W8_S3}
    eyebrow="monai.bundle.load"
    title="What load(model=net) and load() return."
    left={
      <CkCard kicker="load(name, model=net, ...)" title="Your network, with the bundle's weights." h={330}>
        <div style={{ marginTop: 20 }}>
          <Bullets size={27} gap={14} items={['Loads models/model.pt into net; returns net.', 'Not strict: copies matching names only.', 'So compare the state dicts after.']} />
        </div>
      </CkCard>
    }
    right={
      <CkCard kicker="load(name, ...)" title="A network built from train.json." accent={C.coral} h={330}>
        <div style={{ marginTop: 20 }}>
          <Bullets size={27} gap={14} items={['Parses a config, so it warns about code.', 'Returns an nn.Module with the weights loaded.', 'net.load_state_dict(load(...)) fails.']} />
        </div>
      </CkCard>
    }
    takeaway="To reuse Zoo weights, build the network the bundle's network_def describes, pass it as model=, and compare every tensor with model.pt."
  />
);

const W8_RunEval: Page = () => (
  <CodePage
    {...W8_S3}
    eyebrow="monai.bundle.run"
    title="Run the bundle's own evaluation."
    file={W8_NB(3)}
    hl={[5, 6, 8, 9, 11]}
    code={`
import pandas as pd
from monai.bundle import run

bundle = "bundles/spleen_ct_segmentation"
run(config_file=[f"{bundle}/configs/train.json",
                 f"{bundle}/configs/evaluate.json"],
    bundle_root=bundle, dataset_dir="data/Task09_Spleen",
    output_dir="eval", tracking="mlflow",
    **{"validate::handlers::0::map_location": "@device"})

scores = pd.read_csv("eval/val_mean_dice_raw.csv")
# 9 held-out cases, mean Dice 0.9606, about 8 s on one GPU
`}
    explain={[
      ['5-6', 'train.json, then evaluate.json on top: a checkpoint loader, Invertd and a per-case CSV.'],
      ['7-8', 'bundle_root, dataset_dir and output_dir override items in train.json. tracking="mlflow" adds an MLflow handler.'],
      ['9', 'model.pt holds cuda:0 tensors, so map them to the run\'s device.'],
      ['11-12', 'One row per case, with the values a single mean hides.'],
    ]}
  />
);

const W8_SpleenResult: Page = () => (
  <ConceptPage {...W8_S3} eyebrow="The bundle's own output" title="0.9606 on the nine held-out cases." sub="The metadata claims 0.961. Per case 0.929 to 0.970, against a label that also went through Invertd.">
    <CkShot
      src={W8_imgSpleen}
      w={1500}
      h={534}
      fit="contain"
      dark
      alt="Held-out CT case spleen_9 in axial, coronal and sagittal planes with the bundle's spleen mask in yellow"
      caption="spleen_ct_segmentation inference.json on spleen_9, inverted to the original grid and drawn in three planes (Dice 0.971 against the original label file)."
    />
  </ConceptPage>
);

const W8_Cautions: Page = () => (
  <ConceptPage
    {...W8_S3}
    eyebrow="Check the claims"
    title="Two cautions before you quote 0.961."
    left={
      <CkCard kicker="1" title="train.json keeps the checkpoint with the best Dice on these nine cases." h={380}>
        <div style={{ marginTop: 18, fontSize: 26, lineHeight: 1.45, color: C.muted }}>A score on the cases that chose the checkpoint is optimistic.</div>
      </CkCard>
    }
    right={
      <CkCard kicker="2" title="No clean test set is left." accent={C.coral} h={380}>
        <div style={{ marginTop: 18, fontSize: 26, lineHeight: 1.45, color: C.muted }}>The model trained on the other 32 labelled cases, and MSD publishes no test labels.</div>
      </CkCard>
    }
    takeaway="Find a bundle in the Zoo, pin its version, source and checksum, run its own evaluation, and treat its score as a validation score until new cases test it."
  />
);

const W8_Divider4: Page = () => (
  <SectionDividerPage
    week={W8_LESSON.week}
    n={4}
    total={W8_SECTIONS.length}
    title={W8_SECTIONS[3]}
    sub="Override a bundle's config to fine-tune it, measure what it costs, and package the result."
    items={['Overrides', 'Handler order', 'Measured cost', 'Packaging']}
  />
);

W8_Divider4.transition = bloom;

const W8_Overrides: Page = () => (
  <ConceptPage {...W8_S4} eyebrow="Fine-tuning" title="Fine-tune by overriding the config." sub="Start from pretrained weights, train a little with a smaller learning rate, and validate on unseen cases.">
    <DataTable
      columns={['Override', 'Why']}
      widths={['1.5fr', '2.5fr']}
      mono={[0]}
      size={25}
      rows={[
        ['bundle_root, ckpt_dir, output_dir', 'read the bundle; write everything into our run folder'],
        ['train::dataset::data', 'our 5 cases (2 on cpu), from the held-out nine'],
        ['validate::dataset::data', 'our other 4 cases (2 on cpu)'],
        ['epochs, optimizer::lr', 'a short run at 1e-4, 20 times smaller'],
        ['device, ...::amp, ...::progress', 'follow the compute profile, hide progress'],
      ]}
    />
    <div style={{ marginTop: 24, fontSize: 26, lineHeight: 1.4, color: C.soft }}>
      <Em>Caveat:</Em> validation on these nine cases already chose this checkpoint. The exercise shows the workflow and claims no improvement.
    </div>
  </ConceptPage>
);

const W8_HandlerOrder: Page = () => (
  <CodePage
    {...W8_S4}
    eyebrow="Baseline first"
    title="Handler order changes the baseline score."
    file={W8_NB(4)}
    hl={[2, 3, 4, 5, 6, 7, 8]}
    code={`
handlers = ft["train::handlers"]     # the raw list
validation = next(h for h in handlers
                  if h["_target_"] == "ValidationHandler")
validation["exec_at_start"] = True
handlers.insert(0, {"_target_": "CheckpointLoader",
                    "map_location": "@device",
                    "load_path": str(BUNDLE / "models" / "model.pt"),
                    "load_dict": {"model": "@network"}})
# ['CheckpointLoader', 'LrScheduleHandler',
#  'ValidationHandler', 'StatsHandler', ...]
`}
    explain={[
      ['2-4', 'Find it by _target_; validate once at the start for the baseline.'],
      ['5-8', 'Load the pretrained weights, by their full path.'],
      ['5', 'insert(0, ...): both run at STARTED, in list order.'],
      ['9-10', 'Appended last, the baseline scored the untrained network: Dice 0.009.'],
    ]}
  />
);

const W8_PredictFit: Page = () => (
  <PredictPage
    {...W8_S4}
    question="Does fine-tuning fit in 8 GB?"
    context={
      <>
        <div>The bundle's README says training needs "at least 12GB of GPU memory".</div>
        <div style={{ marginTop: 22 }}>Our run keeps the bundle's batch settings: 2 volumes, 4 patches of 96³ each, mixed precision.</div>
      </>
    }
    answer="Yes: 1.5 GB at the peak on gpu-8gb"
    why="A README states what its authors' full training used. Measure your own run instead of trusting it."
  />
);

const W8_Measured: Page = () => (
  <ConceptPage {...W8_S4} eyebrow="Measured" title="What fine-tuning cost, and what it changed." sub="Runs committed to the course. The CPU run hid the GPU and used 48 cores.">
    <DataTable
      columns={['Profile', 'Cases', 'Epochs', 'Time', 'Peak GPU', 'Baseline', 'Best (epoch)', 'Last']}
      widths={['1.05fr', '0.85fr', '0.8fr', '0.8fr', '0.95fr', '0.95fr', '1.2fr', '0.9fr']}
      mono={[1, 2, 3, 4, 5, 6, 7]}
      rows={[
        ['gpu-8gb', '5 / 4', '3', '7 s', '1.5 GB', '0.9497', '0.9509 (3)', '0.9509'],
        ['cpu', '2 / 2', '1', '27 s', 'none', '0.9625', '0.9629 (1)', '0.9629'],
      ]}
    />
    <Callout kicker="Audited" title="model.pt is unchanged; the saver wrote a fine-tuned epoch with changed parameters.">
      best_metric_epoch is at least 1, so the saved file is not the baseline copy. A change in the fourth decimal is noise.
    </Callout>
  </ConceptPage>
);

const W8_Packaging: Page = () => (
  <ConceptPage
    {...W8_S4}
    eyebrow="Packaging your own bundle"
    title="Start from a working bundle, then adapt it."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <CkNum n="01" title="Copy configs/" body="Change network_def, the preprocessing and the data list." />
        <CkNum n="02" title="Rewrite metadata.json" body="Inputs, outputs, versions, licence, intended use." />
        <CkNum n="03" title="Run a new user's checks" body="verify_metadata, then run with inference.json." />
      </div>
    }
    right={
      <Callout kicker="Exercise 4" title="Two bundles packaged by an agent, from one task.">
        The recorded pair writes the same masks. It differs in one packaging check: whether the agent ran verify_metadata.
      </Callout>
    }
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Engines and handlers
  W8_Divider1: `This section replaces the hand-written loop with MONAI's engines, then attaches validation, logging, checkpoints and early stopping as handlers. We use a toy problem first, so every number is easy to check, and then the Week 6 model. About 22 minutes for this section.`,
  // Four jobs
  W8_FourJobs: `A hand-written training loop does four jobs at once. It iterates over epochs and batches, takes a training step, does periodic work like validating and saving, and keeps the losses and metrics. An engine takes the first two jobs. Handlers take the periodic work and most of the bookkeeping, and the evaluator itself records the best value of its key metric and the epoch it came from.`,
  // Events
  W8_EventsPage: `trainer.run() starts an engine, which MONAI builds on PyTorch Ignite. The engine owns the loop: for every batch it runs the forward pass, the loss, the backward pass and the optimizer step. Around that it fires named events: started, epoch started, iteration completed, epoch completed and so on. A handler attaches to the events it needs. A checkpoint loader runs when the engine starts, a logger after each iteration, and a validation handler after each epoch. That's why a config can describe a whole training run as one trainer and a list of handlers.`,
  // Trainer code
  W8_TrainerCode: `Here is the toy loop run by SupervisedTrainer. The pieces of the loop become arguments, and a plain function becomes a handler with the on decorator. With the same seed and data order, every loss is identical to the hand-written loop, so the engine computes exactly what the loop computed. Mixed precision is off by default.`,
  // Predict output
  W8_PredictOutput: `Ask what the engine keeps after the run. Most people expect a tensor or one dictionary. It is a list of two dictionaries, one per volume, because the engine decollates each batch, and it copies the loss into every dictionary.`,
  // from_engine
  W8_FromEngine: `Because the output is a list of dictionaries, handlers and metrics need a way to pick values out of it. from_engine with pred and label returns two lists, which is what a metric wants. With first equal to True it takes only the first dictionary, which is how you log the loss.`,
  // Handler table
  W8_HandlerTable: `These are the handlers we use this week, where each one attaches and when it runs. You can pass them to the engine when you build it, or attach them later. Two rows need care. A saver of the best key metric goes on the evaluator, while final and interval saves belong on the trainer. And a loader goes on the trainer: an evaluator that the validation handler runs starts again at every validation, so a loader there would reload the file each time and undo the training. The table is also your reference for Exercise 1.`,
  // Predict saver
  W8_PredictSaver: `We attach two savers to the same evaluator and train for six epochs with a validation after each. Most people predict one file for the first saver. It writes nothing: CheckpointSaver saves only what you ask for, and by default you ask for nothing, without a warning.`,
  // Defaults
  W8_Defaults: `Before you trust an engine run, check these defaults. Mixed precision is off, a saver saves nothing until you ask, and StatsHandler's default picks the first dictionary and warns about every tensor in it. The evaluator's device has no default, and handlers on the same event run in the order you attached them.`,
  // Curves
  W8_Curves: `Bookkeeping is a handler too. Two small handlers recorded the last training loss of each epoch and the key metric after each validation, and figures.py re-ran the same seeded toy run to draw them. The dashed line is the best epoch, the one the second CheckpointSaver kept.`,
  // Known answers
  W8_KnownAnswers: `Week 6 tested a loss with predictions whose score we knew. Here we do the same for an evaluator: a stand-in network returns either a perfect answer or background everywhere, and we run a real evaluator with it. A key metric you can trust scores one and zero. Exercise 1 asks you to use this method.`,
  // Week 6 evaluation
  W8_Week6Eval: `Now real data: the Week 6 checkpoint, evaluated with a SupervisedEvaluator, a 32 cubed sliding window and the same post-processing. CheckpointLoader loads the weights when the evaluator starts, and the key in its load dictionary names the entry in the checkpoint file. The scores are within a few hundredths of what Week 6 recorded.`,
  // Divider: The Bundle format
  W8_Divider2: `This section is about the Bundle: the folder format the spleen weights came from. We read its metadata, learn the config syntax with a toy, and then read the spleen bundle's training config as a specification. About 15 minutes for this section.`,
  // Bundle layout
  W8_BundleLayout: `A Bundle is a model plus everything needed to use it, in one folder. configs holds metadata.json, which describes the model, and the workflows you can run: train.json, inference.json, and evaluate.json, which changes parts of train.json. models holds the weights, as a state dictionary in model.pt and as TorchScript in model.ts. docs has the README, which says how the model was made, and the data licence. The Model Zoo publishes its models in this format. The examples in this talk use one of them, spleen_ct_segmentation, version 0.6.1.`,
  // Metadata
  W8_MetadataPage: `metadata.json says what goes in and what comes out: a CT image with one channel, in patches of 96 cubed, and two output channels, background and spleen. It also states a claimed mean Dice of 0.961, and an intended use, which says the model is an example and isn't for diagnostic purposes. The schema line names the JSON schema the file follows, which MONAI's verify_metadata checks it against. Read the intended use and the licence before you build on any bundle. The Model Zoo section checks the 0.961 claim.`,
  // Syntax table
  W8_SyntaxTable: `This table covers the config syntax you need to read a bundle. _target_ builds an object of the named class, or calls a function. @ refers to the object another item built, so two references share one object. A dollar sign marks a Python expression, which MONAI evaluates. Percent copies another item's raw text, so it builds a new object. Double colons address nested items, and older files, including the spleen bundle, use a hash sign. A plus at the start of a key merges it into the same key from an earlier file. And _disabled_ skips an item. MONAI class names work without a module path. Less common keys, such as _requires_, _desc_ and _mode_, are on the config_syntax page of the MONAI documentation.`,
  // References and macros
  W8_RefsMacros: `The toy config shows the difference that confuses most people. Raw values stay text until get_parsed_content resolves them. An @ reference returns the same object, while a percent macro copies the text and builds a second network. The is checks confirm it.`,
  // Predict merge
  W8_PredictMerge: `Bundles combine files, and this is the rule. A later file replaces a whole top-level item, so the result is file 2's value, with only b. Name the nested id, or start the key with a plus, and the two dictionaries merge. That is how evaluate.json overrides parts of train.json.`,
  // Split rule
  W8_SplitRule: `The data lines of train.json say which cases the model trained on. It sorts the file list, trains on all but the last nine files, and validates on the last nine. sorted() compares strings character by character, so 10 comes before 2, and the nine held-out cases are spleen_56, 59, 6, 60, 61, 62, 63, 8 and 9. They aren't the nine highest numbers. The README confirms the count: 32 training and 9 validation images. The bundle's own evaluation runs on exactly these nine cases. The Decathlon publishes no patient IDs, so the split can only be by case.`,
  // Configs are code
  W8_ConfigsAreCode: `A config is code. Any _target_ is called without an allow list, and any dollar value goes to Python's eval. MONAI 1.6.1 prints a warning whenever run parses a config, and whenever load does, which happens when you don't pass a model. ConfigParser on its own evaluates the same expressions with no warning. To inspect a config you don't trust yet, turn evaluation and instantiation off, or set MONAI_EVAL_EXPR to 0 before importing MONAI. The second advisory is about logging.conf, which MONAI now checks so that it can't run code. Read a downloaded config the way you would read a downloaded script, before you run it.`,
  // Divider: The Model Zoo
  W8_Divider3: `This section goes to the Model Zoo: find a bundle, download it with a pinned version and source, verify its metadata, load its weights, and run its own evaluation. We keep a record of that run in MLflow and read it back. Then we check its reported Dice against the cases it held out. About 15 minutes for this section.`,
  // Zoo today
  W8_ZooToday: `The Zoo lists every published bundle version in one JSON file; the numbers on this page come from it on the build date. The spleen bundle alone has 34 versions. In 2026 the newest versions are on Hugging Face, older ones on NVIDIA NGC and the oldest in a GitHub release.`,
  // Sources table
  W8_SourcesTable: `Each download source looks in a different place and needs a different package. The default, monaihosting, asks Hugging Face and needs huggingface_hub; the course environment has it. It falls back to NGC only when Hugging Face says the bundle or the version does not exist; a network error is not caught. NGC and GitHub only hold older spleen versions.`,
  // Predict version
  W8_PredictVersion: `Ask the room before you reveal the answer. Without a version, download asks for the latest one, and for the default source that comes from get_bundle_versions. It reads the Zoo's model_info.json from GitHub and sorts the version strings as text. As text, 0.5.8 sorts after 0.5.11, because the character 8 comes after 1. So an unpinned download of vista3d gets an older model than the newest one. The fix is to pin the version, and the source, in every download.

vista3d is the Model Zoo bundle for NVIDIA's NV-Segment-CT model. Its code is Apache 2.0, and its weights carry NVIDIA's NCLS v1 licence, which allows only non-commercial use, for research or evaluation. Read a bundle's LICENSE before you build on it.`,
  // Pin code
  W8_PinCode: `Pin three things: the version, the source, and the checksum of the weights. The version, because an unpinned download can pick the wrong one. The source, because each source looks in a different place. The default, monaihosting, asks Hugging Face and needs the huggingface_hub package. And the checksum, because a version number doesn't tell you whether the weights changed. Here model.pt is byte for byte the same file in versions 0.5.3, 0.5.9 and 0.6.1. The course also compared the config files of 0.5.9 and 0.6.1 and found them identical, so 0.6.1 changed only the metadata. The configs are code too, so if you will run them, record their checksums the same way.`,
  // Verify
  W8_VerifyPage: `verify_metadata validates metadata.json against the schema the file names, which normally means one small download. There is a trap. If a file already exists at filepath, it is reused without checking that it is the same schema. The notebook avoids that by passing the course's own checksummed copy of the 2024 or the 2022 schema, whichever the file names, so the check also runs offline.`,
  // Load two ways
  W8_LoadTwoWays: `load gives you a bundle's weights without running a workflow, and it does two different things. With model set to your network, it loads models/model.pt into that network, with weights_only, and returns the same object. It isn't strict. It copies only the tensors whose names and shapes match, and logs how many. A network built with other settings keeps random weights for the rest, without an error, so compare every tensor with model.pt after loading. Without model, load parses train.json, prints the configs-are-code warning, and returns a network built from the config. So the older tutorial pattern, load_state_dict around load, raises a TypeError in 1.6.1.`,
  // Run evaluation
  W8_RunEval: `The bundle's README gives a command line for its evaluation, and monai.bundle.run does the same from Python. It reads train.json, then evaluate.json on top of it. evaluate.json adds a checkpoint loader for model.pt, inverts each prediction back to the original image grid, and saves a Dice value per case.

config_file and tracking are arguments of run. Every other keyword overrides one item of the config. One override matters on a machine without a GPU. model.pt holds tensors saved on the first GPU, and the checkpoint loader in evaluate.json has no map location, so the override sets it to the run's device. With MLflow installed, tracking equal to mlflow adds MONAI's MLflow handler, which keeps a record of the run in a SQLite file in the output folder.

The course ran this evaluation on the nine held-out cases in about 8 seconds on one GPU, with a mean Dice of 0.9606.`,
  // Spleen result
  W8_SpleenResult: `This is the bundle's own output on spleen_9, one of the held-out cases, inverted back to the original CT grid. Across the nine held-out cases the mean Dice is 0.9606, which matches the claim of 0.961. Per case it ranges from 0.929 for spleen_56 to 0.970 for spleen_9. Note what it compares against. evaluate.json sends the label through the same resampling and Invertd round trip, with nearest-neighbour interpolation, so the label is a resampled copy of the file on disk. Against the original label file, spleen_9 scores 0.971, the number in the caption.`,
  // Cautions
  W8_Cautions: `Two cautions before you quote that number. train.json's checkpoint saver keeps the epoch with the best Dice on these nine cases, so a score on them is optimistic. And the model trained on the other 32 labelled cases, while the Decathlon publishes no labels for its test images, so no clean test set is left. An honest test needs new labelled cases that were never used to choose anything. So pin the bundle, run its own evaluation, and quote the result as a validation score until such cases test it.`,
  // Divider: Fine-tuning and instruction files
  W8_Divider4: `This section fine-tunes the spleen bundle by overriding its config, measures what fine-tuning costs, and packages the result as a bundle. Allow about 11 minutes.`,
  // Overrides
  W8_Overrides: `Fine-tuning starts from pretrained weights and trains a little more, with a smaller learning rate, on your own cases. With a bundle you override its training config instead of editing it: where to read and write, which cases, how long and how fast, and the profile settings. Point out that validation on these nine cases already chose this checkpoint, so this is a workflow exercise.`,
  // Handler order
  W8_HandlerOrder: `Two handlers complete the setup: a validation at the start, which gives the baseline, and a checkpoint loader for the pretrained weights. We find the validation handler by its _target_, not by its position in the list, which a new bundle version may change. Both run when the trainer starts, in list order, so the loader goes first. Appended at the end, the baseline scored the untrained network, a Dice of 0.009.`,
  // Predict fit
  W8_PredictFit: `The README says training needs at least 12 gigabytes. Ask whether our fine-tuning run fits in 8. It peaks at about 1.5 gigabytes. The README describes the authors' full training, so measure your own run instead of relying on it.`,
  // Measured
  W8_Measured: `These are the measured costs on both profiles. The baseline is already about 0.95 and a few epochs move it only in the fourth decimal, which is noise, and what you should expect from a model trained on nearly every spleen in the dataset. The audit has to check more than whether the best score is at least the baseline, because the baseline validation makes the saver write the pretrained weights first. It checks that the best epoch is a fine-tuned one, and that the saved parameters differ from the pretrained ones: batch-norm statistics change even at a learning rate of zero. The pretrained file itself is unchanged.`,
  // Packaging
  W8_Packaging: `To package your own bundle, start from one that works and adapt it: the network, the preprocessing and the data list in inference.json, and a rewritten metadata.json. Then run the checks a new user would run: verify_metadata, and the bundle itself. In Exercise 4 you audit two bundles packaged this way by an agent. Tell learners up front that the recorded pair writes identical masks, and the two variants differ in one packaging check, whether the agent ran verify_metadata. Your own pair may differ in more.`,
};
// </notes>
