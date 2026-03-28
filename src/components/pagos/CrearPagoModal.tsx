'use client'

import { useState } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import type { AbonoSerializado, Cita, TratamientoSerializado } from '@/types'

interface Props {
  tratamientos: TratamientoSerializado[]
  citas?: Cita[]          // citas del tratamiento seleccionado, opcional
  onCerrar: () => void
  onGuardado: (abono: AbonoSerializado) => void
}

export default function CrearPagoModal({ tratamientos, citas = [], onCerrar, onGuardado }: Props) {
  const [tratamientoId, setTratamientoId] = useState<string>(
    tratamientos.length > 0 ? tratamientos[0].id.toString() : ''
  )
  const [citaId, setCitaId]   = useState<string>('')
  const [monto, setMonto]     = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError]         = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!tratamientoId || !monto) return setError('Selecciona un tratamiento y el monto.')

    setError(null)
    setGuardando(true)

    try {
      const payload: Record<string, unknown> = {
        tratamientoId: parseInt(tratamientoId),
        monto: parseFloat(monto),
      }
      if (citaId) payload.citaId = parseInt(citaId)

      const res = await fetch('/api/pagos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) throw new Error(await res.text())

      const nuevoAbono: AbonoSerializado = await res.json()
      onGuardado(nuevoAbono)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar el pago.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 bg-zinc-50/50">
          <h3 className="text-base font-semibold text-zinc-900">Registrar Abono</h3>
          <button
            onClick={onCerrar}
            className="text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 p-1 rounded-lg transition"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          {/* Tratamiento */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Tratamiento Vinculado *</label>
            <select
              value={tratamientoId}
              onChange={(e) => { setTratamientoId(e.target.value); setCitaId('') }}
              required
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900"
            >
              <option value="">Selecciona un tratamiento...</option>
              {tratamientos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.catalogo.nombre} (S/. {t.costoTotal.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          {/* Cita asociada (opcional) */}
          {citas.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Cita Asociada <span className="font-normal text-zinc-400">(opcional)</span>
              </label>
              <select
                value={citaId}
                onChange={(e) => setCitaId(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900"
              >
                <option value="">Sin cita específica</option>
                {citas.map((c) => {
                  const fecha = new Date(c.fechaHora).toLocaleDateString('es-PE', {
                    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })
                  return (
                    <option key={c.id} value={c.id}>
                      {fecha}
                    </option>
                  )
                })}
              </select>
            </div>
          )}

          {/* Monto */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Monto de Abono (S/.) *</label>
            <input
              type="number"
              step="0.01"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              required
              autoFocus
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>

          {error && (
            <div className="p-3 mt-2 rounded-lg bg-red-50 border border-red-100">
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-3 justify-end pt-4 mt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={onCerrar}
              className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition-all"
            >
              {guardando ? 'Guardando...' : 'Confirmar Pago'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
