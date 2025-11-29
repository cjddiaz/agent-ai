import { Injectable, Inject } from '@nestjs/common';
import type { ChatCompletionMessageParam, ChatCompletionMessageToolCall } from 'openai/resources/chat/completions';
import { toolDefinitions } from '../tools/toolDefinitions.js';
import { listFilesInDir, readFileContent, editFile } from '../tools/fileTools.js';
import type { AIClient } from '../ai/interfaces/ai-client.interface.js';
import { AIClientFactory } from '../ai/ai-client.factory.js';

/**
 * Servicio del agente de IA
 * Maneja la conversación y la ejecución de herramientas
 */
@Injectable()
export class AgentService {
  private messages: ChatCompletionMessageParam[];
  private tools: typeof toolDefinitions;
  private client: AIClient | null = null;
  private defaultModel: string;

  constructor(
    @Inject(AIClientFactory)
    private readonly aiClientFactory: AIClientFactory
  ) {
    console.log('AgentService constructor ejecutado');
    console.log('aiClientFactory:', this.aiClientFactory);
    console.log('Tipo de aiClientFactory:', typeof this.aiClientFactory);
    
    if (!this.aiClientFactory) {
      throw new Error('AIClientFactory no está disponible. Verifica la configuración del módulo.');
    }
    
    this.tools = toolDefinitions;
    this.messages = [
      {
        role: 'system',
        content: 'Eres un asistente útil que habla español y eres muy conciso con tus respuestas',
      },
    ];
    this.defaultModel = this.aiClientFactory.getDefaultModel();
    console.log('AgentService inicializado correctamente');
    console.log(`Modelo por defecto: ${this.defaultModel}`);
  }

  /**
   * Obtiene o crea el cliente de IA
   */
  private getAIClient(): AIClient {
    if (!this.client) {
      this.client = this.aiClientFactory.createClient();
    }
    return this.client;
  }

  /**
   * Obtiene los mensajes del historial
   */
  getMessages(): ChatCompletionMessageParam[] {
    return this.messages;
  }

  /**
   * Obtiene las definiciones de herramientas
   */
  getTools(): typeof toolDefinitions {
    return this.tools;
  }

  /**
   * Agrega un mensaje del usuario al historial
   */
  addUserMessage(content: string): void {
    this.messages.push({
      role: 'user',
      content,
    });
  }

  /**
   * Procesa un mensaje del usuario y devuelve la respuesta del agente
   * @param userMessage Mensaje del usuario
   * @returns Respuesta del agente
   */
  async processMessage(userMessage: string): Promise<string> {
    // Agregar mensaje del usuario
    this.addUserMessage(userMessage);

    // Loop para manejar múltiples llamadas a herramientas
    while (true) {
      try {
        const client = this.getAIClient();
        const response = await client.createChatCompletion({
          model: this.defaultModel,
          messages: this.messages,
          tools: this.tools as any,
          tool_choice: 'auto',
        });

        const calledTool = await this.processResponse(response);

        // Si no se llamó herramienta, tenemos la respuesta final
        if (!calledTool) {
          const lastMessage = this.messages[this.messages.length - 1];
          return lastMessage.role === 'assistant' && typeof lastMessage.content === 'string'
            ? lastMessage.content
            : 'No se pudo obtener una respuesta del agente.';
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Error al procesar la solicitud: ${errorMessage}`);
      }
    }
  }

  /**
   * Reinicia la conversación
   */
  resetConversation(): void {
    this.messages = [
      {
        role: 'system',
        content: 'Eres un asistente útil que habla español y eres muy conciso con tus respuestas',
      },
    ];
  }

  /**
   * Procesa la respuesta del modelo y ejecuta herramientas si es necesario
   * @returns true si se llamó a una herramienta, false si es la respuesta final
   */
  private async processResponse(response: {
    choices: Array<{
      message: {
        role: string;
        content: string | null;
        tool_calls?: ChatCompletionMessageToolCall[];
      };
    }>;
  }): Promise<boolean> {
    const choice = response.choices[0];
    if (!choice) {
      return false;
    }

    const message = choice.message;

    // Si hay tool_calls, procesarlas
    if (message.tool_calls && message.tool_calls.length > 0) {
      // Agregar el mensaje del asistente con tool_calls al historial
      this.messages.push({
        role: 'assistant',
        content: message.content,
        tool_calls: message.tool_calls,
      });

      // Procesar cada tool call
      for (const toolCall of message.tool_calls) {
        const fnName = toolCall.function.name;
        let args: Record<string, unknown>;

        try {
          args = JSON.parse(toolCall.function.arguments);
        } catch (error) {
          console.error('Error al parsear argumentos:', error);
          continue;
        }

        let result: unknown;

        try {
          switch (fnName) {
            case 'list_files_in_dir':
              result = await listFilesInDir(args.directory as string | undefined);
              break;
            case 'read_file':
              result = await readFileContent(args.path as string);
              break;
            case 'edit_file':
              result = await editFile(
                args.path as string,
                (args.prev_text as string) || '',
                args.new_text as string
              );
              break;
            default:
              result = { error: `Herramienta desconocida: ${fnName}` };
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          result = { error: errorMessage };
        }

        // Agregar la respuesta de la función al historial
        this.messages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify({
            files: result,
          }),
        });
      }

      return true;
    } else if (message.content) {
      // Respuesta final del asistente
      this.messages.push({
        role: 'assistant',
        content: message.content,
      });
    }

    return false;
  }
}

