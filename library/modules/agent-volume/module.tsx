/**
 * Module agent-volume: section dividers and the pages written for "401 · Volume F: Working with coding agents".
 *
 * Hand-written for the library. Dividers use the course layer's SectionDividerPage, which numbers them by their
 * position in the deck. The prompt-card pages use one task (spleen CT preprocessing, values from the MONAI spleen
 * tutorial and the spleen_ct_segmentation bundle). PromptStages and AgentDivInstructions are kept for other decks.
 */

/** One stage of handing a prompt over: what the card holds, and what the person directing the agent does. */
const StageCard = ({ stage, holds, you, d }: { stage: string; holds: string; you: string; d: number }) => (
  <A k="rise" d={d}>
    <div style={{ height: 470, boxSizing: 'border-box', padding: '26px 26px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}`, borderTop: `6px solid ${C.teal}` }}>
      <div style={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, color: C.tealText }}>{stage}</div>
      <div style={{ marginTop: 22, fontSize: 20, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.muted }}>The card</div>
      <div style={{ marginTop: 6, fontSize: 27, lineHeight: 1.4, color: C.ink }}>{holds}</div>
      <div style={{ marginTop: 22, fontSize: 20, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.muted }}>You</div>
      <div style={{ marginTop: 6, fontSize: 27, lineHeight: 1.4, color: C.ink }}>{you}</div>
    </div>
  </A>
);

/** A two-column concept page (the course layer's ConceptPage layout) with a one-line source credit. */
const VolF_SourcedPage = ({
  chapter,
  eyebrow,
  title,
  sub,
  left,
  right,
  split,
  gap = 60,
  source,
}: {
  chapter: string;
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  left: ReactNode;
  right: ReactNode;
  split: number;
  gap?: number;
  source: ReactNode;
}) => {
  const y = sub ? 318 : 262;
  return (
    <CkFrame week={9} chapter={chapter}>
      <CkHeader eyebrow={eyebrow} title={title} sub={sub} />
      <CkBox x={120} y={y} w={1680} style={{ display: 'flex', gap, alignItems: 'flex-start' }}>
        <CkA k="left" d={120} style={{ width: split, flex: 'none' }}>
          {left}
        </CkA>
        <CkA k="right" d={240} style={{ flex: 1, minWidth: 0 }}>
          {right}
        </CkA>
      </CkBox>
      <CkSource>{source}</CkSource>
    </CkFrame>
  );
};

const VolF_SPLEEN_SOURCE = 'Values: MONAI tutorial 3d_segmentation/spleen_segmentation_3d · huggingface.co/MONAI/spleen_ct_segmentation, configs/train.json';

// ── 01 Why AI-written code needs review ─────────────────────────────────────

const AgentDivReview: Page = () => (
  <SectionDividerPage
    week={9}
    n={1}
    title="Why AI-written code needs review"
    sub="In medical imaging the bugs that matter run without an error, so a person has to check the result."
    items={['Silent failures', 'Nine checks', 'Ask for evidence']}
  />
);

AgentDivReview.transition = bloom;

// ── 02 Prompt cards and instruction files ───────────────────────────────────

const AgentDivPrompts: Page = () => (
  <SectionDividerPage
    week={5}
    n={2}
    title="Prompt cards and instruction files"
    sub="A prompt card states every setting and the evidence to print. AGENTS.md holds the rules for every task."
    items={['A complete card', 'Decisions you make', 'AGENTS.md']}
  />
);

AgentDivPrompts.transition = bloom;

const VolF_PromptCard: Page = () => (
  <VolF_SourcedPage
    chapter="Prompt cards and instruction files"
    eyebrow="Prompt card"
    title="A prompt card states every setting and the evidence."
    sub="The spleen CT preprocessing task, with every setting written down."
    split={1040}
    left={
      <CkCodeBlock
        w={1040}
        lang="text"
        title="prompt card: spleen CT preprocessing (example)"
        size={21}
        hl={[6, 7, 8, 9, 11]}
        code={`
Build the training preprocessing for MSD Task09 Spleen
(CT; label 0 background, 1 spleen): one MONAI Compose of
dictionary transforms on the keys "image" and "label".
1. LoadImaged, EnsureChannelFirstd. Keep the MetaTensors.
2. Orientationd(axcodes="RAS").
3. Spacingd(pixdim=(1.5, 1.5, 2.0),
   mode=("bilinear", "nearest")).
4. ScaleIntensityRanged on "image": a_min=-57, a_max=164,
   b_min=0.0, b_max=1.0, clip=True.
5. CropForegroundd(source_key="image").
Split by case (MSD has no patient IDs). set_determinism(seed=0).
For one training case, print before and after: shape,
spacing, orientation, affine, image min and max, and the
label's unique values. Print the case IDs in each split.
List the assumptions you made. Show the real output.
`}
      />
    }
    right={
      <Bullets
        size={26}
        gap={24}
        items={[
          'It writes down each setting an agent would otherwise pick, such as the grid, the mode for each key, the window and the split.',
          'The last lines ask for evidence you can read without rerunning the code.',
          'Before you paste it, write down what you expect, such as the label values after resampling.',
        ]}
      />
    }
    source={VolF_SPLEEN_SOURCE}
  />
);

const VolF_PromptBlanks: Page = () => (
  <VolF_SourcedPage
    chapter="Prompt cards and instruction files"
    eyebrow="Prompt card with blanks"
    title="Leave the key decisions blank, then fill them in."
    sub="The same card. Each blank is a decision someone has to make and explain."
    split={1040}
    left={
      <CkCodeBlock
        w={1040}
        lang="text"
        title="prompt card: spleen CT, decisions left blank"
        size={21}
        hl={[7, 8, 9, 11]}
        code={`
Build the training preprocessing for MSD Task09 Spleen
(CT; label 0 background, 1 spleen): one MONAI Compose of
dictionary transforms on the keys "image" and "label".
1. LoadImaged, EnsureChannelFirstd. Keep the MetaTensors.
2. Orientationd(axcodes="RAS").
3. Spacingd(pixdim=(1.5, 1.5, 2.0),
   mode=(____, ____)) because ____.
4. ScaleIntensityRanged on "image": a_min=____, a_max=____,
   b_min=0.0, b_max=1.0, clip=____ because ____.
5. CropForegroundd(source_key="image").
Split by ____ because ____. set_determinism(seed=0).
For one training case, print before and after: shape,
spacing, orientation, affine, image min and max, and the
label's unique values. Print the case IDs in each split.
List the assumptions you made. Show the real output.
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <Bullets
          size={26}
          gap={18}
          items={[
            'Write a value and a reason in each blank before you paste the card.',
            'Bilinear on the label and clip=False show in the evidence. A wrong window does not.',
            'The agent can explain a trade-off, and you choose.',
          ]}
        />
        <Callout kicker="As people gain experience">They write the whole card themselves, then work without a template and keep a log of their prompts.</Callout>
      </div>
    }
    source={VolF_SPLEEN_SOURCE}
  />
);

const VolF_AgentsMd: Page = () => (
  <VolF_SourcedPage
    chapter="Prompt cards and instruction files"
    eyebrow="AGENTS.md"
    title="An AGENTS.md gives every task the same rules."
    sub="Put the rules your reviews repeat, and the evidence you want, in one file at the repository root."
    split={940}
    left={
      <CkCodeBlock
        w={940}
        lang="md"
        title="AGENTS.md (example excerpt)"
        size={21}
        code={`
## Medical imaging rules
- Resample labels with \`mode="nearest"\`. Values stay in
  the label set the dataset lists.
- Keep MetaTensors and the affine. Reorient with Orientationd.
  Image and label share one grid (ResampleToMatchd).
- CT: clip to the stated window, then scale to [0, 1].
- Split by patient, or by case if there are no patient IDs.
- At inference, reuse the fixed preprocessing, no augmentation.
- Seed with \`monai.utils.set_determinism\`.

## Done means
- Never edit, weaken or skip a test. Paste output as printed.
- For one case, print shape, spacing, orientation, affine
  and label values, before and after the transforms.
- Print how many IDs appear in more than one split.
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <CkNum n="01" title="Many coding agents read it" body="Codex, OpenCode and GitHub Copilot among them. The agents.md site lists more." />
        <CkNum n="02" title="Some prefer their own file" body="Claude Code reads CLAUDE.md and Gemini CLI reads GEMINI.md. Point them at AGENTS.md so one file holds the rules." />
        <CkNum n="03" title="Nothing enforces it" body="An agent can skip a rule, so your own run of the checks decides." />
      </div>
    }
    source="agents.md and the docs for each agent named, read 2026-12-11. Links on the Sources page."
  />
);

// ── 03 Directing an agent ───────────────────────────────────────────────────

const VolF_DivDirect: Page = () => (
  <SectionDividerPage
    week={5}
    n={3}
    title="Directing an agent"
    sub="One pass on a small MedNIST task. You write the checks and the decisions, and you run the checks yourself."
    items={['Seven steps', 'Checks first', 'Complete the card', 'Your own run', 'Record what you checked']}
  />
);

VolF_DivDirect.transition = bloom;

const VolF_OnePassTask: Page = () => (
  <ConceptPage
    week={5}
    chapter="Directing an agent"
    eyebrow="One pass · step 1"
    title="Write the checks before any code."
    sub="The task is the sensitivity of each of the six MedNIST classes, from fixed synthetic scores."
    split={600}
    gap={60}
    left={
      <CkCard kicker="The task" pad={30}>
        <div style={{ marginTop: 6 }}>
          <KV kw={130} mono={false} k="input" v="probs, a 120 x 6 torch tensor of softmax scores" />
          <KV kw={130} mono={false} k="labels" v="onehot, a 120 x 6 one-hot tensor, 20 per class" />
          <KV kw={130} mono={false} k="classes" v="0 AbdomenCT, 1 BreastMRI, 2 CXR, 3 ChestCT, 4 Hand, 5 HeadCT" />
          <KV kw={130} mono={false} k="output" v="6 sensitivities, TP / (TP + FN), in class order" />
        </div>
      </CkCard>
    }
    right={
      <CkCodeBlock
        w={1020}
        title="test_sens.py, written before any code"
        size={21}
        code={`
from pytest import approx
from task import probs, onehot  # the fixed synthetic data
from sensitivity import agent_sensitivity

def hand_count(c):  # TP / (TP + FN) from class numbers
    pred = [int(p.argmax()) for p in probs]
    true = [int(t.argmax()) for t in onehot]
    tp = sum(p == c and t == c for p, t in zip(pred, true))
    return tp / true.count(c)

def test_six_values():
    assert len(agent_sensitivity(probs, onehot)) == 6

def test_hand_count():
    want = [hand_count(c) for c in range(6)]
    assert agent_sensitivity(probs, onehot) == approx(want)
`}
      />
    }
  />
);

// ── 04 Writing the specification ────────────────────────────────────────────

const VolF_DivSpec: Page = () => (
  <SectionDividerPage
    week={10}
    n={4}
    title="Writing the specification"
    sub="For a larger task, write each decision and its check in SPEC.md first, then write prompt cards from it."
    items={['Seven sections', 'One grid', "The agent's brief"]}
  />
);

VolF_DivSpec.transition = bloom;

// ── 05 A systematic audit ───────────────────────────────────────────────────

const VolF_DivAudit: Page = () => (
  <SectionDividerPage
    week={9}
    n={5}
    title="A systematic audit"
    sub="Work down from what a project claims to the files it writes, and count a bug as found when a check fails on it."
    items={['The audit ladder', 'Evidence', 'A worked finding', 'Calibration']}
  />
);

VolF_DivAudit.transition = bloom;

// ── 06 Verifiers and agent skills ───────────────────────────────────────────

const AgentDivVerifiers: Page = () => (
  <SectionDividerPage
    week={9}
    n={6}
    title="Verifiers and agent skills"
    sub="Verifiers check an agent's output and return evidence. Read their code, and test them on known files."
    items={['Medical AI Skills', 'Anatomy of a verifier', 'Verifiers are specifications too', 'Test it on known files']}
  />
);

AgentDivVerifiers.transition = bloom;

// ── 07 Evidence a reviewer can check ────────────────────────────────────────

const VolF_DivEvidence: Page = () => (
  <SectionDividerPage
    week={10}
    n={7}
    title="Evidence a reviewer can check"
    sub="Records that let someone sign off a result without redoing the work."
    items={['AI-use trailers', 'What to hand over']}
  />
);

VolF_DivEvidence.transition = bloom;

const VolF_Handover: Page = () => (
  <ConceptPage
    week={10}
    chapter="Evidence a reviewer can check"
    eyebrow="What to hand over"
    title="Give the reviewer records they can check."
    sub="One record from each part of the work, and where to keep it."
    takeaway="The agent can write the code. These records let someone sign off the work without redoing it."
  >
    <DataTable
      columns={['Record', 'What it shows', 'Where it lives']}
      widths={['1.35fr', '2.3fr', '1.55fr']}
      size={25}
      rows={[
        ['SPEC.md', 'the decisions, written before the code', 'committed before the training code'],
        ['AGENTS.md and the prompt card', 'the rules and settings the agent was given', 'the repository and a prompt log'],
        ['your own run of the checks', 'the result, with the output as printed', 'the pull request'],
        ['findings', 'a check that fails on the bug and passes on the fix', 'the review, next to the code'],
        ['a tested verifier', 'it passes a known-good file and fails a known-bad one', 'the pull request, with its output on both files'],
        ['AI-use trailers', 'which commits an agent wrote', 'the git history'],
      ]}
    />
  </ConceptPage>
);

// ── Sources ─────────────────────────────────────────────────────────────────

const VolF_Sources: Page = () => (
  <SourcesPage
    week={10}
    sub="MONAI code checked against MONAI 1.6.1. Web pages read on the dates shown."
    groups={[
      {
        title: 'Prompt cards and AGENTS.md',
        items: [
          'MONAI tutorials: 3d_segmentation/spleen_segmentation_3d',
          'huggingface.co/MONAI/spleen_ct_segmentation, configs/train.json',
          'Instruction files, read 2026-12-11: agents.md · learn.chatgpt.com/docs/agent-configuration/agents-md (Codex) · opencode.ai/docs/rules · docs.github.com, Copilot repository instructions · code.claude.com/docs/en/memory · geminicli.com/docs/cli/gemini-md',
        ],
      },
      {
        title: 'Learning with AI',
        items: [
          'Bastani et al. Generative AI without guardrails can harm learning. PNAS 2025',
          'Shen and Tamkin. How AI impacts skill formation. arXiv:2601.20245 (2026)',
        ],
      },
      {
        title: 'MONAI 1.6.1 source',
        items: [
          'metrics/confusion_matrix.py, hausdorff_distance.py, surface_dice.py',
          'transforms: Spacingd, ResampleToMatchd, ScaleIntensityRanged, Invertd',
          'utils/misc.py (set_determinism)',
        ],
      },
      {
        title: 'Agent skills and verifiers',
        items: [
          'project-monai.github.io/skills (read 2026-12-10)',
          'github.com/NVIDIA-Medtech/medical-AI-skills @ b8538db (2026-10-06)',
          'validators/anatomy_bounds.json, ct_segmentation_quality_v1/SKILL.md',
        ],
      },
      {
        title: 'Data',
        items: [
          'Antonelli et al. The Medical Segmentation Decathlon. Nat Commun 2022 (Task04, Task05, Task09; CC BY-SA 4.0)',
          'MedNIST: B. J. Erickson, Mayo Clinic (CC BY-SA 4.0)',
        ],
      },
      {
        title: 'Worked examples and git',
        items: [
          'MONAI Core course (not yet published), commit 9083afd: reference runs with MONAI 1.6.1, October 2026',
          'git-scm.com/docs/git-commit (--trailer), git-scm.com/docs/git-log',
        ],
      },
    ]}
  />
);

// ── Kept for other decks (not in Volume F) ──────────────────────────────────

const PromptStages: Page = () => (
  <Frame chapter="Prompts that work as specifications">
    <Header eyebrow="Prompt stages" title="Hand over the prompt in stages." sub="Each stage leaves more of the decisions to the person directing the agent." />
    <Box x={120} y={318} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 28 }}>
      <StageCard d={100} stage="Prompt: given" holds="Every setting, ready to paste." you="Predict the result, then check it." />
      <StageCard d={200} stage="Prompt: complete it" holds="Two to four key decisions left blank, each with a because line." you="Make the decisions and say why." />
      <StageCard d={300} stage="Prompt: yours" holds="Nothing yet. You start from a library prompt." you="Write the card, then review the code." />
      <StageCard d={400} stage="Open" holds="Your own prompt, with no template." you="Log every prompt you use." />
    </Box>
  </Frame>
);

const AgentDivInstructions: Page = () => (
  <SectionDividerPage
    week={8}
    n={4}
    title="Instruction files"
    sub="An AGENTS.md file gives any agent the project's rules before it writes code."
    items={['AGENTS.md as a spec', 'Diff, then audit']}
  />
);

AgentDivInstructions.transition = bloom;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: why review
  AgentDivReview: `This section is about why AI-written code needs a person to check it. In medical imaging the failures that matter raise no error, so passing tests and a falling loss prove little. It takes about 5 minutes.`,
  // Divider: prompt cards and instruction files
  AgentDivPrompts: `This section is about what you give an agent before it writes code. A prompt card is a prompt that works as a specification. It states every setting, the decisions with their reasons, and the evidence the agent must print. Rules that hold for every task go in an instruction file, AGENTS.md. All three pages use one task, the spleen CT preprocessing from the evidence prompt in the first section. It takes about 7 minutes.`,
  // A complete prompt card
  VolF_PromptCard: `Here is the spleen CT preprocessing task, written as a prompt card. A prompt card is a prompt that works as a specification. It names the data and the label values, gives each transform with its settings, says how to split and seed, and ends with the evidence the agent must print.

The highlighted lines hold the decisions an agent would otherwise make on its own, which are the grid and the interpolation for each key, the intensity window and the split. The Decathlon spleen data has no patient IDs, so the card splits by case, and the agent should list that among its assumptions. The values come from the MONAI spleen tutorial and the spleen_ct_segmentation bundle.

Before you paste a card like this, write down what you expect to see, for example the label values after resampling, so you have something to compare with.`,
  // The card with decisions left blank
  VolF_PromptBlanks: `This is the same card with the important decisions left blank. Each blank needs a value and a reason, written before the card goes to the agent. A team lead can hand this version to someone new to agents, and anyone can use it on their own work as a list of what to decide.

Some wrong values show up in the evidence the card asks for. Bilinear on the label gives label values other than 0 and 1, and leaving clip off leaves CT air far below 0. A wrong window, such as minus 1000 to 1000 with clip on, still gives values from 0 to 1, so only the reason you wrote down catches it.

The agent can explain the trade-offs, and the person directing it chooses. With more experience, people write the whole card themselves, and later work without a template, keeping a log of the prompts they used.`,
  // AGENTS.md
  VolF_AgentsMd: `Rules that apply to every task belong in an instruction file at the root of the repository, usually called AGENTS.md. This excerpt turns most of the review checks into rules, forbids editing the tests, and ends with a Done means section that lists the evidence the agent must print before it says it is finished. It asks for a count of IDs found in two splits. Printing case IDs is fine for public data like the Decathlon. On clinical data, a count keeps patient identifiers out of the agent's context.

Use whichever agent you like. Many of them read AGENTS.md, including Codex, OpenCode and GitHub Copilot, and the agents.md site lists more. Some prefer their own file. Claude Code reads AGENTS.md only when the project has no CLAUDE.md, so if you keep both, add a line that says @AGENTS.md to CLAUDE.md, or change its Project instructions setting to read both. Gemini CLI reads GEMINI.md unless you add AGENTS.md to its context.fileName setting. GitHub Copilot also reads .github/copilot-instructions.md. Check your own tool's documentation, because this changes often.

Nothing enforces these rules. An agent can skip one, so your own run of the checks decides. Start small, with the rules your reviews keep repeating and the evidence you want every time.`,
  // Divider: directing an agent
  VolF_DivDirect: `This section walks through one pass with an agent on a small task, the sensitivity of each class of a six-class MedNIST classifier, computed from fixed synthetic scores. You write the checks and fill in the card's decisions, the agent writes code from the card, and you run the checks yourself. The agent's reply in this section is a constructed example, and the output of your own run of the tests is real. It takes about 9 minutes.`,
  // Step 1: the task and the checks
  VolF_OnePassTask: `The task is small on purpose. MedNIST has six classes of small medical images, and class 0 is AbdomenCT, a real class. The input is 120 fixed synthetic cases, 20 per class, as softmax scores and one-hot labels, both torch tensors of shape 120 by 6. The output is six sensitivities, one per class, in class order.

Before any code exists, you write the tests that define a right answer. There are two. The result must have six values, and each must equal a hand count of true positives over true positives plus false negatives, counted from the class numbers. These are plain pytest tests. Plain assert statements would do the same job.`,
  // Divider: writing the specification
  VolF_DivSpec: `For a larger task, write the decisions down first in a specification, a file called SPEC.md, then write prompt cards from it. The example here is prostate segmentation on MR from the Medical Segmentation Decathlon, Task05. Each case has two input channels, a T2-weighted image and an ADC map, the apparent diffusion coefficient, and the labels mark two zones of the prostate. You see what a spec contains, one geometry decision that is easy to get wrong, and how the spec becomes the agent's brief. It takes about 5 minutes.`,
  // Divider: a systematic audit
  VolF_DivAudit: `This section turns the checks into one audit method for code someone else wrote, a person or an agent. You start from what the project claims and work down to the files on disk, and you count a bug as found only when a check fails on it. The worked example is a hippocampus segmentation repository built on MR data from the Decathlon, Task04. It takes about 8 minutes.`,
  // Divider: verifiers
  AgentDivVerifiers: `Verifiers are tools that check an agent's output and return evidence. The Medical AI Skills catalog pairs most of its skills with one. This section shows how a verifier is built, a case where its code and its documentation disagree, and how to test a verifier on files with known answers. It takes about 6 minutes.`,
  // Divider: evidence a reviewer can check
  VolF_DivEvidence: `This short section is about the records that let someone else trust a result without redoing it. One is a log of which commits an agent wrote. The other is the set of records the earlier sections produce. It takes about 3 minutes.`,
  // What to hand over
  VolF_Handover: `Here is what a reviewer needs from agent-assisted work, one record from each part of it. The spec, committed before the code, shows that the decisions came first. AGENTS.md and the prompt card show what the agent was told. Your own run of the checks, with the output as printed, is the result. Each finding has a check that fails on the bug and passes on the fix. A verifier comes with its output on a known-good and a known-bad file. And the AI-use trailers show which commits an agent wrote.

With these records, someone can sign off the work without redoing it.`,
  // Sources
  VolF_Sources: `Every fact on these slides has a source here. The deck authors checked MONAI behaviour against the MONAI 1.6.1 source and read the web pages on the dates shown. The prostate and hippocampus examples and the trailer readback come from reference runs of the MONAI Core course with MONAI 1.6.1 in October 2026. That course is not yet published. In the MedNIST example, the agent's reply and the output it pasted are constructed, and your own run's output comes from running that code and the tests with MONAI 1.6.1. The Decathlon data and MedNIST are CC BY-SA 4.0.`,
  // Prompt stages
  PromptStages: `The MONAI Core course hands the prompt over in four stages, and the idea works for any team that's new to agents.

First the person gets the full card and predicts the result before running it. Then the card leaves two to four decisions blank, and each blank needs a reason. Then people write their own card, starting from a library prompt. Finally it's open, but every prompt gets logged.

The point is that the decisions move to the person gradually, and the checks stay with them throughout.`,
  // Divider: instruction files
  AgentDivInstructions: `An instruction file, usually AGENTS.md at the root of a repository, gives every agent the project's rules before it writes any code. Treat it as a specification, and check what it changes with an audit. Allow about 4 minutes.`,
};
// </notes>
