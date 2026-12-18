/**
 * Module specs-for-agents: Specifications as agent briefs
 *
 * Copied from the MONAI Core course, week 10 section 2 (pages 16-23, selected), commit 9083afd by tools/import_course.py. Week names carry the `W10_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W10_stats from '@assets/course/w10/stats.json';

const W10_S2 = sectionChrome(W10_LESSON.week, 2, W10_SECTIONS[1]);

const W10_auditFrom = (prefix: string) =>
  Object.entries(W10_stats.audits as Record<string, string[]>).find(([title]) => title.startsWith(prefix))?.[1] ?? [];

const W10_Divider2: Page = () => (
  <SectionDividerPage
    week={W10_LESSON.week}
    n={2}
    total={W10_SECTIONS.length}
    title={W10_SECTIONS[1]}
    sub="A spec lists each decision and the check that will prove it."
    items={['Seven sections', 'Checks first', 'Decisions', 'One grid', 'Agent brief']}
  />
);

W10_Divider2.transition = bloom;

const W10_SpecHeadings: Page = () => (
  <ConceptPage {...W10_S2} eyebrow="SPEC.md" title="A specification has seven sections." sub="Write it before the training code. The git history shows the order.">
    <DataTable
      columns={['Heading', 'What it says']}
      widths={['1.1fr', '3.6fr']}
      size={25}
      rows={[
        ['Problem', 'the task, the classes, what the result is for and not for'],
        ['Data and split', 'the cases, the split unit and method, how you protect the test set'],
        ['Outputs', 'file format, grid, dtype and label values of each output file'],
        ['Method', 'preprocessing, network, loss, patches, training, and why you start here'],
        ['Compute budget', 'the hardware, the memory limit, the time you can spend'],
        ['Metrics', 'metrics with units, the surface-distance (NSD) tolerance, empty classes'],
        ['Checks', 'for every claim above, the check that tests it'],
      ]}
    />
  </ConceptPage>
);

const W10_ChecksFirst: Page = () => (
  <ConceptPage {...W10_S2} eyebrow="Checks first" title="Every claim in the spec names its check." sub="Write the checks before the code they test.">
    <DataTable
      columns={['Claim', 'Check', 'From']}
      widths={['1.8fr', '2.6fr', '1.5fr']}
      mono={[2]}
      size={23}
      rows={[
        ['every case is usable', 'channels, RAS, same grid, label values', 'check_case'],
        ['no leakage', 'no case, no identical image, in two splits', 'no_patient_overlap'],
        ['labels stay labels', 'label values, nearest-neighbour resampling', 'resampling_suits'],
        ['one grid for image and label', 'same_grid on every case after prep', 'same_grid'],
        ['the pipeline is wired', 'loss at initialization, overfit two patches', 'loss_at_init'],
        ['distances are in mm', 'a known-geometry test', 'evaluation'],
        ['outputs are usable', "each mask on its scan's grid, as integers", 'verifier'],
      ]}
    />
  </ConceptPage>
);

const W10_Decisions: Page = () => (
  <ConceptPage {...W10_S2} eyebrow="Decisions you must justify" title="Justify each choice with evidence.">
    <DataTable
      columns={['Decision', 'Options', 'Evidence to give']}
      widths={['1.3fr', '2.2fr', '2.3fr']}
      size={24}
      rows={[
        ['target spacing', 'median; keep the slice spacing; isotropic', 'resampled shapes, memory'],
        ['channels', 'T2 and ADC; T2 only', 'a measured comparison'],
        ['ADC intensity', 'z-score per case; a fixed range', 'comparable across cases or not'],
        ['patch and batch', 'what fits the memory budget', 'measured peak memory'],
        ['network and loss', 'UNet, SegResNet; Dice plus cross-entropy', 'sanity checks, validation Dice'],
        ['split', 'train/val/test; cross-validation', 'the cases each choice leaves'],
        ['post-processing', 'none; largest component per class', 'the metric change it causes'],
      ]}
    />
  </ConceptPage>
);

const W10_OneGrid: Page = () => (
  <ConceptPage
    {...W10_S2}
    eyebrow="One grid for image and label"
    title="Resample the image, then match the label to it."
    sub="prostate_37, an MR case in MSD Task05, has a grid tilted by 3.4 degrees. Its two headers differ by about 5e-7."
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
      <CkCodeBlock
        w={820}
        lang="py"
        title="each key on its own grid"
        size={22}
        code={`
Spacingd(["image", "label"],
         pixdim=(0.625, 0.625, 3.6),
         mode=("bilinear", "nearest"))
`}
      />
      <CkCodeBlock
        w={820}
        lang="py"
        title="the label follows the image"
        size={22}
        code={`
Spacingd("image", pixdim=(0.625, 0.625, 3.6),
         mode="bilinear")
ResampleToMatchd("label", key_dst="image",
                 mode="nearest")
`}
      />
    </div>
    <CkCodeBlock
      w={1680}
      lang="text"
      title="check output on prostate_37 (course reference run)"
      size={21}
      code={[...W10_auditFrom('prostate_37, Spacingd on both keys'), ...W10_auditFrom('prostate_37, Spacingd on the image')]
        .filter((line) => !line.includes('checks passed'))
        .map((line) => line.replace(/^Audit: /, ''))
        .join('\n')}
    />
  </ConceptPage>
);

const W10_AgentBrief: Page = () => (
  <ConceptPage
    {...W10_S2}
    eyebrow="The spec as an agent's brief"
    title="Give the agent your spec, then run your checks."
    split={900}
    gap={70}
    left={
      <div>
        <div style={{ fontSize: 26, color: C.muted, marginBottom: 20 }}>Mistakes to check for on prostate MRI (Task05)</div>
        <Bullets
          size={27}
          gap={14}
          items={[
            'one normalization for T2 and ADC',
            'one interpolation mode for image and label',
            'Spacingd on both keys of a tilted scan',
            <>HD95 without <Code>spacing=</Code> on 3 to 4 mm slices</>,
            'masks on the resampled grid, or as float32',
            'empty classes dropped instead of counted',
          ]}
        />
      </div>
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <CkCard kicker="Give it" title="SPEC.md and an AGENTS.md" body="AGENTS.md holds the rules for every task, such as nearest-neighbour labels, one grid, an explicit orientation, the split unit and seeds." accent={C.blue} />
        <CkCard kicker="Then write" title="A prompt card from the spec" body="One line per decision in SPEC.md, with its reason and the evidence to print." accent={C.teal} />
      </div>
    }
    takeaway="A specification lists your decisions and the evidence each one needs. Write the checks before the code."
    takeawayAt="bottom"
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Writing the specification
  W10_Divider2: `This section is about the specification you give an agent: what it contains, the checks that come first, the decisions you must justify, and how it becomes the agent's brief. About 11 minutes.`,
  // Seven headings
  W10_SpecHeadings: `SPEC.md has seven sections. The first is the problem and the last is the checks, and each claim in the first six should have a check in the last one. Commit it before the training code, so the history shows that the decisions came first. NSD, the normalised surface Dice, is a boundary metric with a tolerance in millimetres, so the spec has to state that tolerance.`,
  // Checks first
  W10_ChecksFirst: `This table pairs each kind of claim with the check that proves it and where the check comes from. Most are audit helpers from the MONAI Core course. The point is to name them before anyone writes code, you or the agent. One grid for image and label gets its own page later in this section. The known-geometry test for distances belongs to the evaluation.`,
  // Decisions
  W10_Decisions: `These are the decisions a reviewer will ask about. Give evidence for each one. Resampled shapes support the spacing, a measured memory peak supports the patch size, and sanity checks support the network and loss. Keep post-processing only if you measured what it changes. If the spec leaves a decision open, the agent makes it for you.`,
  // One grid for image and label
  W10_OneGrid: `Spacingd on both keys computes each key's new grid from that key's own header. prostate_37, one of the Task05 cases, has a grid tilted by 3.4 degrees, and its image and label headers differ by about five parts in ten million. That is enough to put the two new grids 0.6 millimetres apart, so the same-grid check fails. Resample the image, then put the label on the image's grid with ResampleToMatchd and nearest-neighbour interpolation. Now the two share one grid. The output comes from the MONAI Core course's reference run, which runs this check on every case. Only prostate_37 fails it, so checking a few cases would miss it. This is the kind of decision a spec should state.`,
  // The spec as an agent's brief
  W10_AgentBrief: `When you direct an agent on a project like this, give it the specification and an AGENTS.md with the rules for every task. Then write the prompt card from the spec, one decision per line with its reason and the evidence to print.

The list on the left is the MONAI Core course's list of mistakes to expect from an agent on this prostate dataset, and each one has a check that catches it. HD95 is the 95th percentile Hausdorff distance, which is HausdorffDistanceMetric with percentile set to 95. Without the spacing argument it is measured in voxels, which understates distances across slices 3 to 4 millimetres apart.

The agent can write the code. Your checks decide whether you keep it.`,
};
// </notes>
