# T-70 · Target highlight geometry audit

TR-021, TR-036 · Reconcile the target-highlight sweep after the T-66 kitchen framing and A-19 cook pose changes.

## Close-out

Testing each framing with each packed atlas set isolates the 51-case decrease in C5 to T-66. The wider available kitchen framing changes the fitted scale used for reference ink and foreground visibility. The A-19 body pages changed, while the combined alpha mask used by the sweep retained exactly the same coordinates. The exact C5 expectation now reads 8,578, with the previous 8,629 snapshot retained as an upper bound. The historical ceilings, sampled cases and negative controls remain intact. [Four-run comparison and input hashes](../../uat/evidence/T-70-target-geometry/comparison.md)

Four focused tests passed with the integrated framing and A-19 pack. `pnpm exec tsc -b tsconfig.build.json`, ESLint for the changed test, and design lint passed. The focused sweep measures sampled reference geometry. Physical TV readability remains a separate acceptance check.

## Requests

Independent review requested for the counterfactual inputs, measured baseline and retained ceilings. The integrator owns the merged verification and UAT batch.
