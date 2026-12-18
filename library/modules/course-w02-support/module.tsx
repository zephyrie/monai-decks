/**
 * Module course-w02-support: Course week 2 shared helpers
 *
 * Copied from the MONAI Core course, week 2 (Transforms I, preprocessing pipelines), commit 9083afd by tools/import_course.py. Week names carry the `W2_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W2_LESSON: Lesson = {
  week: 2,
  title: 'Transforms I: preprocessing pipelines',
  subtitle: 'Consistent orientation, spacing and intensity, for image and label together, checked at every step.',
  notebook: '02_preprocessing_transforms_student.ipynb',
};

const W2_SECTIONS = [
  'Why preprocess medical images',
  'Array and dictionary transforms',
  'Orientation, spacing and size',
  'Intensity normalization and foreground cropping',
  'Metadata, inverses and lazy resampling',
];

const W2_NB = (_n: number) => `python · MONAI ${COURSE.monai}`;

const W2_SvgText = ({
  x,
  y,
  children,
  size = 24,
  anchor = 'middle',
  color = C.muted,
  weight = 400,
  mono = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  color?: string;
  weight?: number;
  mono?: boolean;
}) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color} fontFamily={mono ? MONO : undefined}>
    {children}
  </text>
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
};
// </notes>
