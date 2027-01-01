# Configuration

Set these options under `with` in the workflow step that runs the action. If you haven't added the action yet, start with the [quick start](../README.md#quick-start).

## Choose an AI provider

| Input | Required | Description |
| --- | --- | --- |
| `github-token` | Yes | Token used to read the pull request and publish the result |
| `provider` | Yes | `openai` or `azure-openai` |
| `openai-api-key` | Yes | API key for the provider you chose, including Azure |
| `openai-model` | Yes | Model name, or deployment name on Azure |
| `openai-base-url` | No | Address of an OpenAI-compatible API. Used only with `openai` |
| `azure-endpoint` | Azure only | Your Azure OpenAI endpoint |
| `azure-openai-api-version` | Azure only | Azure OpenAI API version |

### Choose a model

Use any model that supports the Chat Completions API. OpenAI's [model list](https://developers.openai.com/api/docs/models) shows what's available, and its [deprecations page](https://developers.openai.com/api/docs/deprecations) shows which models are being retired.

Reasoning models, such as `gpt-6-luna`, think before they write, and that thinking counts toward `max-tokens`. The default of `1000` can run out before any text appears. OpenAI [recommends starting with at least 25,000](https://developers.openai.com/api/docs/guides/reasoning).

```yaml
openai-model: gpt-6-luna
max-tokens: 25000
```

The action adapts to the settings a model accepts. If a model rejects `temperature`, the action tries again without it.

### OpenAI-compatible services

Keep `provider: openai` and point `openai-base-url` at the service.

```yaml
- uses: tvcsantos/ai-pr-description@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    provider: openai
    openai-api-key: ${{ secrets.AI_API_KEY }}
    openai-model: your-model
    openai-base-url: https://ai.example.com/v1
```

### Azure OpenAI

```yaml
- uses: tvcsantos/ai-pr-description@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    provider: azure-openai
    openai-api-key: ${{ secrets.AZURE_OPENAI_API_KEY }}
    openai-model: your-deployment-name
    azure-endpoint: https://your-resource.openai.azure.com
    azure-openai-api-version: ${{ vars.AZURE_OPENAI_API_VERSION }}
```

## Choose where the result goes

| Input | Default | Description |
| --- | --- | --- |
| `output-mode` | `description` | `description` fills in the pull request description. `comment` leaves it alone and posts a comment |
| `overwrite-description` | `false` | Set to `true` to replace an existing description on every run. Applies only to `description` mode |
| `comment-mode` | `update` | `update` edits the action's earlier comment. `create` posts a new one each run. Applies only to `comment` mode |

### Publish as a comment

```yaml
- uses: tvcsantos/ai-pr-description@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    provider: openai
    openai-api-key: ${{ secrets.OPENAI_API_KEY }}
    openai-model: ${{ vars.OPENAI_MODEL }}
    max-tokens: 25000
    output-mode: comment
```

To update the same comment reliably, use the same token identity for every run. If several workflows comment on the same pull request, give them a shared `concurrency` group.

## Choose when it runs

| Input | Default | Description |
| --- | --- | --- |
| `allowed-users` | Everyone | Comma-separated GitHub usernames. The action runs only for pull requests opened by these people |
| `pull-request-id` | Detected from the event | Pull request number, for workflows that aren't started by a pull request |

## Adjust the writing

| Input | Default | Description |
| --- | --- | --- |
| `completion-prompt` | Built in | Instructions for writing the description. The changes are added after this text |
| `sample-prompt` | Built in | Example request that shows the model what it will receive |
| `sample-response` | Built in | Example description that shows the style you want |
| `max-tokens` | `1000` | Maximum tokens the model can generate, including any [reasoning](#choose-a-model) |
| `temperature` | `0.6` | From `0` to `2`. Lower values give more predictable writing. Left out when the model doesn't accept it |

Set `sample-prompt` and `sample-response` together so that the example makes sense. You can read the built-in text in [`src/ai/prompting.ts`](../src/ai/prompting.ts).

## What is sent to the provider

The action sends the pull request title, file names and text changes to the provider you configure. The instructions and changes are limited to 32,000 characters, and at most 300 files are read. When a pull request goes over either limit, the description covers only the changes that fit.

The generated description also appears in the workflow log.
