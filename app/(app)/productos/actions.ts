'use server'

import { revalidatePath } from 'next/cache'
import { traducirErrorPg } from '@/lib/errores'
import { productoSchema } from '@/lib/esquemas'
import { nombreDuplicado } from '@/lib/productos'
import type { Resultado } from '@/lib/resultado'
import { requerirSesion } from '@/lib/sesion'

const MENSAJES = {
  '23505': 'Ya existe un producto con ese nombre',
  '23503': 'Este producto lo tienen clientes; cámbiales el producto antes de eliminarlo',
}

function refrescar() {
  revalidatePath('/')
  revalidatePath('/clientes')
  revalidatePath('/estados')
}

type Supa = Awaited<ReturnType<typeof requerirSesion>>['supabase']

async function nombresExistentes(supabase: Supa): Promise<string[]> {
  const { data } = await supabase.from('productos').select('nombre')
  return (data ?? []).map((p) => p.nombre)
}

function validar(nombre: string): { nombre: string } | { error: Resultado } {
  const r = productoSchema.safeParse({ nombre })
  if (r.success) return r.data
  const mensaje = r.error.issues[0]?.message ?? 'Nombre inválido'
  return { error: { ok: false, error: mensaje, camposConError: { nombre: mensaje } } }
}

/** Da de alta un producto al final de la lista. Devuelve el nombre guardado para seleccionarlo. */
export async function crearProducto(nombreEscrito: string): Promise<Resultado & { nombre?: string }> {
  const { supabase } = await requerirSesion()
  const v = validar(nombreEscrito)
  if ('error' in v) return v.error
  if (nombreDuplicado(await nombresExistentes(supabase), v.nombre)) {
    return { ok: false, error: MENSAJES['23505'], camposConError: { nombre: MENSAJES['23505'] } }
  }
  const { data: ultimo } = await supabase
    .from('productos')
    .select('orden')
    .order('orden', { ascending: false })
    .limit(1)
    .maybeSingle()
  const { error } = await supabase.from('productos').insert({ nombre: v.nombre, orden: (ultimo?.orden ?? 0) + 1 })
  if (error) return { ok: false, error: traducirErrorPg(error, MENSAJES) }
  refrescar()
  return { ok: true, nombre: v.nombre }
}

/** Renombra un producto; los clientes que lo tenían se actualizan solos (on update cascade). */
export async function renombrarProducto(id: string, nombreEscrito: string): Promise<Resultado> {
  const { supabase } = await requerirSesion()
  const v = validar(nombreEscrito)
  if ('error' in v) return v.error
  const { data: actual } = await supabase.from('productos').select('nombre').eq('id', id).maybeSingle()
  if (!actual) return { ok: false, error: 'Ese producto ya no existe' }
  if (nombreDuplicado(await nombresExistentes(supabase), v.nombre, actual.nombre)) {
    return { ok: false, error: MENSAJES['23505'], camposConError: { nombre: MENSAJES['23505'] } }
  }
  const { error } = await supabase.from('productos').update({ nombre: v.nombre }).eq('id', id)
  if (error) return { ok: false, error: traducirErrorPg(error, MENSAJES) }
  refrescar()
  return { ok: true }
}

/** Elimina un producto sólo si ningún cliente lo tiene. */
export async function eliminarProducto(id: string): Promise<Resultado> {
  const { supabase } = await requerirSesion()
  const { data: actual } = await supabase.from('productos').select('nombre').eq('id', id).maybeSingle()
  if (!actual) return { ok: false, error: 'Ese producto ya no existe' }
  const { count } = await supabase
    .from('clientes')
    .select('id', { count: 'exact', head: true })
    .eq('producto', actual.nombre)
  if (count && count > 0) {
    return {
      ok: false,
      error: `«${actual.nombre}» lo ${count === 1 ? 'tiene 1 cliente' : `tienen ${count} clientes`}; cámbiales el producto antes de eliminarlo`,
    }
  }
  const { error } = await supabase.from('productos').delete().eq('id', id)
  if (error) return { ok: false, error: traducirErrorPg(error, MENSAJES) }
  refrescar()
  return { ok: true }
}
