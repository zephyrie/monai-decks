/**
 * Module directing-agents: Directing a coding agent
 *
 * Copied from the MONAI Core course, week 5 section 5 (pages 37-41), commit 9083afd by tools/import_course.py. Week names carry the `W5_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W5_S5 = sectionChrome(W5_LESSON.week, 5, W5_SECTIONS[4]);

const W5_Divider5: Page = () => (
  <SectionDividerPage
    week={W5_LESSON.week}
    n={5}
    total={W5_SECTIONS.length}
    title={W5_SECTIONS[4]}
    sub="A seven-step workflow in which you write the checks and run the audit yourself."
    items={['Seven steps', 'Checks first', 'Complete the card', 'Your own audit run', 'Record what you checked']}
  />
);

W5_Divider5.transition = bloom;

const W5_WorkflowPage: Page = () => (
  <ConceptPage
    {...W5_S5}
    eyebrow="Directing an agent"
    title="The workflow in seven steps."
    sub="Steps 1 and 2 come before any code. Steps 4 to 7 check what the agent wrote."
    left={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <CkNum n="01" title="Checks first" body="Write the checks a right result must pass." />
        <CkNum n="02" title="Complete the card" body="Write a value and a reason for each decision." />
        <CkNum n="03" title="Paste the card" body="The agent lists the assumptions the card leaves open." />
        <CkNum n="04" title="Read the code" body="Write one question about it, and answer it." />
      </div>
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <CkNum n="05" title="Run the checks yourself" body="Compare your output with the output the agent pasted." />
        <CkNum n="06" title="Record what you checked" body="Note the assumptions, a check and what to change in the card." />
        <CkNum n="07" title="Explain and modify" body="Do both yourself first, then ask the agent for feedback." />
      </div>
    }
    takeaway="In two studies, people who learned with unrestricted AI help did worse without it afterwards, and safeguards or staying engaged helped (Bastani et al. 2025; Shen and Tamkin 2026). Steps 4 and 7 keep you engaged."
  />
);

const W5_SpecPage: Page = () => (
  <ConceptPage
    {...W5_S5}
    eyebrow="One pass · step 2"
    title="Complete the card's two decisions."
    sub="Each decision gets a value and a reason. The card also names the inputs, the output and the tests."
    split={1040}
    gap={60}
    left={
      <CkCodeBlock
        w={1040}
        lang="text"
        title="the card, completed"
        size={21}
        hl={[5, 6, 7, 8, 9, 10]}
        code={`
Write agent_sensitivity(probs, onehot) in sensitivity.py.
It returns 6 floats, the sensitivity of each class, in
class order. probs: 120 x 6 tensor of softmax scores;
onehot: 120 x 6 tensor of one-hot labels.
Use ConfusionMatrixMetric(metric_name="sensitivity",
  reduction="mean_batch") because it counts TP and FN
  over all cases for each class, one value per class.
Give it y_pred = AsDiscrete(argmax=True, to_onehot=6)
  of each probs vector, because it counts a true
  positive only where the prediction is exactly 1.
Run pytest -v test_sens.py and paste the output as
printed; there are 2 tests. Do not edit the tests.
List the assumptions you made that this card does
not state.
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkNum n="01" title="The reduction" body="mean_batch counts over all cases, so each class gets one value." />
        <CkNum n="02" title="What the metric receives" body="One-hot decisions. A true positive needs a prediction of exactly 1." />
        <CkNum n="03" title="Evidence and assumptions" body="The test output as printed, and every assumption the card leaves open." />
      </div>
    }
  />
);

const W5_AgentCheckPage: Page = () => (
  <ConceptPage
    {...W5_S5}
    eyebrow="One pass · steps 3 to 5"
    title="Read the assumptions, then run the checks yourself."
    sub="A constructed example reply. Its comment says channel 0 is background. Here channel 0 is AbdomenCT."
    split={940}
    gap={60}
    left={
      <CkCodeBlock
        w={940}
        title="agent reply (constructed example)"
        size={21}
        hl={[1, 2, 8]}
        code={`
# Assumptions: probs are softmax outputs; channel 0
# is the background, so I left it out of the score.
from monai.metrics import ConfusionMatrixMetric
from monai.transforms import AsDiscrete

def agent_sensitivity(probs, onehot):
    post_pred = AsDiscrete(argmax=True, to_onehot=6)
    metric = ConfusionMatrixMetric(metric_name="sensitivity",
        include_background=False, reduction="mean_batch")
    metric(y_pred=[post_pred(p) for p in probs], y=onehot)
    return metric.aggregate()[0].tolist()
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <CkTerminal
          w={680}
          title="the output the agent pasted (constructed)"
          size={21}
          cmd="pytest -v test_sens.py"
          output={['test_sens.py::test_hand_count PASSED', '1 passed in 0.41s']}
        />
        <CkTerminal
          w={680}
          title="your own run, MONAI 1.6.1 (shortened)"
          size={21}
          cmd="pytest -v test_sens.py"
          output={['> test_sens.py::test_six_values FAILED', '> test_sens.py::test_hand_count FAILED', 'E       assert 5 == 6', '2 failed in 3.66s']}
        />
      </div>
    }
  />
);

const W5_DisclosePage: Page = () => (
  <ConceptPage
    {...W5_S5}
    eyebrow="One pass · steps 6 and 7"
    title="Record what you checked, next to the code."
    sub="In step 7 you explain and modify the code yourself, then ask the agent for feedback."
    takeaway="You write the checks and the card's decisions, and the agent can write the code. Nothing is done until your own run passes and you can explain the result."
  >
    <CkCard kicker="Example record" tone="tint" pad={30}>
      <div style={{ marginTop: 6 }}>
        <KV kw={330} mono={false} k="the agent's assumption" v="Channel 0 is background. Here it is AbdomenCT, a real class." />
        <KV kw={330} mono={false} k="your question" v={<>What does <Code>include_background=False</Code> drop? Class 0, so 5 values come back.</>} />
        <KV kw={330} mono={false} k="the checks" v="Your run had 2 tests and both failed. The agent's output showed 1 passing." />
        <KV kw={330} mono={false} k="change to the card" v="Make include_background a decision, with its reason." />
      </div>
    </CkCard>
  </ConceptPage>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Directing an agent
  W5_Divider5: `This section walks through one way to direct a coding agent on a MONAI task. You write the checks and fill in the card's decisions. The agent writes code from the card. Then you run the checks and the audit yourself. About 12 minutes.`,
  // Workflow
  W5_WorkflowPage: `Here is the workflow in seven steps. You write the checks first and fill in each decision on the card with a value and a reason. Then you paste the card, and the agent lists the assumptions it made. You read the code and write one question about it. You run the checks yourself, compare your output with the output the agent pasted, and record what you checked. Last, you explain the code and change it yourself before you ask the agent for feedback.

Two studies on learning with AI explain steps 4 and 7. Bastani and colleagues, in PNAS in 2025, found that high school students who practised maths with a standard GPT-4 chat interface did worse on an exam without it than students who never had access, while students given a version with tutoring safeguards did about as well as those who never had access. Shen and Tamkin, in 2026, found that developers who learned a new library with AI help understood it less well afterwards, in concepts, code reading and debugging, and that those who stayed engaged, for example by asking for explanations, kept more of what they learned. Reading the code, then explaining and changing it yourself, keeps you engaged.`,
  // Step 2: complete the card
  W5_SpecPage: `Next you complete the card. It names the function, its inputs and its output, and it has two decisions, each with a reason. The mean_batch reduction counts over all cases for each class, so you get one value per class. The metric receives one-hot decisions from AsDiscrete with argmax, because it counts a true positive only where the prediction is exactly 1. The card ends by asking for the test output as printed, says there are two tests, and asks for the assumptions the card leaves open.`,
  // Steps 3 to 5
  W5_AgentCheckPage: `This reply is a constructed example. The code runs and looks reasonable, and its comment lists an assumption the agent made on its own, that channel 0 is background, which is common in segmentation code. Ask what channel 0 is here. It is AbdomenCT, a real class, so leaving it out drops a class and shifts the rest.

The output the agent pasted shows one test passing, and the card said there are two. Your own run of the same file has two tests, and both fail, because the function returns five values, one for each class except AbdomenCT. The agent's output was a claim, and your run is the result.

The output the agent pasted is constructed too. The run below it is real. It is the reply's code and the two tests from step 1, run with MONAI 1.6.1 on 120 seeded random scores. With include_background set to True, both tests pass.`,
  // Steps 6 and 7
  W5_DisclosePage: `Record what you checked, next to the code. The example record holds the assumption the agent made, the question you asked about the code and its answer, whether your own run matched the agent's output, and what you would change in the card. Here the change is to make include_background a decision on the card, with its reason. Then explain the code and change it yourself before you ask the agent for feedback.

The work is done when your own run passes and you can explain the result.`,
};
// </notes>
