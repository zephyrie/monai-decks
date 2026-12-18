/**
 * Module instruction-files: Instruction files for agents
 *
 * Copied from the MONAI Core course, week 8 section 4 (pages 39 and 41), commit 9083afd by tools/import_course.py. Week names carry the `W8_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W8_InstructionFiles: Page = () => (
  <ConceptPage
    {...W8_S4}
    eyebrow="AGENTS.md"
    title="Instruction files are specifications for agents."
    split={940}
    gap={60}
    left={
      <CkCodeBlock
        w={940}
        lang="md"
        title="ab_lab/AGENTS_template.md (excerpt)"
        size={21}
        code={`
## Geometry and labels

- <where a saved mask must live, relative to
  its source image (shape, affine)>
- <the dtype and the allowed values of a mask>

## Done means

- <the checks the agent must run, and show you,
  before it says the task is done>
`}
      />
    }
    right={
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <CkNum n="01" title="Read before acting" body="Many agents read AGENTS.md from the folder they start in (agents.md)." />
        <CkNum n="02" title="Like a config" body="A specification that changes what the agent builds." />
        <CkNum n="03" title="Unlike a config" body="Nothing enforces it, so the audit still decides." />
      </div>
    }
  />
);

const W8_DiffAudit: Page = () => (
  <ConceptPage
    {...W8_S4}
    eyebrow="Reading the results"
    title="A diff shows what changed. An audit checks the invariants."
    left={
      <CkCard kicker="diff" title="What the file changed in the configs." h={400}>
        <div style={{ marginTop: 18 }}>
          <Bullets size={27} gap={14} items={['Re-indent both files first.', 'Read every $ line. It runs as code.', 'Style changes are not invariants.']} />
        </div>
      </CkCard>
    }
    right={
      <CkCard kicker="audit" title="Whether each invariant holds." accent={C.blue} h={400}>
        <div style={{ marginTop: 18 }}>
          <Bullets size={27} gap={14} items={['Same checks for both variants.', 'One pair is one run of one agent.', 'Report what it does not show.']} />
        </div>
      </CkCard>
    }
    takeaway="Treat an instruction file like a bundle config. It is a specification, so read the diff it causes and audit both variants before you believe the result."
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Instruction files
  W8_InstructionFiles: `Many coding agents read an instruction file such as AGENTS.md from the folder they start in, before they act. Like a bundle config, it is a specification that changes what the agent builds. Unlike a config, nothing enforces it, so the audit still decides whether the result is right. The template on the left comes from the MONAI Core course. It asks for rules an audit can check: where a saved mask must live relative to its image, the mask's dtype and values, and the checks the agent must show before it says it is done. The course template takes its invariants from the MONAI Agent Kit's AGENTS.md, a general file for any MONAI project.`,
  // Diff and audit
  W8_DiffAudit: `To compare two instruction files, give an agent the same task once with each file. Those are the two variants. A diff of the resulting configs shows what each file changed. Re-indent both files first so the diff shows only real changes, and read every dollar line, because each one runs as Python. Style changes are not invariants. The audit shows whether each invariant holds, with the same checks on both variants. One pair is one run of one agent on one task, so report what the result does not show as well as what it does.`,
};
// </notes>
