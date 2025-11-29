import { createInterface, Interface } from 'readline';

/**
 * Crea una interfaz de readline para entrada del usuario
 */
export function createReadlineInterface(): Interface {
  return createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

