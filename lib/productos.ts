const normalizar = (s: string) =>
  s
    .trim()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/**
 * ¿Ya existe un producto con ese nombre? Ignora mayúsculas, acentos y espacios.
 * Al renombrar, `actual` es el nombre que ya tiene (no cuenta como duplicado).
 */
export function nombreDuplicado(existentes: string[], nombre: string, actual?: string): boolean {
  const buscado = normalizar(nombre)
  return existentes.some((p) => p !== actual && normalizar(p) === buscado)
}
