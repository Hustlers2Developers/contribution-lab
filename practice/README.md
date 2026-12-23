# Practice in your own folder

Start with [Say hello to the Lab](https://contribute.godevelopers.space/community/tasks/hello-lab). You only need a GitHub account and a browser for the first three exercises. No application or issue claim is needed.

1. [Fork this repository](https://github.com/Hustlers2Developers/contribution-lab/fork). If you have a fork already, sync its main branch.
2. Open your fork and choose **Add file → Create new file**. Enter `practice/YOUR-GITHUB-USERNAME/hello.md` using your actual GitHub username.
3. Write a heading and one sentence about what you want to learn. Keep private details out of this public repository.
4. Select **Preview**, then **Commit changes**. Create a new branch, for example `practice/hello-lab`.
5. Open a pull request to this repository’s main branch. Use the title `Say hello to the Lab [task:hello-lab]`. Mention what you checked. Use one task per pull request.

Create your [Contributor Card](https://contribute.godevelopers.space/community/join) before the merge so your XP goes to the right account. The dashboard awards XP once per task after a maintainer merges your work.

## Learning path

| Level | Tasks in order | Time per task |
| --- | --- | --- |
| 1 · Markdown | Say hello, share a learning link, teach a Git command | 3–8 min |
| 2 · HTML and CSS | Build a card, style it, add keyboard focus | 10–15 min |
| 3 · JavaScript | Clean a skill, remove duplicates, test your function | 18–25 min |

Use [the guides](https://contribute.godevelopers.space/community/tasks) for the exact filename, checks and title for each exercise. Start the card before its styling exercises. Finish the skills list before its test. For code files run `npm run check` in a local copy with Node 20 or newer before submission. GitHub Actions checks your pull request too.

## For maintainers

Review the file path against the author's GitHub username, check that the solution is original and matches the guide, and confirm that only one task tag appears. Practice is for Community XP. Member access requires a separate claimed Member issue.

The dashboard reads [tasks.json](tasks.json) from main. Keep slugs stable for existing rewards. Review checks, code examples and XP before merging a catalogue change. Run `npm run check` locally.
