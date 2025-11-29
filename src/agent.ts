import type { ChatCompletionMessageParam, ChatCompletionMessageToolCall } from 'openai/resources/chat/completions';
import { toolDefinitions } from './tools/toolDefinitions.js';
import { listFilesInDir, readFileContent, editFile } from './tools/fileTools.js';

/**
 * Clase principal del agente de IA
 * Maneja la conversación y la ejecución de herramientas
 */
export class Agent {
  private messages: ChatCompletionMessageParam[];
  private tools: typeof toolDefinitions;

  constructor() {
    this.tools = toolDefinitions;
    this.messages = [
      {
        role: 'system',
        content: 'Eres un asistente útil que habla español y eres muy conciso con tus respuestas',
      },
    ];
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
   * Procesa la respuesta del modelo y ejecuta herramientas si es necesario
   * @returns true si se llamó a una herramienta, false si es la respuesta final
   */
  async processResponse(response: {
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

        console.log(`  ⚙️ Herramienta llamada: ${fnName}`);
        console.log(`  - Argumentos:`, args);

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
      console.log(`Asistente: ${message.content}`);
    }

    return false;
  }
}

