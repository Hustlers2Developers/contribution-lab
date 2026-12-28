export function nextStep(steps) {
  return steps.find((step) => step.done === false)?.title ?? null;
}
