const start = '<!-- intros:start -->';
const end = '<!-- intros:end -->';

export function introductions(markdown) {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n');
  const first = lines.indexOf(start);
  const last = lines.indexOf(end);
  if (first < 0 || first !== lines.lastIndexOf(start) || last <= first || last !== lines.lastIndexOf(end))
    throw new Error('Keep both introduction comments intact and in order.');
  const entries = new Map();
  for (const line of lines.slice(first + 1, last)) {
    const match = line.match(
      /^- \[([\p{L}\p{M}\p{N} .’'_-]{1,60})\]\(https:\/\/github\.com\/([a-z0-9-]{1,39})\) — ([^<>@\[\]\x00-\x1f]{3,160})$/iu,
    );
    if (!match || !match[1].trim() || !match[3].trim() || /https?:|\d[\d -]{7,}\d/i.test(match[3]))
      throw new Error(
        'Copy the example from practice/README.md and use a short public introduction without contact details.',
      );
    const login = match[2].toLowerCase();
    if (entries.has(login)) throw new Error('Only one introduction per GitHub username is allowed.');
    entries.set(login, line);
  }
  return { entries, rest: [...lines.slice(0, first), ...lines.slice(last + 1)].join('\n') };
}

export function verifyIntro(base, head, author, title, files) {
  const after = introductions(head);
  if (!base.includes(start)) return; // Initial installation of the introduction section.
  const before = introductions(base);
  const tagged = /\[task:hello-lab\]/i.test(title);
  const login = author.toLowerCase();
  const keys = new Set([...before.entries.keys(), ...after.entries.keys()]);
  const changed = [...keys].filter((key) => before.entries.get(key) !== after.entries.get(key));
  if (!changed.length && !tagged) return;
  if (!tagged || (title.match(/\[task:/gi) ?? []).length !== 1)
    throw new Error('Include only [task:hello-lab] in your PR title.');
  if (changed.length !== 1 || changed[0] !== login || !after.entries.has(login))
    throw new Error('Change only your own introduction. Your link must match your GitHub login.');
  if (before.rest !== after.rest || files.length !== 1 || files[0] !== 'README.md')
    throw new Error('An introduction PR should change only your line in the root README.md.');
  const otherLines = (entries) => [...entries.keys()].filter((key) => key !== login).join(',');
  if (otherLines(before.entries) !== otherLines(after.entries)) throw new Error('Keep other introductions in place.');
}
