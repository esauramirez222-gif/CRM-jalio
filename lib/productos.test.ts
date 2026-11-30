import { describe, expect, it } from 'vitest'
import { nombreDuplicado } from './productos'

const lista = ['Landing page', 'Catálogo en línea', 'E-commerce']

describe('nombreDuplicado', () => {
  it('detecta duplicados sin importar mayúsculas, acentos ni espacios', () => {
    expect(nombreDuplicado(lista, 'landing PAGE')).toBe(true)
    expect(nombreDuplicado(lista, '  catalogo en linea ')).toBe(true)
  })

  it('un nombre nuevo no es duplicado', () => {
    expect(nombreDuplicado(lista, 'Apps móviles')).toBe(false)
  })

  it('al renombrar, ignora el propio nombre actual', () => {
    expect(nombreDuplicado(lista, 'e-COMMERCE', 'E-commerce')).toBe(false)
    expect(nombreDuplicado(lista, 'Landing Page', 'E-commerce')).toBe(true)
  })
})
