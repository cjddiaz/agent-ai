import OpenAI from 'openai';
import type { AIClient, ChatCompletionOptions, ChatCompletionResponse } from '../interfaces/ai-client.interface.js';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

/**
 * Cliente para OpenAI API
 */
export class OpenAIClient implements AIClient {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({
      apiKey,
    });
  }

  async createChatCompletion(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const response = await this.client.chat.completions.create({
      model: options.model,
      messages: options.messages as ChatCompletionMessageParam[],
      tools: options.tools as any,
      tool_choice: options.tool_choice as any,
      temperature: options.temperature,
      top_p: options.top_p,
      max_tokens: options.max_tokens,
    });

    return response as ChatCompletionResponse;
  }
}

