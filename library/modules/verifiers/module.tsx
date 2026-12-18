/**
 * Module verifiers: Verifiers for agent output
 *
 * Copied from the MONAI Core course, week 9 section 4 (pages 35-37), commit 9083afd by tools/import_course.py. Week names carry the `W9_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W9_S4 = sectionChrome(W9_LESSON.week, 4, W9_SECTIONS[3]);

const W9_Verifier: Page = () => (
  <ConceptPage
    {...W9_S4}
    eyebrow="Anatomy of a verifier"
    title="A verifier is an audit for agent output."
    sub="ct_segmentation_quality_v1 (medical-AI-skills at b8538db) runs three tiers, each a check you could write."
    takeaway={`A valid label map with a 900 mL spleen passes artifact_inventory. The anatomy_plausibility tier flags it for review, because its bounds file allows at most ${W9_SURVEY.skills.spleen_bounds_json_ml[1]} mL.`}
  >
    <DataTable
      columns={['Tier', 'What it checks', 'The check by hand']}
      widths={['400px', '820px', '1fr']}
      mono={[0]}
      rows={[
        ['artifact_inventory', 'the label map exists, integer dtype, shape and affine match the input', 'one grid, dtype on disk'],
        ['anatomy_plausibility', 'organ volume bounds in mL, largest component, fragments, symmetry', 'label present, volume'],
        ['gt_metrics', 'Dice per class against floors (it also reports IoU)', 'DiceMetric'],
      ]}
    />
  </ConceptPage>
);

const W9_PredictSpleen: Page = () => (
  <PredictPage
    {...W9_S4}
    question="Which tier flags a 900 mL spleen?"
    context="A segmentation skill exits with status 0. It writes a valid uint8 label map on the input's grid; the spleen in it measures 900 mL."
    answer="anatomy_plausibility"
    why="The file is valid, so artifact_inventory passes. The bounds file sets spleen to 30 to 500 mL, so the volume check flags it for review."
  />
);

const W9_SpecsToo: Page = () => (
  <ConceptPage
    {...W9_S4}
    eyebrow="Verifiers are specifications too"
    title="The code says 30 mL. The text says 50 mL."
    sub={`NVIDIA-Medtech/medical-AI-skills, commit ${W9_SURVEY.skills.commit} (${W9_SURVEY.skills.commit_date}).`}
    left={
      <CkCard kicker="validators/anatomy_bounds.json" title={`spleen ${W9_SURVEY.skills.spleen_bounds_json_ml[0]} to ${W9_SURVEY.skills.spleen_bounds_json_ml[1]} mL`} body="What the verifier checks." />
    }
    right={
      <CkCard kicker="ct_segmentation_quality_v1/SKILL.md" accent={C.amber} title={`spleen ${W9_SURVEY.skills.spleen_bounds_skill_md_ml[0]} to ${W9_SURVEY.skills.spleen_bounds_skill_md_ml[1]} mL`} body="What its description says." />
    }
    takeaway="A 40 mL spleen passes the code and fails the text. Read the code a verifier runs, and test it on known fixtures."
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Anatomy of a verifier
  W9_Verifier: `A verifier is an audit that runs on agent output. The CT segmentation verifier in the medical-AI-skills repository, at commit b8538db, checks the artifact first, then anatomical plausibility, then metrics against a reference label when there is one. Each tier matches checks you would write by hand, shown in the last column.

Take a valid file with a 900 millilitre spleen. The artifact tier passes it. The anatomy tier flags it, because the bounds file allows the spleen at most 500 millilitres. A flag asks a person to look. An enlarged spleen can be larger than that, and the verifier's own description calls it engineering verification only.`,
  // Predict: 900 mL spleen
  W9_PredictSpleen: `Ask which tier catches a 900 millilitre spleen in a valid file, and give people a moment to answer. The artifact tier passes, because the file is fine. The anatomy tier flags it, because the bounds file allows the spleen at most 500 millilitres. A flag asks a person to look. An enlarged spleen can be larger than that, and the verifier's own description calls it engineering verification only.`,
  // Verifiers are specifications
  W9_SpecsToo: `The verifier's bounds file says the spleen may be 30 to 500 millilitres, and its own description says 50 to 500. A 40 millilitre spleen passes one and fails the other. A verifier is a specification too, so read the code it runs and test it on files with known answers.`,
};
// </notes>
