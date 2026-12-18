/**
 * Module volume-a: section dividers for "401 · Volume A: Foundations".
 *
 * Hand-written for the library. Dividers use the course layer's SectionDividerPage, so they number themselves by
 * their position in the deck. The pages between them come from the MONAI Core course modules (weeks 0 and 1).
 */

const VolA_Div1: Page = () => (
  <SectionDividerPage
    week={0}
    n={1}
    title="Tensors, dtypes and devices"
    sub="A tensor is PyTorch's array. Most bugs here raise no error, so print the shape, dtype and device."
    items={['shape', 'dtype', 'device', 'MedNIST', 'channels first', 'uint8']}
  />
);

VolA_Div1.transition = bloom;

const VolA_Div2: Page = () => (
  <SectionDividerPage
    week={0}
    n={2}
    title="One training step"
    sub="Autograd computes the gradients, an nn.Module holds the parameters, and an optimizer updates them."
    items={['requires_grad', 'backward()', 'nn.Module', 'optimizer', 'the epoch loop']}
  />
);

VolA_Div2.transition = bloom;

const VolA_Div3: Page = () => (
  <SectionDividerPage
    week={1}
    n={3}
    title="What a voxel measures"
    sub="A medical image is an array of measurements, and every voxel has a size in millimetres."
    items={['spacing', 'anisotropic voxels', 'Hounsfield units', 'MR intensities']}
  />
);

VolA_Div3.transition = bloom;

const VolA_Div4: Page = () => (
  <SectionDividerPage
    week={1}
    n={4}
    title="Where each voxel sits"
    sub="The affine places every voxel in the patient. LoadImage returns a MetaTensor that keeps the affine with the voxels."
    items={['the affine', 'RAS and LPS', 'LoadImage', 'MetaTensor']}
  />
);

VolA_Div4.transition = bloom;

const VolA_Div5: Page = () => (
  <SectionDividerPage
    week={1}
    n={5}
    title="Keeping left and right straight"
    sub="Orientation reorders an array and its affine together. Flip only the array and a label lands on the wrong side."
    items={['axis codes', 'Orientation', 'a silent flip']}
  />
);

VolA_Div5.transition = bloom;

// <notes>
// Speaker notes, keyed by page. tools/assemble.py orders them to match each deck.
export const notes = {
  // Divider: tensors
  VolA_Div1: `The first section is about tensors, PyTorch's arrays. Every tensor has a shape, a dtype and a device. Most of the bugs in this section raise no error, so you find them by printing those three things. The examples use MedNIST, a small public set of medical images in six classes. Allow about 5 minutes.`,
  // Divider: one training step
  VolA_Div2: `This section is about the step that every training loop repeats. Autograd computes the gradients, a module holds the parameters, and an optimizer updates them. It starts with a toy problem, fitting a line with two parameters, then shows a small network for MedNIST and the loop that trains it. Allow about 8 minutes.`,
  // Divider: what a voxel measures
  VolA_Div3: `The second half of the talk is about medical images, starting with what a voxel measures. This section puts a MedNIST image beside a CT volume, defines spacing, and shows why CT values are calibrated in Hounsfield units while MR values have no fixed unit. Allow about 6 minutes.`,
  // Divider: where each voxel sits
  VolA_Div4: `This section is about geometry, the position of each voxel in the patient. It covers the affine, the two world conventions RAS and LPS, and MONAI's LoadImage, which returns a MetaTensor that keeps the affine with the voxels. The last three slides walk through loading one CT volume. Allow about 10 minutes.`,
  // Divider: left and right
  VolA_Div5: `The last section is about left and right. Two files can store the same anatomy in opposite orders, and both are correct as long as each affine matches its array. MONAI's Orientation transform reorders an array and its affine together. Flipping only the array gives a silent error. Allow about 6 minutes.`,
};
// </notes>
