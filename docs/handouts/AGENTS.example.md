<!-- Example AGENTS.md from 401 Volume F of the MONAI decks. Adapt the rules to your project. -->

## Medical imaging rules
- Resample labels with `mode="nearest"`. Values stay in
  the label set the dataset lists.
- Keep MetaTensors and the affine. Reorient with Orientationd.
  Image and label share one grid (ResampleToMatchd).
- CT: clip to the stated window, then scale to [0, 1].
- Split by patient, or by case if there are no patient IDs.
- At inference, reuse the fixed preprocessing, no augmentation.
- Seed with `monai.utils.set_determinism`.

## Done means
- Never edit, weaken or skip a test. Paste output as printed.
- For one case, print shape, spacing, orientation, affine
  and label values, before and after the transforms.
- Print how many IDs appear in more than one split.
