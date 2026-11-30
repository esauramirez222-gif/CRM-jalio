'use client'

import { Check, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState, useTransition } from 'react'
import { crearProducto, eliminarProducto, renombrarProducto } from '@/app/(app)/productos/actions'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { ProductoResumen } from '@/lib/consultas'
import type { Resultado } from '@/lib/resultado'

const clientes = (n: number) => `${n} ${n === 1 ? 'cliente' : 'clientes'}`

/** Administración de productos: agregar, renombrar y eliminar (sólo si nadie lo usa). */
export function ListaProductos({ productos }: { productos: ProductoResumen[] }) {
  const [nuevo, setNuevo] = useState('')
  const [editando, setEditando] = useState<{ id: string; nombre: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pendiente, iniciar] = useTransition()

  function ejecutar(accion: () => Promise<Resultado>, alTerminar?: () => void) {
    setError(null)
    iniciar(async () => {
      const r = await accion()
      if (!r.ok) setError(r.error)
      else alTerminar?.()
    })
  }

  return (
    <section aria-labelledby="titulo-productos" className="space-y-3">
      <div>
        <h2 id="titulo-productos" className="font-semibold tracking-tight">
          Productos
        </h2>
        <p className="text-sm text-muted-foreground">
          Lo que se le puede cotizar a un cliente. Si renombras uno, los clientes que lo tienen se actualizan solos.
        </p>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          ejecutar(() => crearProducto(nuevo), () => setNuevo(''))
        }}
      >
        <Input
          aria-label="Nombre del producto nuevo"
          placeholder="Nuevo producto, ej. App móvil"
          value={nuevo}
          onChange={(e) => setNuevo(e.target.value)}
          maxLength={60}
        />
        <Button type="submit" disabled={pendiente || !nuevo.trim()} className="shrink-0">
          <Plus data-icon="inline-start" />
          Agregar
        </Button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <ul className="glass divide-y divide-border overflow-hidden rounded-3xl">
        {productos.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 p-3.5">
            {editando?.id === p.id ? (
              <form
                className="flex flex-1 items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  ejecutar(() => renombrarProducto(p.id, editando.nombre), () => setEditando(null))
                }}
              >
                <Input
                  aria-label={`Nuevo nombre para ${p.nombre}`}
                  value={editando.nombre}
                  onChange={(e) => setEditando({ id: p.id, nombre: e.target.value })}
                  maxLength={60}
                  autoFocus
                />
                <Button type="submit" size="icon" disabled={pendiente} aria-label="Guardar nombre" title="Guardar">
                  {pendiente ? <Loader2 className="animate-spin" /> : <Check />}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => setEditando(null)}
                  aria-label="Cancelar"
                  title="Cancelar"
                >
                  <X />
                </Button>
              </form>
            ) : (
              <>
                <div className="min-w-32 flex-1">
                  <p className="font-medium">{p.nombre}</p>
                  <p className="text-xs text-muted-foreground">{clientes(p.total)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="sm" onClick={() => setEditando({ id: p.id, nombre: p.nombre })}>
                    <Pencil data-icon="inline-start" />
                    Renombrar
                  </Button>
                  {p.total > 0 ? (
                    <span title={`Lo ${p.total === 1 ? 'tiene 1 cliente' : `tienen ${p.total} clientes`}; cámbiales el producto para poder eliminarlo`}>
                      <Button variant="outline" size="sm" disabled aria-label={`No se puede eliminar ${p.nombre}: lo usan clientes`}>
                        <Trash2 data-icon="inline-start" />
                        Eliminar
                      </Button>
                    </span>
                  ) : (
                    <AlertDialog>
                      <AlertDialogTrigger render={<Button variant="outline" size="sm" disabled={pendiente} />}>
                        <Trash2 data-icon="inline-start" />
                        Eliminar
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Eliminar «{p.nombre}»?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Dejará de aparecer en la lista de productos. Esta acción no se puede deshacer.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction variant="destructive" onClick={() => ejecutar(() => eliminarProducto(p.id))}>
                            Eliminar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
        {productos.length === 0 && <li className="p-4 text-sm text-muted-foreground">Todavía no hay productos.</li>}
      </ul>
    </section>
  )
}
