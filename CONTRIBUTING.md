# Contributing

Thanks for helping improve AI PR Description. Please read our [Code of Conduct](./CODE_OF_CONDUCT.md) before participating. To report a conduct concern privately, follow the [reporting instructions](./CODE_OF_CONDUCT.md#reporting-an-issue).

## Ask a question

Check the [configuration](./docs/configuration.md) and [troubleshooting](./docs/troubleshooting.md) guides first. If you're still stuck, [open an issue](https://github.com/tvcsantos/ai-pr-description/issues) describing what you're trying to do and what you've tried.

## Report a bug

Search [existing issues](https://github.com/tvcsantos/ai-pr-description/issues) first. If you find a match, add any new details there. Otherwise, open an issue with the following information.

- The action version, AI provider and model
- The workflow step that runs the action, with credentials removed
- What you expected and what happened instead
- Relevant lines from the workflow log. The log includes the generated description, so remove anything private.

We need steps we can reproduce before we can work on a fix.

## Suggest a feature

Describe the task you're trying to complete, how you handle it today and where that approach falls short. A concrete example of the proposed behavior helps others evaluate the idea.

For changes that affect existing users or the action's inputs, discuss the approach in an issue before starting work. Small fixes and documentation edits can go straight to a pull request.

## Submit a pull request

1. Fork the repository if you need write access. Clone your fork and create a branch from `main`.
2. Follow the [development instructions](./README.md#development) to set up your environment.
3. Keep the change focused and update the documentation when behavior changes. Code changes need tests, unless a maintainer agrees that testing isn't practical.
4. Run the checks listed in the README. If you changed the source or its dependencies, commit the rebuilt `dist/` folder too. CI fails when it's out of date. For documentation edits, preview the rendered Markdown and check the links.
5. Write commit messages in the [Conventional Commits](https://www.conventionalcommits.org/) format, such as `fix: handle empty responses` or `docs: clarify Azure setup`. The release workflow uses them to choose the next version and update the [changelog](./CHANGELOG.md), so you don't need to edit either one.
6. Open a pull request explaining the problem, your solution and how you verified it. Link related issues with `Fixes: #123` and mention any checks you couldn't run.

Maintainers usually wait for checks to pass before reviewing. If a reviewer asks for changes, push updates to the same branch and explain how to verify the revised behavior.

## What happens next

Accepted changes are merged into `main` and ship with the next release. If we decide not to accept a change, we'll explain why. Issues and pull requests with no activity for 30 days may be closed. Reply on the original one if you'd like to pick it up again.

See the [maintainer guide](./docs/maintaining.md) for how we label issues and review pull requests.

## Attribution

Parts of this guide and the maintainer guide were adapted from [weallcontribute](https://www.npmjs.com/package/weallcontribute).
