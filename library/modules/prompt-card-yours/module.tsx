/**
 * Module prompt-card-yours: Prompt card: yours
 *
 * Copied from the MONAI Core course, week 8 prompt card (page 42), commit 9083afd by tools/import_course.py. Week names carry the `W8_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
/** The kit prompt that Exercise 2's card starts from (shortened), placeholders highlighted. */
const W8_PromptCardPage: Page = () => (
  <ConceptPage
    week={W8_LESSON.week}
    chapter="Prompt cards"
    eyebrow="Prompt: yours"
    title="You write the card, starting from a kit prompt."
    split={1040}
    gap={60}
    left={
      <CkCodeBlock
        w={1040}
        lang="text"
        title="agent-kit/prompts/workflows/bundle-mlflow.md (shortened)"
        size={21}
        hl={[1, 3, 5, 6, 10]}
        code={`
Run the MONAI bundle <BUNDLE_NAME> on my data with MLflow
tracking, evaluation only first.
1. Download it, pinned to <VERSION>; record the MD5 of model.pt.
2. Tell me from the configs what it evaluates and writes.
3. Overrides only: the evaluation case list set to <CASE_LIST>;
   output_dir in <RUN_DIR>; map_location="@device" on the
   CheckpointLoader, found by its _target_.
4. Run with tracking="mlflow"; if mlflow is missing, stop.
5. Paste the per-case file, the MD5 again, and the run read
   back with MlflowClient(tracking_uri=...<RUN_DIR>/mlruns.db).
List the assumptions you made, then show the real output.
`}
      />
    }
    right={
      <div>
        <Bullets
          size={26}
          gap={18}
          items={[
            'Each placeholder is a value you choose: the bundle, the cases and the run folder.',
            'Keep each setting the task needs, with its reason. Cut the steps it does not need.',
            'Ask the agent for assumptions and real output, then run the audit yourself.',
          ]}
        />
        <div style={{ marginTop: 32 }}>
          <Callout kicker="From the MONAI Agent Kit">
            Fill in the placeholders to run another bundle the same way.
          </Callout>
        </div>
      </div>
    }
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Prompt card
  W8_PromptCardPage: `This is a MONAI Agent Kit prompt, shortened. This kind of card has no blanks. You write the prompt yourself, starting from a kit prompt like this one. The highlighted lines hold the placeholders, the values you choose: the bundle and its version, the cases and the run folder. Keep each setting the task needs, with its reason, and cut the steps it does not need. End by asking the agent for its assumptions and the real output. The agent's report of the audit is only a claim, so run the audit cells yourself and go by their tables.`,
};
// </notes>
