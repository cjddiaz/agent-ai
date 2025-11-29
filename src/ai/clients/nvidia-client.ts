import type { AIClient, ChatCompletionOptions, ChatCompletionResponse } from '../interfaces/ai-client.interface.js';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

/**
 * Cliente para NVIDIA API
 */
export class NvidiaClient implements AIClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string = 'https://integrate.api.nvidia.com/v1') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async createChatCompletion(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const url = `${this.baseUrl}/chat/completions`;

    // Convertir mensajes al formato esperado por NVIDIA
    // NVIDIA API usa un formato compatible con OpenAI, así que mantenemos la estructura original
    const messages = options.messages.map((msg) => {
      const baseMessage: any = {
        role: msg.role,
      };

      // Manejar contenido según el tipo de mensaje
      if (msg.role === 'tool' && 'tool_call_id' in msg) {
        // Mensajes de herramienta: mantener tool_call_id y content
        baseMessage.tool_call_id = msg.tool_call_id;
        baseMessage.content = typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content);
      } else if (msg.role === 'assistant' && 'tool_calls' in msg && msg.tool_calls) {
        // Mensajes del asistente con tool_calls
        baseMessage.content = msg.content;
        baseMessage.tool_calls = msg.tool_calls;
      } else {
        // Mensajes normales (user, system, assistant sin tools)
        baseMessage.content = typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content || '');
      }

      return baseMessage;
    });

    const body: any = {
      model: options.model,
      messages: messages,
      temperature: options.temperature ?? 0.5,
      top_p: options.top_p ?? 1,
      max_tokens: options.max_tokens ?? 1024,
    };

    // NVIDIA puede tener soporte limitado para tools, los agregamos si están disponibles
    if (options.tools && options.tools.length > 0) {
      body.tools = options.tools;
      body.tool_choice = options.tool_choice ?? 'auto';
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`NVIDIA API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    return data as ChatCompletionResponse;
  }
}

