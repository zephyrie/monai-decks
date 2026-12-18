/**
 * Module course-w01-support: Course week 1 shared helpers
 *
 * Copied from the MONAI Core course, week 1 (Medical imaging data and MONAI foundations), commit 9083afd by tools/import_course.py. Week names carry the `W1_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W1_LESSON: Lesson = {
  week: 1,
  title: 'Medical Imaging Data and MONAI Foundations',
  subtitle: 'What is inside a medical image file, and how MONAI keeps track of it.',
  notebook: '01_medical_imaging_data_student.ipynb',
};

const W1_SECTIONS = [
  'Medical images are measurements',
  'Where DICOM and NIfTI store the geometry',
  'MONAI Core: LoadImage, readers and MetaTensor',
  'Orientation: keeping left and right straight',
  'Viewing volumes with windows and three planes',
];

/** Small SVG text label. */
const W1_Lbl = ({ x, y, children, size = 22, anchor = 'middle', color = C.muted, weight = 400, mono = false, pre = false }: { x: number; y: number; children: ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; color?: string; weight?: number; mono?: boolean; pre?: boolean }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color} fontWeight={weight} fontFamily={mono ? MONO : undefined} xmlSpace={pre ? 'preserve' : undefined} style={pre ? { whiteSpace: 'pre' } : undefined}>
    {children}
  </text>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
};
// </notes>
