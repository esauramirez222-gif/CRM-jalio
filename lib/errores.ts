const MENSAJES: Record<string, string> = {
  '23503': 'Este estado tiene clientes; muévelos antes de eliminarlo',
  '23505': 'Ya existe un estado con ese nombre',
}

/**
 * Traduce un error de Postgres/Supabase a un mensaje en español para la UI.
 * `propios` permite mensajes según la pantalla (p. ej. productos en vez de estados).
 */
export function traducirErrorPg(error: { code?: string } | null, propios: Record<string, string> = {}): string {
  const codigo = error?.code
  return (codigo && (propios[codigo] ?? MENSAJES[codigo])) || 'No se pudo guardar, intenta de nuevo'
}
