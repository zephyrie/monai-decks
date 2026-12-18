/**
 * Module prompt-card-given: Prompt card: given
 *
 * Copied from the MONAI Core course, week 0 prompt card (page 42), commit 9083afd by tools/import_course.py. Week names carry the `W0_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
/** The Exercise 3 prompt card as learners see it (shortened). A given card has no blanks. */
const W0_PromptCardPage: Page = () => (
  <ConceptPage
    week={W0_LESSON.week}
    chapter="Prompt cards"
    eyebrow="Prompt: given"
    title="A prompt card is a complete spec, ready to paste."
    split={1040}
    gap={60}
    left={
      <CkCodeBlock
        w={1040}
        lang="text"
        title={`${W0_LESSON.notebook} (shortened)`}
        size={21}
        hl={[13, 14, 15]}
        code={`
Week 0, Exercise 3 (PyTorch 2.14, MONAI 1.6.1). Write the code
into the Path B cell. Use: TinyCNN, train_loader, val_loader,
device, EPOCHS, predict (it leaves the model in eval mode).
Define train_classifier(model, train_loader, val_loader,
                        epochs, device), returning a dict:
1. Adam (lr=1e-3) and CrossEntropyLoss, made inside.
2. "init_loss": the validation loss before any update.
3. Each epoch: model.train(); for each batch zero_grad,
   forward, loss, backward, step; keep loss.item().
4. Validate with predict: the loss and the accuracy.
5. Return init_loss and three lists of Python floats.
Check the result: paste the dictionary after EPOCHS epochs.
Ask me for my prediction first. Do not edit or weaken the
My check or audit cells. Run the audit cells, never a copy.
End with: code, assumptions, real output, audit table.
`}
      />
    }
    right={
      <div>
        <Bullets
          size={26}
          gap={18}
          items={[
            'A given card is complete. It names the variables, the steps and the checks.',
            'Before you paste it, write down your prediction of the loss at initialisation.',
            "The agent's report of the audit is a claim. Run the audit cells yourself.",
          ]}
        />
        <div style={{ marginTop: 32 }}>
          <Callout kicker="From the MONAI Agent Kit">basics/pytorch-training-loop.md, filled in for this notebook.</Callout>
        </div>
      </div>
    }
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // A prompt card is a complete spec
  W0_PromptCardPage: `This prompt card comes from the MONAI Core course, shortened. A given card is complete. It names the notebook's variables, lists the steps, and says which checks the agent must run and paste. Before you paste it, write down what you expect. For this card that is the loss at initialisation. When the reply comes back, read the assumptions the agent lists, then run the audit cells yourself. The agent's report of the audit is only a claim until your own run matches it. Other cards leave the key decisions blank, or leave the whole prompt to you.`,
};
// </notes>
