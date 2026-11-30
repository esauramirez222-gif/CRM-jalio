import { TableroKanban } from '@/components/tablero/tablero-kanban'
import { conteosPorEstado, listarParaTablero, listarProductos } from '@/lib/consultas'
import { requerirSesion } from '@/lib/sesion'

/** Pantalla principal: tablero kanban con una columna por estado. */
export default async function TableroPage() {
  const { supabase } = await requerirSesion()
  const [estados, clientes, productos] = await Promise.all([
    conteosPorEstado(supabase),
    listarParaTablero(supabase),
    listarProductos(supabase),
  ])

  return (
    <TableroKanban
      estados={estados.map(({ id, nombre, color, pide_monto, muestra_suma }) => ({
        id,
        nombre,
        color,
        pide_monto,
        muestra_suma,
      }))}
      clientes={clientes}
      productos={productos.map((p) => p.nombre)}
    />
  )
}
