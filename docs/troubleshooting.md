# Troubleshooting

Start with the log. Open the **Actions** tab in your repository, select the run and expand the step that uses `tvcsantos/ai-pr-description`.

## The run passes but the description doesn't change

Look for one of these messages in the log.

- **Pull request already has a description, skipping.** The action leaves existing text alone, including text from a pull request template. Clear the description and rerun the workflow, or set [`overwrite-description` or `output-mode`](./configuration.md#choose-where-the-result-goes).
- **Pull request author … is not allowed to trigger this action.** Add the author to [`allowed-users`](./configuration.md#choose-when-it-runs).
- **Could not find a pull request ID.** The workflow wasn't started by a pull request. Use the `pull_request` trigger or set [`pull-request-id`](./configuration.md#choose-when-it-runs).

## Permission denied (403)

A `403` from GitHub usually means the token can't write to the pull request. When using `GITHUB_TOKEN`, grant permission in your workflow.

```yaml
permissions:
  contents: read
  pull-requests: write
```

If the error continues, check **Settings > Actions > General > Workflow permissions** for repository or organization restrictions.

## Pull requests from forks fail

GitHub normally gives workflows started from a fork a read-only token and doesn't share your repository secrets with them. The action then has no API key and can't update the pull request.

## The provider rejects the model

Check that `openai-model` matches a model your account can use, or your deployment name on Azure. The model may also have been retired. See [how to choose a model](./configuration.md#choose-a-model).

## The model used all its tokens before writing a description

Reasoning models spend part of `max-tokens` on thinking. Raise the limit, for example to `25000`. See [how to choose a model](./configuration.md#choose-a-model).

## Still stuck?

Search the [existing issues](https://github.com/tvcsantos/ai-pr-description/issues) or open a new one using the [contributing guide](../CONTRIBUTING.md#report-a-bug).
