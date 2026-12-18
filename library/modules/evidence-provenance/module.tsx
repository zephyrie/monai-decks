/**
 * Module evidence-provenance: Evidence, data cards and provenance
 *
 * Copied from the MONAI Core course, week 10 section 3 (pages 24-29), commit 9083afd by tools/import_course.py. Week names carry the `W10_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W10_stats from '@assets/course/w10/stats.json';

const W10_S3 = sectionChrome(W10_LESSON.week, 3, W10_SECTIONS[2]);

const W10_audit = (title: string) => (W10_stats.audits as Record<string, string[]>)[title] ?? [];

const W10_Divider3: Page = () => (
  <SectionDividerPage
    week={W10_LESSON.week}
    n={3}
    total={W10_SECTIONS.length}
    title={W10_SECTIONS[2]}
    sub="Evidence a reviewer can check without redoing your work."
    items={['Findings', 'A verifier', 'The data card', 'AI-use trailers', 'Honest history']}
  />
);

W10_Divider3.transition = bloom;

const W10_Evidence: Page = () => (
  <ConceptPage {...W10_S3} eyebrow="Audit evidence" title="A finding has evidence, impact and a fix." sub="An example from the reference solution's own pipeline. Record one for every problem you find.">
    <DataTable
      columns={['Field', 'Example']}
      widths={['1.2fr', '4fr']}
      size={25}
      rows={[
        ['where', 'the first version of prep, with Spacingd on both keys'],
        ['what', 'on prostate_37, a tilted grid, the label sat 0.6 mm from the image'],
        ['evidence', 'same_grid failed on prostate_37 only, run on every case after prep'],
        ['impact', 'a shifted label in training (Dice 0.92 and 0.97 against the right one)'],
        ['fix', 'Spacingd on the image, then ResampleToMatchd for the label'],
        ['caught by', 'every case: image/label on same grid (preprocessing audit)'],
      ]}
    />
  </ConceptPage>
);

const W10_Verifier: Page = () => (
  <ConceptPage
    {...W10_S3}
    eyebrow="A verifier for your outputs"
    title="Test the verifier on a good and a bad file."
    sub="The reference label passes. The same label, resampled to 1.0 x 1.0 x 3.0 mm and saved as float32, fails."
  >
    <CkCodeBlock w={1680} lang="text" title="known-good file (course reference run)" size={22} code={W10_audit('verifier on the reference label').filter((line) => !line.includes('checks passed')).map((line) => line.replace(/^Audit: /, '')).join('\n')} />
    <CkCodeBlock w={1680} lang="text" title="known-bad file" size={22} code={W10_audit('verifier on a resampled float copy').filter((line) => !line.includes('checks passed')).map((line) => line.replace(/^Audit: /, '')).join('\n')} />
    <div style={{ fontSize: 28, lineHeight: 1.4, color: C.muted }}>All three checks test the file's form. Where you have reference labels, compare the masks with them too.</div>
  </ConceptPage>
);

const W10_CARD_FIELDS: [string, string][] = [
  ['Name, source and licence', 'the citation; CC BY-SA 4.0'],
  ['Cohort and acquisition', 'or a note that it is unpublished'],
  ['Modality and channels', 'channel 0 T2, channel 1 ADC'],
  ['Labels', 'what each value means'],
  ['Cases and splits', 'counts as "22 train"; unit, method, seed'],
  ['Spacing and shape', 'median spacing and slice range, measured'],
  ['Known issues', 'named cases: empty TZ, large TZ, ADC zeros'],
  ['Preprocessing', 'the pipeline before training'],
  ['Intended use', 'what results can support'],
  ['Not intended for', 'clinical use; other sites'],
];

const W10_DataCard: Page = () => (
  <ConceptPage {...W10_S3} eyebrow="The data card" title="Fill the ten fields from a measured inventory." sub="An audit checks every heading, the licence, the problem cases, the split sizes and the measured spacing and slices.">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 80, rowGap: 26 }}>
      {W10_CARD_FIELDS.map(([title, body], i) => (
        <CkNum key={title} n={pad2(i + 1)} title={title} body={body} />
      ))}
    </div>
  </ConceptPage>
);

const W10_Trailers: Page = () => (
  <ConceptPage
    {...W10_S3}
    eyebrow="Recording AI use"
    title="Record which commits an agent wrote."
    sub="One example practice, from a reference project. The trailer format works for any agent."
  >
    <CkCodeBlock
      w={1680}
      lang="sh"
      title="add a trailer when you commit (git 2.32 or later)"
      size={22}
      code={`
git commit -m "Add spleen preprocessing and its tests" \\
    --trailer "AI-use: <agent> (<model>): drafted the code; tests by a person"
`}
    />
    <CkTerminal
      w={1680}
      size={22}
      title="the course's reference project, read back (first 3 of 5 commits)"
      cmd={'git log --reverse --format="%h %s%n   AI-use: %(trailers:key=AI-use,valueonly)"'}
      output={W10_REF.commits.slice(0, 3).flatMap((c) => [`> ${c.hash} ${c.message}`, `   AI-use: ${c.ai_use}`])}
    />
  </ConceptPage>
);

const W10_Honest: Page = () => (
  <ConceptPage
    {...W10_S3}
    eyebrow="History you do not rewrite"
    title="Report a spec written last as a finding."
    sub="The demonstration repository has a training script, then SPEC.md, then a fix with no trailer."
  >
    <CkCodeBlock w={1680} lang="text" title="audit output" size={22} code={W10_audit('the demonstration history').join('\n')} />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 }}>
      <CkNum n="01" title="What a reviewer concludes" body="The spec may have been written to fit the results." />
      <CkNum n="02" title="What you do" body="Say so in PROVENANCE.md and keep the history. A rebase is worse." />
    </div>
  </ConceptPage>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Evidence
  W10_Divider3: `This section covers the records that let someone else trust a result without redoing it: findings, a verifier, the data card and the provenance log. About 20 minutes.`,
  // Evidence
  W10_Evidence: `A finding has six fields: where, what, evidence, impact, fix, and the check that caught it. This example comes from the reference solution's own pipeline. Its first version put the prostate_37 label 0.6 millimetres off the image, and the grid check that runs on every case found it. When you review an agent's work, write a finding like this for every problem and keep it next to the code.`,
  // Verifier
  W10_Verifier: `A verifier checks the output files, and you test it before you trust it. This one comes from the MONAI Core course's prostate reference project and runs three checks on each saved mask, on its grid against the image, its label values and its dtype on disk. The reference label passes all three. The same label, resampled and saved as float32, fails on the grid and the dtype. Its values are still 0, 1 and 2, so a verifier that only checked values would pass it. All three checks test the file's form, so a mask that is mirrored but keeps a correct header would pass them too. Where you have reference labels, add a comparison with them.`,
  // Data card
  W10_DataCard: `The data card has ten fields. Fill it from the measured inventory of the cases instead of typing values by hand, and name the cases with known issues. An audit checks every heading, the licence, the problem cases, the split sizes, and that the spacing and slice range match the measurements.`,
  // The provenance log
  W10_Trailers: `Git commit trailers are key and value lines at the end of a commit message. This is one practice, taken from the MONAI Core course's reference project. Each commit gets an AI-use trailer that names the tool, the model and what it did, and git log reads them back. git commit has had a trailer option since Git 2.32.

One coding agent wrote that whole project, so every line names the same tool and says the same thing. In a project where people and agents both commit, the trailer tells a reviewer which commits an agent wrote. Git accepts any trailer key, so a team can adopt this for any agent, along with a log of the prompts beside the code.

If the history shows a problem, such as a spec committed after the training code, say so in the project's notes and keep the history as it is.`,
  // History you do not rewrite
  W10_Honest: `The demonstration repository has a training script committed before SPEC.md, and a fix with no trailer. The audit fails on both. A reviewer will suspect that the specification was written to fit the results. Say so in PROVENANCE.md and keep the history. Rewriting it with a rebase would be worse than the original mistake.`,
};
// </notes>
