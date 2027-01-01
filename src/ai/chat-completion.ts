import * as core from '@actions/core'
import type { OpenAI } from 'openai'
import type { ChatCompletionRequest } from './provider.js'

export type TokenLimitParameter = 'max_tokens' | 'max_completion_tokens'

const UNSUPPORTED_MESSAGE =
  /unsupported|not support|unrecognized|unknown|unexpected|not permitted|not allowed/i

/**
 * Whether the API refused the request because the model or service does not
 * accept the parameter, as opposed to, for example, an out-of-range value.
 */
function isParameterUnsupported(error: unknown, parameter: string): boolean {
  if (!(error instanceof Error)) {
    return false
  }
  const { status, param, code } = error as Error & {
    status?: number
    param?: string | null
    code?: string | null
  }
  if (status !== 400 && status !== 422) {
    return false
  }
  const namesParameter = param
    ? param === parameter
    : new RegExp(`\\b${parameter}\\b`).test(error.message)
  return (
    namesParameter &&
    (code === 'unsupported_parameter' ||
      code === 'unsupported_value' ||
      UNSUPPORTED_MESSAGE.test(error.message))
  )
}

/**
 * Requests a chat completion, adapting to what the model accepts: the token
 * limit has two names, and reasoning models can reject a custom temperature.
 * Each adjustment is made at most once.
 */
export async function createChatCompletion(
  client: OpenAI,
  request: ChatCompletionRequest,
  preferredTokenLimit: TokenLimitParameter
): Promise<string | undefined> {
  let tokenLimit = preferredTokenLimit
  let sendTemperature = true

  for (;;) {
    try {
      const response = await client.chat.completions.create({
        model: request.model,
        messages: request.messages,
        [tokenLimit]: request.maxTokens,
        ...(sendTemperature ? { temperature: request.temperature } : {})
      })
      const choice = response.choices[0]
      if (choice?.finish_reason === 'length' && !choice.message.content) {
        throw new Error(
          `The model used all ${request.maxTokens} tokens before writing a description. Increase max-tokens.`
        )
      }
      return choice?.message.content ?? undefined
    } catch (error) {
      if (
        tokenLimit === preferredTokenLimit &&
        isParameterUnsupported(error, tokenLimit)
      ) {
        tokenLimit =
          tokenLimit === 'max_tokens' ? 'max_completion_tokens' : 'max_tokens'
        core.info(`Retrying with ${tokenLimit} for model ${request.model}`)
      } else if (
        sendTemperature &&
        isParameterUnsupported(error, 'temperature')
      ) {
        sendTemperature = false
        core.info(
          `Model ${request.model} does not accept the temperature setting, retrying without it`
        )
      } else {
        throw error
      }
    }
  }
}
