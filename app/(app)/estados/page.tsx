import { ListaEstados } from '@/components/estados/lista-estados'
import { ListaProductos } from '@/components/estados/lista-productos'
import { listarProductos } from '@/lib/consultas'
import { requerirSesion } from '@/lib/sesion'

export default async function EstadosPage() {
  const { supabase } = await requerirSesion()
  const [{ data, error }, productos] = await Promise.all([
    supabase.from('estados').select('id, nombre, orden, color, clientes(count)').order('orden'),
    listarProductos(supabase),
  ])

  if (error) return <p className="text-destructive">No se pudieron cargar los estados.</p>

  const estados = (data ?? []).map(({ clientes, ...e }) => ({ ...e, total: clientes[0]?.count ?? 0 }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Estados</h1>
        <p className="text-sm text-muted-foreground">
          Las etapas por las que pasa un cliente, desde el primer contacto hasta el cierre, y los productos que se cotizan.
        </p>
      </div>
      <ListaEstados estados={estados} />
      <div className="lg:max-w-[calc(100%-320px-1.5rem)]">
        <ListaProductos productos={productos} />
      </div>
    </div>
  )
}
