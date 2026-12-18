/**
 * Module review-ai-code: Reviewing MONAI code an agent wrote
 *
 * Written for the library. Coding agents write more and more of the code; the person who signs a model off still
 * has to understand it. The nine checks follow the medical imaging invariants in the MONAI Agent Kit draft.
 */

/** A silent failure: what the code did, what you see, and why it matters. */
const SilentCase = ({ did, see, why, d }: { did: string; see: string; why: string; d: number }) => (
  <A k="rise" d={d}>
    <div style={{ height: 330, boxSizing: 'border-box', padding: '26px 28px', borderRadius: 16, background: C.white, border: `1.5px solid ${C.rule}`, borderTop: `6px solid ${C.coral}` }}>
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.muted, lineHeight: 1.35 }}>{did}</div>
      <div style={{ marginTop: 14, fontSize: 32, fontWeight: 700, lineHeight: 1.25, color: C.ink }}>{see}</div>
      <div style={{ marginTop: 12, fontSize: 26, lineHeight: 1.45, color: C.muted }}>{why}</div>
    </div>
  </A>
);

/** One of the nine checks. */
const CheckCard = ({ title, children, d }: { title: string; children: ReactNode; d: number }) => (
  <A k="pop" d={d} dur={450}>
    <div style={{ height: 196, boxSizing: 'border-box', padding: '20px 24px', borderRadius: 14, background: C.white, border: `1.5px solid ${C.rule}` }}>
      <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.25, color: C.ink }}>{title}</div>
      <div style={{ marginTop: 8, fontSize: 24, lineHeight: 1.4, color: C.muted }}>{children}</div>
    </div>
  </A>
);

const RevCode = ({ children }: { children: ReactNode }) => <code style={{ fontFamily: MONO, fontSize: '0.9em', color: C.tealText }}>{children}</code>;

const ReviewWhy: Page = () => (
  <Frame chapter="Reviewing AI-written code">
    <Header eyebrow="AI-written code" title="Agents write code, but a person signs it off." sub="In medical imaging the worst bugs raise no error. The code runs and the loss goes down, but the result is wrong." />
    <Box x={120} y={330} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40 }}>
      <SilentCase d={100} did="Resampled the labels with bilinear interpolation" see="Label values like 0.4 and 1.7" why="Rounding them back hides the error, but boundaries and volumes stay wrong." />
      <SilentCase d={200} did="Split 2D slices of one patient across train and test" see="The same patient in train and test" why="Scores look excellent and don't hold up on new patients." />
      <SilentCase d={300} did="Skipped the training preprocessing at inference" see="Predictions on the wrong grid" why="Masks come out shifted or flipped against the original scan." />
    </Box>
    <Box x={120} y={712} w={1680}>
      <A k="fade" d={500}>
        <div style={{ padding: '26px 34px', borderRadius: 16, background: C.navy, color: C.white, fontSize: 30, lineHeight: 1.45 }}>
          If you sign off a model in a regulated setting, you need to explain what each step does, <span style={{ color: C.teal, fontWeight: 700 }}>whoever typed it.</span>
        </div>
      </A>
    </Box>
  </Frame>
);

const ReviewChecks: Page = () => (
  <Frame chapter="Reviewing AI-written code">
    <Header eyebrow="What to check" title="Nine checks for any MONAI pipeline." sub="Each one catches a failure that doesn't raise an error." />
    <Box x={120} y={296} w={1680} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22 }}>
      <CheckCard d={80} title="Labels stay integers">Resample label keys with <RevCode>mode="nearest"</RevCode>. Values stay integers from the expected set.</CheckCard>
      <CheckCard d={130} title="Keep the geometry">Keep <RevCode>MetaTensor</RevCode>s and their affine. Read spacing from the affine. The array shape doesn't carry it.</CheckCard>
      <CheckCard d={180} title="One grid for image and label">Image and label share shape and affine. Use <RevCode>ResampleToMatchd</RevCode> when headers differ.</CheckCard>
      <CheckCard d={230} title="Explicit orientation">Reorient to a known orientation, usually RAS. Never flip an array without its affine.</CheckCard>
      <CheckCard d={280} title="Intensity by modality">Clip CT to a window, then scale. MR has no unit, so normalise per image.</CheckCard>
      <CheckCard d={330} title="Split by patient">Keep each patient in one split. Fit statistics and thresholds on training data only.</CheckCard>
      <CheckCard d={380} title="Losses match labels">Integer labels with softmax need <RevCode>to_onehot_y</RevCode>. Set <RevCode>include_background</RevCode> on purpose.</CheckCard>
      <CheckCard d={430} title="Inference matches training">Reuse the fixed preprocessing. Match the window to the trained model. Invert before saving.</CheckCard>
      <CheckCard d={480} title="Seed randomness">Call <RevCode>set_determinism</RevCode> when results must be reproducible.</CheckCard>
    </Box>
  </Frame>
);

const ReviewAsk: Page = () => (
  <Frame chapter="Reviewing AI-written code">
    <Header eyebrow="Working with an agent" title="Ask the agent for evidence." sub="Have the agent print what you would check by hand, then read it yourself." />
    <Box x={120} y={320} w={900}>
      <A k="left" d={100}>
        <CodeBlock
          w={900}
          size={22}
          lang="sh"
          title="prompt"
          code={`
Build the preprocessing for spleen CT segmentation
with MONAI dictionary transforms.

Before you call it done, print for one training case:
- image and label shape, spacing, orientation and affine,
  before and after the transforms
- the unique values in the label
- which case IDs are in train, validation and test
- the transforms you will use at inference
`}
        />
      </A>
    </Box>
    <Box x={1100} y={330} w={700} style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
      <A k="right" d={250}><Num n="01" title="Same shape and affine" body="Image and label line up after resampling." /></A>
      <A k="right" d={330}><Num n="02" title="Label values are 0 and 1" body="No fractions from interpolation." /></A>
      <A k="right" d={410}><Num n="03" title="No case in two splits" body="Compare the IDs in each split. Use patient IDs when the data has them." /></A>
      <A k="right" d={490}><Num n="04" title="Inference matches training" body="The fixed transforms, without augmentation, inverted before saving." /></A>
    </Box>
  </Frame>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Agents write the code
  ReviewWhy: `Coding agents write more and more MONAI code, and they're good at it. But in medical imaging the dangerous bugs don't crash. The code runs, the loss goes down, and the result is still wrong.

Here are three examples. Labels resampled with bilinear interpolation get values like 0.4, and rounding them back hides the damage. A split by slice puts the same patient in training and test, so the scores look far better than they are. And inference without the training preprocessing puts predictions on the wrong grid.

In a regulated setting, the person who signs off the model has to be able to explain each step, whoever typed it.`,
  // Nine checks
  ReviewChecks: `These nine checks catch the common silent failures. They're also good rules to give a coding agent before it writes medical imaging code.

Resample labels with nearest-neighbour interpolation. Keep the affine with the data. Put image and label on one grid. Make the orientation explicit. Handle intensity according to the modality. Split the data by patient. Match losses and metrics to the label format. At inference, repeat the fixed training preprocessing without the random augmentation, and check the sliding window against what the model was trained on. And seed randomness when results must be reproducible.

You don't need to remember the API names. You need to know what to ask for.`,
  // Ask for evidence
  ReviewAsk: `Here's what that looks like in practice. Instead of asking an agent whether the pipeline is correct, ask it to print the evidence: shapes, spacing, orientation and the affine before and after the transforms, the label values, which cases are in each split, and the inference transforms.

Then read the output yourself. Image and label should have the same shape and affine. The label should hold only its expected values. No case should appear in two splits. MSD Task09 has no patient IDs, so this split is by case; with your own data, check patient IDs. And inference should use the same fixed transforms as training, without the augmentation.`,
};
// </notes>
