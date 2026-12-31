const form = document.querySelector('#signup-form');
const list = document.querySelector('#members');
const count = document.querySelector('#member-count');

function memberItem(member) {
  const item = document.createElement('li');
  item.className = 'member';

  const name = document.createElement('strong');
  name.textContent = member.name;
  const handle = document.createElement('span');
  handle.className = 'muted';
  handle.textContent = `@${member.username}`;

  const skills = document.createElement('div');
  skills.className = 'skills';
  for (const skill of member.skills) {
    const tag = document.createElement('span');
    tag.className = 'skill';
    tag.textContent = skill;
    skills.append(tag);
  }

  const initials = document.createElement('span');
  initials.className = 'initials';
  initials.setAttribute('aria-hidden', 'true');
  initials.textContent = member.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join('')
    .toUpperCase();
  const details = document.createElement('div');
  details.append(name, handle);
  if (skills.childElementCount) details.append(skills);
  item.append(initials, details);
  const joined = document.createElement('small');
  joined.className = 'muted';
  joined.textContent = `Joined ${new Date(member.joinedAt).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })}`;
  details.append(joined);
  return item;
}

const submit = form.querySelector('button');
const status = document.querySelector('#signup-status');
const listStatus = document.querySelector('#list-status');
const retry = document.querySelector('#retry');
let loading;
let saving = false;
let cooldown = 0;

function feedback(message, state = '') {
  status.dataset.state = state;
  status.textContent = message;
}

function updateSubmit() {
  submit.disabled = saving || !navigator.onLine || cooldown > Date.now();
  submit.textContent = saving ? 'Creating profile…' : !navigator.onLine ? 'Reconnect to join' : 'Create profile';
}

function showErrors(errors = {}) {
  let first;
  for (const input of form.querySelectorAll('input')) {
    const id = input.name + '-error';
    document.getElementById(id)?.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    if (!Object.hasOwn(errors, input.name)) continue;
    const hint = document.createElement('small');
    hint.className = 'field-error';
    hint.id = id;
    hint.textContent = errors[input.name];
    input.after(hint);
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', id);
    first ??= input;
  }
  first?.focus();
  return Boolean(first);
}

async function loadMembers() {
  loading?.abort();
  const request = new AbortController();
  loading = request;
  retry.hidden = true;
  listStatus.textContent = list.children.length ? 'Updating members…' : 'Loading members…';
  const timeout = setTimeout(() => request.abort(), 12000);
  try {
    const response = await fetch('/api/members', { signal: request.signal });
    if (!response.ok) throw new Error();
    const { members } = await response.json();
    if (loading !== request) return;
    list.replaceChildren(...members.map(memberItem));
    count.textContent = `${members.length} ${members.length === 1 ? 'member' : 'members'}`;
    if (members.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'muted';
      empty.textContent = 'No members yet. Be the first to join the circle!';
      list.replaceChildren(empty);
    }
    listStatus.textContent = '';
  } catch {
    if (loading !== request) return;
    listStatus.textContent = navigator.onLine
      ? 'Couldn’t update the member list.'
      : 'Offline. We’ll refresh the list when you reconnect.';
    retry.hidden = !navigator.onLine;
  } finally {
    clearTimeout(timeout);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (saving || !navigator.onLine || cooldown > Date.now()) return;
  const data = new FormData(form);
  const payload = {
    name: data.get('name'),
    email: data.get('email'),
    username: data.get('username'),
    password: data.get('password'),
    skills: String(data.get('skills') ?? '')
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean),
  };

  saving = true;
  updateSubmit();
  showErrors();
  for (const input of form.querySelectorAll('input')) input.readOnly = true;
  feedback('');
  const slow = setTimeout(() => feedback('Still saving. Keep this tab open.'), 2500);
  const request = new AbortController();
  const timeout = setTimeout(() => request.abort(), 20000);
  try {
    const response = await fetch('/api/signup', {
      method: 'POST',
      signal: request.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await response.json();
    if (response.status === 429) {
      const wait = Number(response.headers.get('Retry-After')) || 60;
      cooldown = Date.now() + wait * 1000;
      feedback(`${body.error} Try again in ${wait} seconds.`, 'error');
      setTimeout(() => {
        updateSubmit();
        if (!submit.disabled) feedback('You can try again now.');
      }, wait * 1000);
      return;
    }
    if (!response.ok) {
      const fields = showErrors(body.errors);
      feedback(fields ? 'Check the highlighted fields and try again.' : body.error, 'error');
      return;
    }
    form.reset();
    feedback(`Welcome, @${body.member.username}. Your profile is ready.`, 'ok');
    void loadMembers();
  } catch {
    feedback('Couldn’t confirm signup. Check the member list before trying again.', 'error');
    if (navigator.onLine) void loadMembers();
  } finally {
    clearTimeout(slow);
    clearTimeout(timeout);
    for (const input of form.querySelectorAll('input')) input.readOnly = false;
    saving = false;
    updateSubmit();
  }
});

retry.addEventListener('click', loadMembers);
window.addEventListener('online', () => {
  updateSubmit();
  void loadMembers();
});
window.addEventListener('offline', () => {
  updateSubmit();
  loading?.abort();
  retry.hidden = true;
  listStatus.textContent = 'Offline. We’ll refresh the list when you reconnect.';
});
updateSubmit();
void loadMembers();
