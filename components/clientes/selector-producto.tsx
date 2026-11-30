'use client'

import { Loader2, Plus } from 'lucide-react'
import { useState, useTransition } from 'react'
import { crearProducto } from '@/app/(app)/productos/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { nombreDuplicado } from '@/lib/productos'
import { cn } from '@/lib/utils'
import { claseSelect } from './barra-filtros'

const NUEVO = '__nuevo__'

type Props = {
  id: string
  /** Lista de productos existentes (nombres). */
  productos: string[]
  valor: string
  onCambio: (producto: string) => void
  /** Si se indica, envía el valor en un formulario con este nombre de campo. */
  name?: string
  invalido?: boolean
  autoFocus?: boolean
}

/** Lista de productos con la opción "+ Agregar producto…" para darlo de alta sin salir del formulario. */
export function SelectorProducto({ id, productos, valor, onCambio, name, invalido, autoFocus }: Props) {
  const [agregados, setAgregados] = useState<string[]>([])
  const [agregando, setAgregando] = useState(false)
  const [nuevo, setNuevo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [guardando, iniciar] = useTransition()
  const lista = [...productos, ...agregados.filter((a) => !productos.includes(a))]

  function cancelar() {
    setAgregando(false)
    setNuevo('')
    setError(null)
  }

  function agregar() {
    const nombre = nuevo.trim()
    if (!nombre) return setError('Escribe el nombre del producto')
    if (nombreDuplicado(lista, nombre)) return setError('Ya existe un producto con ese nombre')
    iniciar(async () => {
      const r = await crearProducto(nombre)
      if (!r.ok) return setError(r.error)
      const guardado = r.nombre ?? nombre
      setAgregados((a) => [...a, guardado])
      onCambio(guardado)
      cancelar()
    })
  }

  return (
    <div className="space-y-2">
      {name && <input type="hidden" name={name} value={valor} />}
      <select
        id={id}
        className={`${claseSelect} w-full`}
        value={valor}
        onChange={(e) => (e.target.value === NUEVO ? setAgregando(true) : onCambio(e.target.value))}
        aria-invalid={invalido}
        autoFocus={autoFocus}
      >
        <option value="">Selecciona…</option>
        {lista.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
        <option value={NUEVO}>+ Agregar producto…</option>
      </select>

      {agregando && (
        <div className="animate-entrada space-y-1.5 rounded-xl bg-foreground/[0.03] p-2.5 ring-1 ring-border">
          <label htmlFor={`${id}-nuevo`} className="text-xs font-medium">
            Nombre del producto nuevo
          </label>
          <div className="flex gap-2">
            <Input
              id={`${id}-nuevo`}
              value={nuevo}
              onChange={(e) => {
                setNuevo(e.target.value)
                setError(null)
              }}
              onKeyDown={(e) => {
                // Enter agrega el producto en vez de enviar el formulario de afuera.
                if (e.key === 'Enter') {
                  e.preventDefault()
                  agregar()
                }
                if (e.key === 'Escape') {
                  e.preventDefault()
                  e.stopPropagation()
                  cancelar()
                }
              }}
              placeholder="Ej. App móvil"
              maxLength={60}
              aria-invalid={!!error}
              autoFocus
            />
            <Button type="button" onClick={agregar} disabled={guardando} className="shrink-0">
              {guardando ? <Loader2 className="animate-spin" aria-hidden /> : <Plus aria-hidden />}
              Agregar
            </Button>
            <Button type="button" variant="ghost" onClick={cancelar} className="shrink-0">
              Cancelar
            </Button>
          </div>
          {error && <p className={cn('text-xs text-destructive')}>{error}</p>}
        </div>
      )}
    </div>
  )
}
