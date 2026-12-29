# Your first pull request

Start with [Say hello to the Lab](https://contribute.godevelopers.space/community/tasks/hello-lab). You only need a GitHub account and a browser.

1. [Fork the Lab](https://github.com/Hustlers2Developers/contribution-lab/fork). If you already have a fork, open it and select **Sync fork**.
2. Select **main** in your fork. Open the root **README.md**, click the pencil and find **Meet the contributors**. Insert one line between `<!-- intros:start -->` and `<!-- intros:end -->`. Sort by GitHub username. Keep all existing lines.
3. Copy this example. Replace River, YOUR-USERNAME and the sentence with your public name, exact GitHub username and a short introduction.

   ```md
   - [River](https://github.com/YOUR-USERNAME) — I want to learn how to build websites.
   ```

4. Choose **Preview**. Check your link and spelling. Keep contact details, addresses and secrets out of your intro. If you already have a line, edit it instead of adding another.
5. Select **Commit changes** and create a branch named `YOUR-USERNAME-hello-lab`. Replace YOUR-USERNAME with your GitHub login. Choose a verified email connected to GitHub or your GitHub no-reply address. Never put the email in the README.
6. Select **Contribute → Open pull request**. Target `Hustlers2Developers/contribution-lab` on `main`. Use the title `Say hello to the Lab [task:hello-lab]`. Mention that you checked the preview. Request review from @goyalvansh4.

**One task per pull request.** For example, if your GitHub login is `river-dev`, use these branches and titles.

| Task | Branch | PR title |
| --- | --- | --- |
| Introduce yourself | `river-dev-hello-lab` | `Say hello to the Lab [task:hello-lab]` |
| Share a resource | `river-dev-share-link` | `Share a helpful link [task:share-link]` |

Before starting another task, switch back to **main** and choose **Sync fork**. Create the next task’s branch from there. Check **Files changed** before submitting. Only the current task’s file should appear.

If a reviewer asks for changes, edit the existing PR branch. If you already finished this task, pick the next one on your dashboard. A completed task earns XP once per person.

**Verify your work.** Use your own example or solution. An empty file or an unchanged starter fails the PR check. Sign in to the dashboard and choose **Check GitHub** in the task guide. It finds your branch automatically, or you can paste your PR link. The guide only bookmarks your reading position. XP requires the correct files, approval from @goyalvansh4 on your latest commit and a merge into `main`.

**After merge** your line appears in this README. GitHub calculates its Contributors list separately from commits on the default branch. Keep your commit attribution intact. GitHub may take time to update the list.

Sign in to the dashboard with the same GitHub account to see earned XP. You can [create a Contributor Card](https://contribute.godevelopers.space/community/join) later. Public task pull requests appear on the [Lab timeline](https://contribute.godevelopers.space/contribute#timeline). The remaining exercises go in `practice/YOUR-USERNAME/`.

## Learning path

| Level | Tasks in order | Time per task |
| --- | --- | --- |
| 1 · Markdown | Say hello, share a learning link, teach a Git command, make a checklist, write review feedback, explain Git terms | 3–11 min |
| 2 · HTML and CSS | Build a card, style it, add keyboard focus, build a folding FAQ, label a field, wrap tags | 10–18 min |
| 3 · JavaScript | Clean a skill, remove duplicates, test your function, count finished tasks, find the next step, test the finish line | 18–30 min |

Use [the guides](https://contribute.godevelopers.space/community/tasks) for the exact filename, checks and title for each exercise. Start the card before its styling exercises. Finish the skills list before its test. For code files run `npm run check` in a local copy with Node 20 or newer before submission. GitHub Actions checks your pull request too.

## For maintainers

For introductions verify the README link matches the PR author. For other tasks verify the file path matches the author, check that the solution is original and matches the guide, and confirm that only one task tag appears. Practice is for Community XP. Member access requires a separate claimed Member issue.

The dashboard reads [tasks.json](tasks.json) from main. Keep slugs stable for existing rewards. Review checks, code examples and XP before merging a catalogue change. Run `npm run check` locally.
