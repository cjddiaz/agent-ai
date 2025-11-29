import type { ChatCompletionTool } from 'openai/resources/chat/completions';

/**
 * Definiciones de herramientas disponibles para el agente
 */
export const toolDefinitions: ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'list_files_in_dir',
      description: 'Lista los archivos que existen en un directorio dado (por defecto es el directorio actual)',
      parameters: {
        type: 'object',
        properties: {
          directory: {
            type: 'string',
            description: 'Directorio para listar (opcional). Por defecto es el directorio actual',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'read_file',
      description: 'Lee el contenido de un archivo en una ruta especificada',
      parameters: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'La ruta del archivo a leer',
          },
        },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'edit_file',
      description: 'Edita el contenido de un archivo reemplazando prev_text por new_text. Crea el archivo si no existe.',
      parameters: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'La ruta del archivo a editar',
          },
          prev_text: {
            type: 'string',
            description: 'El texto que se va a buscar para reemplazar (puede ser vacío para archivos nuevos)',
          },
          new_text: {
            type: 'string',
            description: 'El texto que reemplazará a prev_text (o el texto para un archivo nuevo)',
          },
        },
        required: ['path', 'new_text'],
      },
    },
  },
];

