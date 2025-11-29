import type { ChatCompletionMessageParam, ChatCompletionMessageToolCall } from 'openai/resources/chat/completions';

/**
 * Respuesta de completación de chat
 */
export interface ChatCompletionResponse {
  choices: Array<{
    message: {
      role: string;
      content: string | null;
      tool_calls?: ChatCompletionMessageToolCall[];
    };
  }>;
}

/**
 * Opciones para crear una completación de chat
 */
export interface ChatCompletionOptions {
  model: string;
  messages: ChatCompletionMessageParam[];
  tools?: unknown[];
  tool_choice?: 'auto' | 'none' | { type: 'function'; function: { name: string } };
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
}

/**
 * Interfaz para clientes de IA
 */
export interface AIClient {
  /**
   * Crea una completación de chat
   */
  createChatCompletion(options: ChatCompletionOptions): Promise<ChatCompletionResponse>;
}

