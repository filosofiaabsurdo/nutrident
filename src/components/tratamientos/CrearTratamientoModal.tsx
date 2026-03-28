'use client'

import { useState, useEffect } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import type { TratamientoConAbonosSerializado, CatalogoTratamiento } from '@/types'

const ESTADOS = [
  'EN_PROGRESO',
  'COMPLETADO',
  'CANCELADO',
]

interface Props {
  pacienteId: number
  tratamiento?: TratamientoConAbonosSerializado | null
  onCerrar: () => void
  onGuardado: (t: TratamientoConAbonosSerializado) => void
}

export default function CrearTratamientoModal({
  pacienteId,
  tratamiento,
  onCerrar,
  onGuardado
}: Props) {
  const isEditing = !!tratamiento

  const [catalogos, setCatalogos] = useState<CatalogoTratamiento[]>([])
  const [catalogoId, setCatalogoId] = useState<string>(tratamiento?.catalogoId.toString() ?? '')
  const [costoTotal, setCostoTotal] = useState(tratamiento?.costoTotal?.toString() ?? '')
  const [estado, setEstado] = useState(tratamiento?.estado ?? 'EN_PROGRESO')

  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Cargar catálogo de tratamientos
  useEffect(() => {
    fetch('/api/catalogo-tratamientos')
      .then((r) => r.json())
      .then((data: CatalogoTratamiento[]) => setCatalogos(data))
      .catch(() => setError('No se pudo cargar el catálogo de tratamientos.'))
  }, [])

  const catalogoSeleccionado = catalogos.find((c) => c.id.toString() === catalogoId)
  const esConsulta = catalogoSeleccionado?.esConsulta ?? false

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!catalogoId) return setError('Selecciona un tratamiento del catálogo.')
    if (!esConsulta && !costoTotal) return setError('El costo total es requerido.')

    setError(null)
    setGuardando(true)

    try {
      const url = isEditing ? `/api/tratamientos/${tratamiento!.id}` : '/api/tratamientos'
      const method = isEditing ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pacienteId,
          catalogoId: parseInt(catalogoId),
          costoTotal: esConsulta ? 0 : parseFloat(costoTotal),
          estado,
        }),
      })

      if (!res.ok) throw new Error(await res.text())

      const data: TratamientoConAbonosSerializado = await res.json()
      onGuardado(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar el tratamiento.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 bg-zinc-50/50">
          <h3 className="text-base font-semibold text-zinc-900">
            {isEditing ? 'Editar Tratamiento' : 'Nuevo Tratamiento'}
          </h3>
          <button
            onClick={onCerrar}
            className="text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 p-1 rounded-lg transition"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Tratamiento *</label>
            <select
              value={catalogoId}
              onChange={(e) => setCatalogoId(e.target.value)}
              required
              disabled={isEditing}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:opacity-50"
            >
              <option value="">Selecciona un tratamiento...</option>
              {catalogos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.esConsulta && '(Consulta)'}
                </option>
              ))}
            </select>
            {catalogos.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">
                No hay tratamientos en el catálogo. Contacta al administrador.
              </p>
            )}
          </div>

          {!esConsulta && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Costo Total (S/.) *</label>
              <input
                type="number"
                step="0.01"
                value={costoTotal}
                onChange={(e) => setCostoTotal(e.target.value)}
                required={!esConsulta}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="0.00"
              />
            </div>
          )}

          {esConsulta && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
              <p className="text-xs text-emerald-700 font-medium">
                ✓ Este es un tratamiento de consulta sin costo.
              </p>
            </div>
          )}

          {isEditing && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Estado</label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as TratamientoConAbonosSerializado['estado'])}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              >
                {ESTADOS.map((e) => (
                  <option key={e} value={e}>
                    {e.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          )}

          {error && (
            <div className="p-3 mt-2 rounded-lg bg-red-50 border border-red-100">
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}

          {/* Acciones */}
          <div className="flex gap-3 justify-end pt-4 mt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={onCerrar}
              className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-all"
            >
              {guardando ? 'Guardando...' : 'Guardar Tratamiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
