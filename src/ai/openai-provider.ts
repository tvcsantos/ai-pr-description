import { OpenAI } from 'openai'
import {
  createChatCompletion,
  type TokenLimitParameter
} from './chat-completion.js'
import type { AIProvider, ChatCompletionRequest } from './provider.js'

export class OpenAIProvider implements AIProvider {
  private readonly client: OpenAI
  private readonly tokenLimit: TokenLimitParameter

  constructor(apiKey: string, baseURL?: string) {
    this.client = new OpenAI({ apiKey, baseURL })
    // OpenAI deprecated max_tokens, but compatible services may only know it
    this.tokenLimit = baseURL ? 'max_tokens' : 'max_completion_tokens'
  }

  async generateChatCompletion(
    request: ChatCompletionRequest
  ): Promise<string | undefined> {
    return createChatCompletion(this.client, request, this.tokenLimit)
  }
}
