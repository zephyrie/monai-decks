/**
 * Module evaluation-reporting: Per-case reporting, uncertainty and a reference baseline
 *
 * Copied from the MONAI Core course, week 10 section 4 (pages 30-37), commit 9083afd by tools/import_course.py. Week names carry the `W10_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
import W10_imgCurve from '@assets/course/w10/reference_curve.png';
import W10_imgCases from '@assets/course/w10/reference_cases.png';
import W10_imgWorst from '@assets/course/w10/reference_worst.png';

const W10_S4 = sectionChrome(W10_LESSON.week, 4, W10_SECTIONS[3]);

const W10_NB = `python · MONAI ${COURSE.monai}`;

const W10_f2 = (v: number) => v.toFixed(2);

const W10_f1 = (v: number) => v.toFixed(1);

const W10_Divider4: Page = () => (
  <SectionDividerPage
    week={W10_LESSON.week}
    n={4}
    total={W10_SECTIONS.length}
    title={W10_SECTIONS[3]}
    sub="Report results per case, with the evidence behind them."
    items={['Per case and class', 'mm, not voxels', 'NaN, counted', 'Five test cases', 'Worked example']}
  />
);

W10_Divider4.transition = bloom;

const W10_PerCase: Page = () => (
  <ConceptPage
    {...W10_S4}
    eyebrow="Reporting"
    title="Report a value for every case and class."
    sub="Metrics Reloaded (Maier-Hein et al. 2024) counts the metric and its reporting as part of the result."
    split={900}
    gap={70}
    left={
      <Bullets
        size={29}
        gap={20}
        items={['every class, case by case', 'HD95 in mm; NSD with its tolerance in mm', 'reference and predicted volume per class', 'how many values each metric could not score', 'the worst cases, with an image and a hypothesis']}
      />
    }
    right={<Callout kicker="Empty classes" title="Keep NaN rows and count them.">
      <div style={{ fontSize: 26, lineHeight: 1.4, color: C.soft }}>With ignore_empty=True (the default) Dice is NaN for an empty reference class, even when the mask has a false positive there. Keep the row, count it, and report the predicted volume.</div>
    </Callout>}
  />
);

const W10_PredictHd: Page = () => (
  <PredictPage
    {...W10_S4}
    question="What is HD95 with spacing=, and without it?"
    size={21}
    file={W10_NB}
    code={`
ref = torch.zeros(1, 1, 48, 48, 12)  # x, y, z last
ref[..., 10, 8:40, 2:10] = 1         # a sheet at x = 10
moved = torch.zeros_like(ref)
moved[..., 30, 8:40, 2:10] = 1       # the sheet at x = 30
moved[..., 45, 24, 6] = 1            # and one stray voxel
P = one_hot(moved.long(), 2)
Y = one_hot(ref.long(), 2)
hd95 = HausdorffDistanceMetric(percentile=95,
                               reduction="none")
mm = [0.5, 0.5, 3.0]                 # the voxel size
print("with spacing:", hd95(P, Y, spacing=mm).item())
print("without:     ", hd95(P, Y).item())
`}
    context="The grid is 0.5 x 0.5 x 3.0 mm, like a prostate MRI. The two sheets are 20 voxels apart along x."
    answer={<>10.0 mm with spacing=<br />20.0 without it, in voxels</>}
    why="Without spacing the metric counts voxels. The stray voxel sets the maximum (HD) at 17.5 mm, while HD95 leaves out the farthest 5%. Run the same test through your own scoring code, and repeat it along the 3 mm slice axis."
  />
);

const W10_EmptyClass: Page = () => (
  <CodePage
    {...W10_S4}
    eyebrow="Empty classes"
    title="NaN hides a false positive; a null model scores 0."
    file={W10_NB}
    hl={[12]}
    code={`
dice = DiceMetric(include_background=False, reduction="none")
strict = DiceMetric(include_background=False, reduction="none",
                    ignore_empty=False)
ref = torch.zeros(1, 1, 48, 48, 12)
ref[..., 10, 8:40, 2:10] = 1       # class 1 present, class 2 empty
fp = ref.clone()
fp[..., 30, 8:40, 2:10] = 2        # a false positive of class 2
for mask in (ref, fp, torch.zeros_like(ref)):
    P, Y = one_hot(mask.long(), 3), one_hot(ref.long(), 3)
    print(dice(P, Y)[0].tolist(), strict(P, Y)[0].tolist())
# [1.0, nan] [1.0, 1.0]  perfect
# [1.0, nan] [1.0, 0.0]  false positive of class 2
# [0.0, nan] [0.0, 1.0]  null model
`}
    explain={[
      ['4-5', 'The reference has class 1 only, so class 2 has no voxels.'],
      ['8', 'Three masks: perfect, a false positive of class 2, all background.'],
      ['11-12', 'By default class 2 is NaN whatever the mask, so the false positive drops out of every mean. ignore_empty=False scores it 0.'],
      ['13', 'The null model scores 0 on class 1. More would mean the background is counted.'],
    ]}
    note="HD95 is NaN for an empty class and for a complete miss. Count NaN rows, report predicted volumes, and give a miss a worst-case value."
  />
);

const W10_Uncertainty: Page = () => (
  <ConceptPage
    {...W10_S4}
    eyebrow="Uncertainty"
    title="Five test cases cannot separate close methods."
    split={760}
    gap={90}
    left={
      <CkCard kicker="Worked numbers" title="A 5-case mean">
        <div style={{ marginTop: 16 }}>
          <KV kw={330} k="per-case SD" v="0.10" />
          <KV kw={330} k="standard error" v="0.10 / √5 ≈ 0.045" />
          <KV kw={330} k="t, 4 degrees of freedom" v="2.78" />
          <KV kw={330} k="95% interval, t x SE" v="± 0.12" />
        </div>
      </CkCard>
    }
    right={
      <Bullets
        size={29}
        gap={22}
        items={['Show the spread as per-case values or the range.', 'Choose between methods by cross-validation on the training cases.', 'Use the test cases once, at the end.', 'Two means 0.05 apart on 5 cases support no claim.']}
      />
    }
  />
);

const W10_RefBaseline: Page = () => (
  <ConceptPage
    {...W10_S4}
    eyebrow="Worked example · the reference solution"
    title="A small baseline that passes every audit."
    sub={`UNet 16 to 128 channels, ${W10_REF.patch.join(' x ')} patches, ${W10_REF.epochs} epochs on ${W10_REF.train_cases} cases (${W10_REF.profile}): ${W10_f2(W10_REF.peak_gb)} GB peak, ${W10_f1(W10_REF.minutes)} min, best epoch ${W10_REF.best_epoch}.`}
  >
    <CkShot src={W10_imgCurve} w={1680} h={590} fit="contain" alt="Training loss falling over the epochs, and validation Dice per class every 10 epochs" />
  </ConceptPage>
);

const W10_RefCases: Page = () => (
  <ConceptPage
    {...W10_S4}
    eyebrow="Worked example · the reference solution"
    title="TZ gets a higher Dice than PZ on every test case."
    sub={`Median test Dice PZ ${W10_f2(W10_REF.median.PZ.dice)}, TZ ${W10_f2(W10_REF.median.TZ.dice)}; median HD95 PZ ${W10_f1(W10_REF.median.PZ.hd95_mm)} mm, TZ ${W10_f1(W10_REF.median.TZ.hd95_mm)} mm. NaN rows: ${W10_REF.nan_rows}.`}
  >
    <CkShot src={W10_imgCases} w={1680} h={590} fit="contain" alt="Dot plots of Dice and HD95 for each of the five test cases, PZ in blue and TZ in orange" />
  </ConceptPage>
);

const W10_RefWorst: Page = () => (
  <ConceptPage
    {...W10_S4}
    eyebrow="Worked example · the largest HD95"
    title={`${W10_REF.worst.case}: islands far from the gland.`}
    sub={`${W10_REF.worst.label === 1 ? 'PZ' : 'TZ'}: Dice ${W10_f2(W10_REF.worst.dice)}, HD95 ${W10_f1(W10_REF.worst.hd95_mm)} mm. ${W10_REF.worst.far_voxels} predicted voxels lie more than 20 mm from the reference. Next experiment: keep the largest component per class.`}
  >
    <CkShot src={W10_imgWorst} w={1680} h={590} fit="contain" alt="Worst test case: reference zones, the prediction on the same slice, and the slice with the most predicted voxels far from the gland" />
  </ConceptPage>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Evaluation, reporting and the oral defense
  W10_Divider4: `This section covers evaluation and reporting, with a worked example from the course's reference solution. Allow about 11 minutes.`,
  // Per case and class
  W10_PerCase: `A single mean Dice hides most of what a reader needs. Metrics Reloaded, a consensus paper on choosing and reporting segmentation metrics, treats the reporting as part of the result. Report a value for every case and class. Give HD95 in millimetres, and the normalised surface Dice, NSD, with its tolerance in millimetres. Add the reference and predicted volume of each class, the number of values a metric couldn't score, and the worst cases, each with an image and a guess at the cause. The next two slides show two of these in code: distances in millimetres, and empty classes.`,
  // Predict: HD95
  W10_PredictHd: `Ask for both numbers before you reveal them. Two flat sheets sit 20 voxels apart along x, where a voxel is half a millimetre, and the moved one has one stray voxel. With the spacing passed in, HD95 is 10 millimetres. Without it, the metric returns 20, a count of voxels, and nothing warns you. The maximum Hausdorff distance is 17.5 millimetres because of the stray voxel, while HD95 leaves out the farthest 5 percent of boundary points. Run the same test through your own scoring code, and add one along the slice axis, where a voxel is 3 millimetres.`,
  // Empty classes
  W10_EmptyClass: `The reference has only class 1, so class 2 is empty in this case. With ignore_empty at its default, True, Dice for the empty class is NaN whatever the mask, so a false positive there drops out of every mean. With ignore_empty set to False, the same false positive scores 0, and an empty prediction scores 1. The all-background prediction scores 0 on class 1. That's the null-model check: anything above 0 would mean the background is being counted. HD95 is NaN both for an empty class and for a complete miss, so count the NaN rows and score a miss as a failure.`,
  // Uncertainty
  W10_Uncertainty: `Small test sets are common in medical imaging. Suppose a test set has five cases. If per-case Dice varies by 0.1, the standard error of a five-case mean is about 0.045. With four degrees of freedom the 95 percent interval uses t of 2.78, so it's plus or minus 0.12, and two means 0.05 apart can't be told apart. Show the spread, choose between methods by cross-validation on the training cases, use the test cases once at the end, and don't claim small differences. If both methods ran on the same five cases, compare them case by case. Even when one method wins on all five, a two-sided sign test gives p = 0.0625. The same caution applies to the spleen bundle's nine validation cases.`,
  // Worked example: the reference baseline
  W10_RefBaseline: `This is the reference solution in the instructor notebook: a small UNet, trained briefly, with the settings in the subtitle. The training loss falls steadily, and the validation Dice of both zones rises and levels off, with the best epoch kept. It shows one way to pass the audits. It is not meant to be the best model.`,
  // Worked example: per-case results
  W10_RefCases: `On every one of the five test cases the transition zone has a higher Dice than the thin peripheral zone. The HD95 panel shows something else: several values are tens of millimetres, far more than a boundary error on a gland about 50 millimetres across, which points to predicted voxels far from the gland. No row is NaN, because no test case has an empty class.`,
  // Worked example: the worst case
  W10_RefWorst: `This is the test case with the largest HD95. Its central slice shows a reasonable gland outline, but there are islands of predicted prostate far from the gland, shown on the right. Those islands set the 95th percentile of boundary distances, which is why HD95 is tens of millimetres even where most of the zone overlaps. The next experiment is to keep the largest component per class, measured on validation cases first.`,
};
// </notes>
