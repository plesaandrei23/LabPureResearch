/**
 * What the hero specimen is, in four lines.
 *
 * Above `lg` these are drawn as hairline leader lines anchored to projected
 * 3D points on the vial. Below `lg` there is no room for a label column, so
 * the same four facts ship as a ruled list — the mobile hero carries the
 * specimen's data, not just a picture of it.
 *
 * Every line must be supported by PRODUCT.md. No conformance standards, no
 * glass classifications, no seal-integrity assertions: the business holds no
 * documentation for any of them.
 */
export const SPECIMEN: { label: string; sub: string }[] = [
  { label: 'Sigiliu flip-off', sub: 'SIGILAT' },
  { label: 'Dop de etanșare', sub: 'SUB PRESIUNE' },
  { label: 'Flacon din sticlă', sub: 'STERIL' },
  { label: 'Pulbere liofilizată', sub: '−20 °C' },
]
