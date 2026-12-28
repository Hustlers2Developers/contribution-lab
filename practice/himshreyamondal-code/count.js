export function countDone(steps) {
  return steps.filter((done) => done === true).length;
}
