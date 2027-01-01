import { AzureOpenAI } from 'openai'
import { createChatCompletion } from './chat-completion.js'
import type { AIProvider, ChatCompletionRequest } from './provider.js'

export class AzureOpenAIProvider implements AIProvider {
  private readonly client: AzureOpenAI

  constructor(apiKey: string, endpoint: string, apiVersion: string) {
    this.client = new AzureOpenAI({
      apiKey,
      endpoint,
      apiVersion
    })
  }

  async generateChatCompletion(
    request: ChatCompletionRequest
  ): Promise<string | undefined> {
    // Older Azure API versions only recognize max_tokens
    return createChatCompletion(this.client, request, 'max_tokens')
  }
}
