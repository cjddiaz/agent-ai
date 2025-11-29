import { Injectable, Inject } from '@nestjs/common';
import type { ChatCompletionMessageParam, ChatCompletionMessageToolCall } from 'openai/resources/chat/completions';
import { toolDefinitions } from '../tools/toolDefinitions.js';
import { listFilesInDir, readFileContent, editFile } from '../tools/fileTools.js';
import type { AIClient } from '../ai/interfaces/ai-client.interface.js';
import { AIClientFactory } from '../ai/ai-client.factory.js';

/**
 * Servicio del agente de IA
 * Maneja la conversación y la ejecución de herramientas
 * Ahora es stateless y trabaja con mensajes pasados como parámetro
 */
@Injectable()
export class AgentService {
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
   * Obtiene las definiciones de herramientas
   */
  getTools(): typeof toolDefinitions {
    return this.tools;
  }

  /**
   * Procesa un mensaje del usuario y devuelve la respuesta del agente
   * @param messages Array de mensajes del chat (se modificará durante el procesamiento)
   * @param userMessage Mensaje del usuario
   * @returns Respuesta del agente y los mensajes actualizados
   */
  async processMessage(
    messages: ChatCompletionMessageParam[],
    userMessage: string
  ): Promise<{ response: string; updatedMessages: ChatCompletionMessageParam[] }> {
    // Crear una copia del array de mensajes para trabajar con él
    const workingMessages = [...messages];
    
    // Agregar mensaje del usuario
    workingMessages.push({
      role: 'user',
      content: userMessage,
    });

    // Loop para manejar múltiples llamadas a herramientas
    while (true) {
      try {
        const client = this.getAIClient();
        const response = await client.createChatCompletion({
          model: this.defaultModel,
          messages: workingMessages,
          tools: this.tools as any,
          tool_choice: 'auto',
        });

        const calledTool = await this.processResponse(workingMessages, response);

        // Si no se llamó herramienta, tenemos la respuesta final
        if (!calledTool) {
          const lastMessage = workingMessages[workingMessages.length - 1];
          const responseText = lastMessage.role === 'assistant' && typeof lastMessage.content === 'string'
            ? lastMessage.content
            : 'No se pudo obtener una respuesta del agente.';
          
          return {
            response: responseText,
            updatedMessages: workingMessages,
          };
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Error al procesar la solicitud: ${errorMessage}`);
      }
    }
  }

  /**
   * Procesa la respuesta del modelo y ejecuta herramientas si es necesario
   * @param messages Array de mensajes que se modificará
   * @param response Respuesta del modelo
   * @returns true si se llamó a una herramienta, false si es la respuesta final
   */
  private async processResponse(
    messages: ChatCompletionMessageParam[],
    response: {
      choices: Array<{
        message: {
          role: string;
          content: string | null;
          tool_calls?: ChatCompletionMessageToolCall[];
        };
      }>;
    }
  ): Promise<boolean> {
    const choice = response.choices[0];
    if (!choice) {
      return false;
    }

    const message = choice.message;

    // Si hay tool_calls, procesarlas
    if (message.tool_calls && message.tool_calls.length > 0) {
      // Agregar el mensaje del asistente con tool_calls al historial
      messages.push({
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
        messages.push({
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
      messages.push({
        role: 'assistant',
        content: message.content,
      });
    }

    return false;
  }
}

