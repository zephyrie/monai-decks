/**
 * Module prompt-card-complete: Prompt card: complete it
 *
 * Copied from the MONAI Core course, week 5 prompt card (page 42), commit 9083afd by tools/import_course.py. Week names carry the `W5_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W5_PromptCardPage: Page = () => (
  <ConceptPage
    week={W5_LESSON.week}
    chapter="Prompt cards"
    eyebrow="Prompt: complete it"
    title="A prompt card leaves the key decisions to you."
    split={1040}
    gap={60}
    left={
      <CkCodeBlock
        w={1040}
        lang="text"
        title={`${W5_LESSON.notebook} (shortened)`}
        size={21}
        hl={[6, 7, 8, 9, 10, 11]}
        code={`
Week 5, Exercise 3 (MONAI 1.6.1). Write the code into the
Path B cell. Classes: 0 AbdomenCT, ..., 3 ChestCT, ...
1. imbalanced_loader = make_loader(imbalanced_train, ...)
2. plain_model and weighted_model from train_and_validate.
3. test_report(model): logits and labels from predict, then
   post_prob, post_pred and post_label applied to ____
   because ____.
   ConfusionMatrixMetric(metric_name=["sensitivity",
   "specificity"], reduction="mean_batch",
   include_background=____) because ____,
   with y_pred = ____ because ____.
   ROCAUCMetric(average="none"); "auc" is their mean.
Check the result: the table and my check_metrics.
Build with my values. Show your code too. List the
assumptions this card does not state. Run the audit itself.
`}
      />
    }
    right={
      <div>
        <Bullets
          size={26}
          gap={18}
          items={[
            'Each blank is a decision. Write a value and a reason. Each one changes the code, so a wrong value fails the audit.',
            'Fill them in before you paste the card. The agent may explain a trade-off, but you choose.',
            'The card gives the names, the steps and the checks to paste.',
          ]}
        />
        <div style={{ marginTop: 32 }}>
          <Callout kicker="From the MONAI Agent Kit">training/classification-2d.md, filled in for this notebook.</Callout>
        </div>
      </div>
    }
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // A prompt card leaves the key decisions to you
  W5_PromptCardPage: `This prompt card comes from the MONAI Core course's classification notebook, shortened. The card gives the notebook's names, the steps and the checks the agent must run. The highlighted lines hold three decisions. Where do the post transforms go? Does channel 0 stay in the report? What does the confusion matrix metric receive? You fill in each blank with a value and a reason before you paste the card. Each value changes the code, so a wrong one fails the audit. The agent can explain a trade-off, but the choice is yours.`,
};
// </notes>
