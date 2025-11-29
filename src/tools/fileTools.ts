import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { dirname } from 'path';

/**
 * Lista los archivos en un directorio
 */
export async function listFilesInDir(directory: string = '.'): Promise<{ files: string[] } | { error: string }> {
  try {
    const files = await readdir(directory);
    return { files };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return { error: errorMessage };
  }
}

/**
 * Lee el contenido de un archivo
 */
export async function readFileContent(path: string): Promise<string> {
  try {
    const content = await readFile(path, 'utf-8');
    return content;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Error al leer el archivo ${path}: ${errorMessage}`);
  }
}

/**
 * Edita o crea un archivo
 */
export async function editFile(
  path: string,
  prevText: string,
  newText: string
): Promise<string> {
  try {
    const existed = existsSync(path);
    let content: string;

    if (existed && prevText) {
      content = await readFileContent(path);

      if (!content.includes(prevText)) {
        return `Texto "${prevText}" no encontrado en el archivo`;
      }

      content = content.replace(prevText, newText);
    } else {
      // Crear o sobreescribir con el nuevo texto directamente
      const dirName = dirname(path);
      if (dirName && dirName !== '.') {
        await mkdir(dirName, { recursive: true });
      }

      content = newText;
    }

    await writeFile(path, content, 'utf-8');

    const action = existed && prevText ? 'editado' : 'creado';
    return `Archivo ${path} ${action} exitosamente`;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Error al crear o editar el archivo ${path}: ${errorMessage}`);
  }
}

