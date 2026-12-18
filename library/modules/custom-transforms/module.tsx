/**
 * Module custom-transforms: Writing your own transform
 *
 * Copied from the MONAI Core course, week 3 section 5 (pages 32-35), commit 9083afd by tools/import_course.py. Week names carry the `W3_` prefix.
 * Kit and course-layer components come from kit/monai-kit.tsx and kit/course-layer.tsx.
 */
const W3_S5 = sectionChrome(W3_LESSON.week, 5, W3_SECTIONS[4]);

const W3_Divider5: Page = () => (
  <SectionDividerPage
    week={W3_LESSON.week}
    n={5}
    total={W3_SECTIONS.length}
    title={W3_SECTIONS[4]}
    sub="A random dictionary transform in about fifteen lines, checked like MONAI's own."
    items={['MapTransform', 'RandomizableTransform', 'randomize', 'self.R']}
  />
);

W3_Divider5.transition = bloom;

const W3_Anatomy: Page = () => (
  <CodePage
    {...W3_S5}
    eyebrow="Parts of a random dictionary transform"
    title="Two base classes give you most of it."
    file={W3_NB(5)}
    size={21}
    hl={[8, 9]}
    code={`
class RandAddOffsetd(MapTransform, RandomizableTransform):
    def __init__(self, keys, offset_range=(-0.1, 0.1), prob=0.5):
        MapTransform.__init__(self, keys)
        RandomizableTransform.__init__(self, prob)
        self.offset_range = offset_range

    def randomize(self, data=None):
        super().randomize(None)       # sets self._do_transform
        self.offset = self.R.uniform(*self.offset_range)

    def __call__(self, data):
        d = dict(data)                # a copy: never edit the input
        self.randomize()
        if self._do_transform:
            for key in self.key_iterator(d):
                d[key] = d[key] + self.offset
        return d
`}
    explain={[
      ['3-4', <><Code>MapTransform</Code> stores the keys, <Code>RandomizableTransform</Code> the probability.</>],
      ['8', <>Sets <Code>_do_transform</Code> to <Code>self.R.rand() &lt; prob</Code>.</>],
      ['9', <>Every random value comes from <Code>self.R</Code>.</>],
      ['12-16', 'Copy the dict, draw once, apply the same draw to every listed key.'],
    ]}
  />
);

const W3_CheckIt: Page = () => (
  <CodePage
    {...W3_S5}
    eyebrow="Test your transform"
    title="Four checks for a random dictionary transform."
    file={W3_NB(5)}
    size={21}
    hl={[10, 11]}
    code={`
def make(prob=1.0):
    return RandAddOffsetd(keys="image", prob=prob)

out = make()(patch)
# 1. only the listed keys change
assert torch.equal(out["label"], patch["label"])
# 2. the image keeps its affine
assert torch.equal(out["image"].affine, patch["image"].affine)
# 3. two instances seeded with 0 agree
one, two = make().set_random_state(0), make().set_random_state(0)
assert torch.equal(one(patch)["image"], two(patch)["image"])
# 4. prob=0 changes nothing
assert torch.equal(make(0.0)(patch)["image"], patch["image"])
`}
    explain={[
      ['4', <><Code>patch</Code> holds an image and a label, such as a 96^3 spleen patch.</>],
      ['10-11', <>Fails for <Code>GlobalOffsetd</Code>, which draws from <Code>np.random</Code>.</>],
      ['13', <>With <Code>prob=0</Code> the input comes back unchanged.</>],
    ]}
    note="Keep these as unit tests next to the transform, and run them after every change."
  />
);

const W3_PredictGlobal: Page = () => (
  <PredictPage
    {...W3_S5}
    question="Will two seeded instances still agree?"
    file={W3_NB(5)}
    size={21}
    code={`
class GlobalOffsetd(RandAddOffsetd):
    def randomize(self, data=None):
        RandomizableTransform.randomize(self, None)
        self.offset = np.random.uniform(*self.offset_range)

one, two = (GlobalOffsetd(keys="image", prob=1.0)
            .set_random_state(0) for _ in range(2))
print(torch.equal(one(patch)["image"], two(patch)["image"]))
`}
    context="patch is a dictionary with an image tensor. The only change is that the offset comes from NumPy's global generator instead of self.R."
    answer="False"
    why="set_random_state seeds self.R only. The two calls take consecutive numbers from NumPy's global generator, so the offsets differ."
  />
);

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: Writing your own transform
  W3_Divider5: `This section builds a random dictionary transform of our own and checks it the way we check MONAI's. Allow about 13 minutes for this section.`,
  // Anatomy
  W3_Anatomy: `When no built-in transform does what you need, two base classes give you most of a random dictionary transform. Look for a built-in first. This example does the same job as RandShiftIntensityd, kept short to show the parts. MapTransform stores the keys and gives key_iterator. RandomizableTransform gives the probability, the generator R and the flag that records whether to apply the transform. randomize calls the base class first and draws every value from self.R. The call method copies the dictionary, draws once, and applies the same draw to every listed key.`,
  // Check it
  W3_CheckIt: `Test a transform of your own against what it should do. Only the listed keys change. The image keeps its affine, which only a MetaTensor carries. Two instances seeded with 0 agree, which is the check that fails for GlobalOffsetd. And prob equals 0 changes nothing. In the course, RandAddOffsetd passes all four. These are plain asserts, so they fit in any test suite.`,
  // Predict: np.random
  W3_PredictGlobal: `This subclass draws its offset from NumPy's global generator instead of self.R. Ask whether two instances seeded with zero still agree. They don't, because set_random_state seeds only self.R, and the two calls take consecutive numbers from the global generator. It is a common bug in custom transforms, and nothing raises an error.`,
};
// </notes>
