import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { escaparBusqueda, rangoPagina, type Filtros } from '@/lib/filtros'
import type { Database } from '@/lib/tipos'

type Cliente = SupabaseClient<Database>

export type EstadoResumen = {
  id: string
  nombre: string
  color: string
  orden: number
  total: number
  pide_monto: boolean
  muestra_suma: boolean
}
export type ClienteFila = Database['public']['Tables']['clientes']['Row'] & {
  estado: { id: string; nombre: string; color: string } | null
}

export async function listarClientes(
  supabase: Cliente,
  f: Filtros,
): Promise<{ filas: ClienteFila[]; total: number; fueraDeRango: boolean }> {
  let consulta = supabase
    .from('clientes')
    .select('*, estado:estados(id, nombre, color)', { count: 'exact' })
    .order('updated_at', { ascending: false })

  if (f.estado) consulta = consulta.eq('estado_id', f.estado)
  if (f.por) consulta = consulta.eq('contactado_por', f.por)
  if (f.q) {
    const p = escaparBusqueda(f.q)
    consulta = consulta.or(`nombre.ilike.${p},empresa.ilike.${p}`)
  }

  const { data, count, error } = await consulta.range(...rangoPagina(f.pagina))
  // Página fuera de rango (p. ej. tras borrar el último cliente de la última página):
  // devolver vacío con total desconocido; la página redirige a la última válida.
  if (error?.code === 'PGRST103') return { filas: [], total: count ?? 0, fueraDeRango: true }
  if (error) throw new Error('No se pudieron cargar los clientes')
  return { filas: (data ?? []) as ClienteFila[], total: count ?? 0, fueraDeRango: false }
}

export type ClienteTablero = Pick<
  Database['public']['Tables']['clientes']['Row'],
  | 'id'
  | 'empresa'
  | 'nombre'
  | 'celular'
  | 'correo'
  | 'giro'
  | 'estado_id'
  | 'medio_contacto'
  | 'contactado_por'
  | 'updated_at'
  | 'fecha_ingreso'
  | 'monto_cotizacion'
  | 'producto'
>

/** Todos los clientes para el tablero (sin paginación; pensado para cientos, no decenas de miles). */
export async function listarParaTablero(supabase: Cliente): Promise<ClienteTablero[]> {
  const { data, error } = await supabase
    .from('clientes')
    .select(
      'id, empresa, nombre, celular, correo, giro, estado_id, medio_contacto, contactado_por, updated_at, fecha_ingreso, monto_cotizacion, producto',
    )
    .order('updated_at', { ascending: false })
    .limit(2000)
  if (error) throw new Error('No se pudieron cargar los clientes')
  return data ?? []
}

export async function conteosPorEstado(supabase: Cliente): Promise<EstadoResumen[]> {
  const { data, error } = await supabase
    .from('estados')
    .select('id, nombre, color, orden, pide_monto, muestra_suma, clientes(count)')
    .order('orden')
  if (error) throw new Error('No se pudieron cargar los estados')
  return (data ?? []).map(({ clientes, ...e }) => ({ ...e, total: clientes[0]?.count ?? 0 }))
}

export type ProductoResumen = { id: string; nombre: string; orden: number; total: number }

/** Productos en su orden, con cuántos clientes los tienen. */
export async function listarProductos(supabase: Cliente): Promise<ProductoResumen[]> {
  const { data, error } = await supabase
    .from('productos')
    .select('id, nombre, orden, clientes(count)')
    .order('orden')
    .order('nombre')
  if (error) throw new Error('No se pudieron cargar los productos')
  return (data ?? []).map(({ clientes, ...p }) => ({ ...p, total: clientes[0]?.count ?? 0 }))
}
