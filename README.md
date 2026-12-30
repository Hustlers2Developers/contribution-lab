# DevCircle — the Hustlers2Developers contribution lab

A small, real web app — sign up, browse members — that you improve one pull request at a time.
Ship one reviewed, merged, verified pull request here and you earn **Member** access on GoDevelopers.

**First time here?** Add one introduction to this README in about three minutes. [Follow the steps](practice/README.md) or [open the dashboard guide](https://contribute.godevelopers.space/community/tasks/hello-lab). No application or installation needed.

## Meet the contributors

Add one line between the two comments, in alphabetical order by GitHub username. Use a public name and one thing you want to learn. Copy the example from the [guide](practice/README.md).

<!-- intros:start -->
- [Himshreya Mondal](https://github.com/himshreyamondal-code) — I want to learn how to build websites.
<!-- intros:end -->

## Two ways to contribute

| | **Member path** | **Community tasks** |
|---|---|---|
| What | Issues labelled `contribute-task` | Issues labelled `community-task`, plus repeatable tasks, all at [/community/tasks](https://contribute.godevelopers.space/community/tasks) |
| Access | Apply, get approved, claim one issue | Anyone: fork and open a PR |
| PR | Branch `<username>-task-<issue>`, description `Closes #<issue>` | Description `Closes #<issue>` (repeatable tasks: title contains `[task:<slug>]`) |
| Reward | Verified proof → **Member** invitation | XP, badges and the leaderboard on your Contributor Card |

You don't have to become a Member to contribute, and Members can pick community tasks too.
Your public profile lives in [`contributors/`](contributors/README.md).

## Run it

Needs **Node.js 20+**. There are no dependencies to install.

```bash
git clone https://github.com/Hustlers2Developers/contribution-lab.git
cd contribution-lab
npm start          # http://localhost:3000
npm test           # runs every test once
npm run dev        # restarts on file changes
npm run check      # formatting + tests + profile checks (what CI runs)
npm run format     # fix formatting
```

## What's inside

```
src/
  server.js       starts the HTTP server (npm start)
  app.js          routes: /api/health, /api/members, /api/signup + static files
  validation.js   input validation, one function per field
  password.js     scrypt password hashing
  store.js        in-memory member store (resets on restart)
  http.js         JSON request/response helpers
public/           the frontend: index.html, app.js, styles.css (no framework)
test/             node:test suites — run with npm test
```

## API

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | `{ status: "ok", members }` |
| `GET` | `/api/members` | `{ members: [...] }`, newest first. Never includes emails or password hashes. |
| `POST` | `/api/signup` | Body `{ name, email, username, password, skills? }` → `201 { member }`, `422 { errors }`, `409` if email/username taken |

Send signup data as an `application/json` object up to 16 KiB. The server returns `400` for malformed JSON, `413` for oversized data and `415` for other media types. A `429` response includes `Retry-After` in seconds. Check the member list before resubmitting if a response is lost.

The demo allows 12 signup attempts per minute per socket address and up to four concurrent password hashes. The limits and members reset on restart. For a shared deployment, enforce per-client limits at the trusted proxy and use shared storage with unique email and username indexes.

## Ground rules

- Start each task on a fresh branch from synced `main`. Use your GitHub login and task slug, for example `river-dev-hello-lab`. Keep review fixes on the same branch.
- For your first contribution, edit only your own line and use `[task:hello-lab]` in the PR title.
- For a Member task, claim one issue in your workspace. Use a branch named `<username>-task-<issue-number>` and include `Closes #<issue-number>` in the PR description.
- Test code changes. Check the Markdown preview for an introduction.
- Request review from @goyalvansh4. See [CONTRIBUTING.md](CONTRIBUTING.md) for the review process.
