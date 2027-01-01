import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import type { ChatCompletionRequest } from '../src/ai/provider.js'

type Response = {
  choices: { message: { content?: string | null }; finish_reason?: string }[]
}
const create =
  jest.fn<
    (request: {
      model: string
      messages: ChatCompletionRequest['messages']
      max_tokens?: number
      max_completion_tokens?: number
      temperature?: number
    }) => Promise<Response>
  >()
const OpenAI = jest.fn(function (options: {
  apiKey: string
  baseURL?: string
}) {
  return { chat: { completions: { create } } }
})
const AzureOpenAI = jest.fn(function (options: {
  apiKey: string
  endpoint: string
  apiVersion: string
}) {
  return { chat: { completions: { create } } }
})
jest.unstable_mockModule('openai', () => ({ OpenAI, AzureOpenAI }))
const info = jest.fn()
jest.unstable_mockModule('@actions/core', () => ({ info }))
const { createAIProvider, aiProviderConfigurationSchema } =
  await import('../src/ai/provider-factory.js')

const request: ChatCompletionRequest = {
  model: 'model',
  messages: [{ role: 'user', content: 'Describe this diff' }],
  maxTokens: 100,
  temperature: 0.6
}

function apiError(
  message: string,
  details: { status?: number; param?: string; code?: string } = {}
) {
  return Object.assign(new Error(message), { status: 400, ...details })
}

const maxTokensRejected = apiError(
  "Unsupported parameter: 'max_tokens' is not supported with this model. Use 'max_completion_tokens' instead.",
  { param: 'max_tokens', code: 'unsupported_parameter' }
)
const temperatureRejected = apiError(
  "Unsupported value: 'temperature' does not support 0.6 with this model. Only the default (1) value is supported.",
  { param: 'temperature', code: 'unsupported_value' }
)

describe('AI providers', () => {
  beforeEach(() => {
    create.mockReset()
    create.mockResolvedValue({
      choices: [{ message: { content: 'Description' } }]
    })
  })

  it('selects OpenAI explicitly even with Azure settings present', () => {
    createAIProvider(
      aiProviderConfigurationSchema.parse({
        provider: 'openai',
        apiKey: 'key',
        endpoint: 'https://example.com',
        apiVersion: 'version'
      })
    )
    expect(OpenAI).toHaveBeenCalledWith({
      apiKey: 'key',
      baseURL: undefined
    })
    expect(AzureOpenAI).not.toHaveBeenCalled()
  })

  it('configures Azure from its specific settings', () => {
    createAIProvider({
      provider: 'azure-openai',
      apiKey: 'key',
      endpoint: 'https://example.com',
      apiVersion: 'version'
    })
    expect(AzureOpenAI).toHaveBeenCalledWith({
      apiKey: 'key',
      endpoint: 'https://example.com',
      apiVersion: 'version'
    })
    expect(OpenAI).not.toHaveBeenCalled()
  })

  it('uses an already parsed configuration without parsing again', () => {
    const configuration = aiProviderConfigurationSchema.parse({
      provider: 'openai',
      apiKey: 'key',
      baseURL: 'https://api.example.com/v1'
    })
    const parse = jest.spyOn(aiProviderConfigurationSchema, 'parse')
    try {
      createAIProvider(configuration)
      expect(parse).not.toHaveBeenCalled()
      expect(OpenAI).toHaveBeenCalledWith({
        apiKey: 'key',
        baseURL: 'https://api.example.com/v1'
      })
    } finally {
      parse.mockRestore()
    }
  })

  it.each([
    {},
    { provider: 'unknown', apiKey: 'key' },
    { provider: 'openai', apiKey: '' },
    {
      provider: 'azure-openai',
      apiKey: 'key',
      endpoint: 'invalid',
      apiVersion: 'version'
    },
    {
      provider: 'azure-openai',
      apiKey: 'key',
      endpoint: 'https://example.com',
      apiVersion: ''
    }
  ])(
    'rejects invalid configuration before constructing a client: %j',
    (config) => {
      expect(() => aiProviderConfigurationSchema.parse(config)).toThrow()
      expect(OpenAI).not.toHaveBeenCalled()
      expect(AzureOpenAI).not.toHaveBeenCalled()
    }
  )

  describe.each([
    { provider: 'openai', limit: 'max_completion_tokens' },
    {
      provider: 'openai',
      baseURL: 'https://ai.example.com/v1',
      limit: 'max_tokens'
    },
    { provider: 'azure-openai', limit: 'max_tokens' }
  ])('$provider adapter (base URL: $baseURL)', (settings) => {
    const { provider, baseURL, limit } = settings
    const otherLimit =
      limit === 'max_tokens' ? 'max_completion_tokens' : 'max_tokens'
    const base = { model: request.model, messages: request.messages }

    function adapter() {
      return createAIProvider(
        aiProviderConfigurationSchema.parse({
          provider,
          apiKey: 'key',
          baseURL,
          endpoint: 'https://example.com',
          apiVersion: 'version'
        })
      )
    }

    it('maps the neutral request to SDK parameters', async () => {
      await expect(adapter().generateChatCompletion(request)).resolves.toBe(
        'Description'
      )
      expect(create).toHaveBeenCalledWith({
        ...base,
        [limit]: 100,
        temperature: 0.6
      })
      expect(create).toHaveBeenCalledTimes(1)
    })

    it('switches the token limit name when the first is not recognized', async () => {
      create.mockRejectedValueOnce(
        apiError(`Unrecognized request argument supplied: ${limit}`)
      )
      await expect(adapter().generateChatCompletion(request)).resolves.toBe(
        'Description'
      )
      expect(create).toHaveBeenCalledTimes(2)
      expect(create).toHaveBeenLastCalledWith({
        ...base,
        [otherLimit]: 100,
        temperature: 0.6
      })
    })

    it('omits the temperature when the model rejects it', async () => {
      create.mockRejectedValueOnce(temperatureRejected)
      await expect(adapter().generateChatCompletion(request)).resolves.toBe(
        'Description'
      )
      expect(create).toHaveBeenCalledTimes(2)
      expect(create).toHaveBeenLastCalledWith({ ...base, [limit]: 100 })
    })

    it('stops when neither token limit name is accepted', async () => {
      const error = apiError(
        'Unsupported parameters: max_tokens, max_completion_tokens'
      )
      create.mockRejectedValue(error)
      await expect(adapter().generateChatCompletion(request)).rejects.toBe(
        error
      )
      expect(create).toHaveBeenCalledTimes(2)
    })

    it.each([
      apiError(`${limit} is too large`, {
        param: limit,
        code: 'invalid_value'
      }),
      apiError(`Unsupported parameter: ${limit}`, { status: 500 }),
      apiError("Unsupported parameter: 'messages'", { param: 'messages' })
    ])('does not retry other failures: %s', async (error) => {
      create.mockRejectedValue(error)
      await expect(adapter().generateChatCompletion(request)).rejects.toBe(
        error
      )
      expect(create).toHaveBeenCalledTimes(1)
    })

    it('does not retry failures that are not errors', async () => {
      create.mockRejectedValue('offline')
      await expect(adapter().generateChatCompletion(request)).rejects.toBe(
        'offline'
      )
      expect(create).toHaveBeenCalledTimes(1)
    })

    it.each([null, ''])(
      'explains when the limit is spent before any text: %j',
      async (content) => {
        create.mockResolvedValue({
          choices: [{ message: { content }, finish_reason: 'length' }]
        })
        await expect(adapter().generateChatCompletion(request)).rejects.toThrow(
          'Increase max-tokens'
        )
        expect(create).toHaveBeenCalledTimes(1)
      }
    )

    it('keeps text that was cut off at the limit', async () => {
      create.mockResolvedValue({
        choices: [{ message: { content: 'Partial' }, finish_reason: 'length' }]
      })
      await expect(adapter().generateChatCompletion(request)).resolves.toBe(
        'Partial'
      )
    })

    it.each<Response>([
      { choices: [] },
      { choices: [{ message: { content: null } }] },
      { choices: [{ message: {} }] }
    ])('normalizes missing content to undefined: %j', async (response) => {
      create.mockResolvedValue(response)
      await expect(
        adapter().generateChatCompletion(request)
      ).resolves.toBeUndefined()
    })

    it('leaves blank-content validation to the orchestrator', async () => {
      create.mockResolvedValue({ choices: [{ message: { content: '' } }] })
      await expect(adapter().generateChatCompletion(request)).resolves.toBe('')
    })

    it('propagates SDK errors', async () => {
      create.mockRejectedValue(new Error('API unavailable'))
      await expect(adapter().generateChatCompletion(request)).rejects.toThrow(
        'API unavailable'
      )
    })
  })

  it('adapts to a reasoning model that rejects both settings', async () => {
    create
      .mockRejectedValueOnce(maxTokensRejected)
      .mockRejectedValueOnce(temperatureRejected)
    const provider = createAIProvider({
      provider: 'azure-openai',
      apiKey: 'key',
      endpoint: 'https://example.com',
      apiVersion: 'version'
    })
    await expect(provider.generateChatCompletion(request)).resolves.toBe(
      'Description'
    )
    expect(create).toHaveBeenCalledTimes(3)
    expect(create).toHaveBeenLastCalledWith({
      model: request.model,
      messages: request.messages,
      max_completion_tokens: 100
    })
  })
})
