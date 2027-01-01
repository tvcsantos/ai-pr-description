![AI PR Description banner: a green chip writing a pull request description](docs/assets/banner.svg)

<p align="center">
  <a href="https://github.com/tvcsantos/ai-pr-description/actions/workflows/ci-check-dist.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/tvcsantos/ai-pr-description/ci-check-dist.yml?branch=main&amp;label=build"></a>
  <a href="https://github.com/tvcsantos/ai-pr-description/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/tvcsantos/ai-pr-description"></a>
  <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/github/license/tvcsantos/ai-pr-description"></a>
</p>

# AI PR Description

AI PR Description is a GitHub Action that drafts your pull request descriptions, so reviewers know why a change matters before they read the code.

## Motivation

You've spent the afternoon on a change and it finally works. You open a pull request, and there's the empty description box. You type “fixes stuff”, promise yourself you'll come back to it and move on.

Now someone else has to play detective. Your reviewer pieces together the purpose from the code and asks questions you could have answered in two sentences. Months later, a teammate tracing a bug lands on the same page and finds nothing. Whether it was a one-line fix, a routine upgrade or a week-long feature, the reasoning left with you.

AI PR Description gives every pull request a starting point. It reads the title and the changes, then writes a first draft about what the change is for. You correct a draft instead of facing a blank box, and everyone who comes later has somewhere to start.

## Key features

- **Give reviewers the story first.** Open a pull request with an empty description and a draft appears in its place. A teammate picking up your login fix can read what it's for before opening a single file.
- **Keep the words you wrote.** If you've already explained a tricky database change, your description stays as it is unless you choose to replace it.
- **Get a second version beside your own.** Have the draft posted as a comment when your team likes to write its own descriptions but wants a summary to compare.
- **Make it sound like your team.** Share an example of a description you like, such as one that always ends with testing notes, and new drafts can follow its lead.
- **Use the AI service you already have.** Connect OpenAI, Azure OpenAI or a compatible service, so a company with an approved provider can stick with it.

## Quick start

Get your first AI-written description on a real pull request. You'll need a GitHub repository where you can change the settings and an [OpenAI API key](https://platform.openai.com/api-keys). OpenAI bills you directly for usage.

The action sends the pull request title and code changes to your AI provider, so check that you're allowed to share them.

1. In your repository, open **Settings > Secrets and variables > Actions**. On the **Secrets** tab, select **New repository secret**. Name it `OPENAI_API_KEY` and paste in your key.
2. On the **Variables** tab, select **New repository variable**. Name it `OPENAI_MODEL` and enter `gpt-6-luna`, OpenAI's low-cost model. You can [choose another model](./docs/configuration.md#choose-a-model) later.
3. On a new branch, create `.github/workflows/pr-description.yml` with this content.

   ```yaml
   name: Autofill PR description

   on: pull_request

   permissions:
     contents: read
     pull-requests: write

   concurrency:
     group: ai-pr-description-${{ github.event.pull_request.number }}
     cancel-in-progress: false

   jobs:
     ai-pr-description:
       runs-on: ubuntu-latest
       steps:
         - uses: tvcsantos/ai-pr-description@v1
           with:
             github-token: ${{ secrets.GITHUB_TOKEN }}
             provider: openai
             openai-api-key: ${{ secrets.OPENAI_API_KEY }}
             openai-model: ${{ vars.OPENAI_MODEL }}
             max-tokens: 25000
   ```

   The `max-tokens` line sets an upper limit on what each run can generate. This model uses part of it to think before writing.

4. Commit the file, push the branch and open a pull request. Leave the description empty, clearing any text GitHub filled in for you.

When the **Autofill PR description** check finishes, refresh the page. You should see a description of the workflow you just added. Edit it as you like, then merge the pull request to use the action on future ones.

From here, you can:

- [Connect Azure OpenAI or another compatible service](./docs/configuration.md#choose-an-ai-provider)
- [Post the draft as a comment or replace existing descriptions](./docs/configuration.md#choose-where-the-result-goes)
- [Adjust the writing style](./docs/configuration.md#adjust-the-writing)
- [Fix a run that didn't work](./docs/troubleshooting.md)

## Development

You'll need Git and Node.js 24 or later. The exact version used in CI is in `.node-version`.

### Set up the project

```sh
git clone https://github.com/tvcsantos/ai-pr-description.git
cd ai-pr-description
npm ci
```

### Test and build

```sh
npm run typecheck
npm test
npm run bundle
```

Jest should report that every test suite passed. The last command formats the code and rebuilds `dist/index.js`, which is the file GitHub runs. Commit any changes in `dist/` along with your source changes, because CI checks that they match.

### Try your changes

The action needs a real pull request to work on. Push your branch to your fork, then point a test repository's workflow at it.

```yaml
- uses: YOUR-USERNAME/ai-pr-description@your-branch
```

Keep the same `with` settings as in the quick start. See the [contributing guide](./CONTRIBUTING.md#submit-a-pull-request) for commit messages and pull requests.

## Contributing

Thanks for helping improve AI PR Description! Before you get started, take a look at our [contributing guide](./CONTRIBUTING.md) and [Code of Conduct](./CODE_OF_CONDUCT.md).

## Project origins

This project started as a fork of Dimitris Platis's [`platisd/openai-pr-description`](https://github.com/platisd/openai-pr-description) and has since been substantially adapted. It is maintained independently and may differ from the original project.

## License

AI PR Description is available under the [MIT License](./LICENSE).
