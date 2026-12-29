// Validate the PR against the catalogue on the target branch, never a modified copy.
export function verifyPractice({ pr, files, added, tasks, repository, legacy }) {
  const tags = [...pr.title.matchAll(/\[task:([a-z0-9-]+)\]/gi)];
  if (tags.length > 1) throw new Error('Use one task tag per pull request. Start each task from synced main.');
  const slug = tags[0]?.[1].toLowerCase();
  const login = pr.user.login;
  const paths = new Map(tasks.map((t) => [t.slug, t.files[0].replace('<your-username>', login)]));
  paths.set('dev-card-file', `contributors/${login}.json`);

  const issues = new Set();
  for (const text of [pr.title, pr.body ?? '']) {
    for (const match of text.matchAll(
      /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*:?\s+(?:([\w.-]+\/[\w.-]+))?#(\d+)\b/gi,
    )) {
      if (!match[1] || match[1].toLowerCase() === repository.toLowerCase()) issues.add(Number(match[2]));
    }
  }
  if (issues.size > 1 || (slug && issues.size && slug !== 'issue-' + [...issues][0]))
    throw new Error('Keep one task per PR. Separate practice tasks from issue fixes.');

  const personal = files.filter((file) => /^practice\/[^/]+\//.test(file));
  if (!slug) {
    if (personal.some((file) => added.includes(file)))
      throw new Error('Use the [task:slug] title from your practice guide.');
    return; // Ordinary maintenance, profile updates and issue fixes.
  }
  if (/^issue-\d+$/.test(slug)) {
    if (personal.length) throw new Error('Submit practice files separately from issue fixes.');
    return;
  }
  const path = paths.get(slug);
  if (!path) throw new Error('Unknown task. Copy the exact title from your dashboard guide.');
  if (pr.base.ref !== 'main') throw new Error('Choose main in the Lab as your base branch.');
  const branch = `${login}-${slug}`;
  if (pr.head.ref !== branch && !(legacy && pr.head.ref === 'task/' + slug))
    throw new Error(
      `Start from synced main on a separate branch named ${branch}. Push review fixes to that same branch.`,
    );
  if (files.length !== 1 || files[0] !== path)
    throw new Error(`Only change ${path} in this PR. Start other tasks from main.`);
  if (path.startsWith('practice/') && !added.includes(path))
    throw new Error('This task file is already on main. Pick the next task, or omit the task tag for maintenance.');
}

// Read only the submitted text. The check never imports or runs a contributor's solution.
export function verifyPracticeText(task, login, content) {
  const normalize = (text) => text.replace(/\s+/g, ' ').trim();
  if (!content.trim()) throw new Error('Add your solution before submitting this task.');
  const same = task.steps.some(
    (step) => step.code && normalize(step.code.replaceAll('<your-username>', login)) === normalize(content),
  );
  if (same) throw new Error('This still matches the starter example. Make your own change and push to this PR.');
  if (
    task.slug === 'label-input' &&
    /(?:<label\b[^>]*\sfor|<input\b[^>]*\sid)\s*=\s*(?:"TODO"|'TODO'|TODO(?=[\s>]))/i.test(content)
  )
    throw new Error('Replace both TODO values with the same input ID.');
}
