'use client'

import { useState } from 'react'
import type { TratamientoConAbonosSerializado } from '@/types'
import TablaTratamientos from '@/components/tratamientos/TablaTratamientos'
import CrearTratamientoModal from '@/components/tratamientos/CrearTratamientoModal'

interface Props {
  pacienteId: number
  tratamientosIniciales: TratamientoConAbonosSerializado[]
}

export default function TratamientosClient({ pacienteId, tratamientosIniciales }: Props) {
  const [tratamientos, setTratamientos] = useState<TratamientoConAbonosSerializado[]>(tratamientosIniciales)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [tratamiendoEdit, setTratamiendoEdit] = useState<TratamientoConAbonosSerializado | null>(null)

  function handleGuardado(t: TratamientoConAbonosSerializado) {
    setTratamientos((prev) => {
      const existe = prev.find((item) => item.id === t.id)
      if (existe) return prev.map((item) => (item.id === t.id ? t : item))
      return [t, ...prev]
    })
    setModalAbierto(false)
  }

  async function handleEliminar(id: number) {
    if (!confirm('¿Seguro que deseas eliminar este tratamiento?')) return
    try {
      const res = await fetch(`/api/tratamientos/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setTratamientos((prev) => prev.filter((t) => t.id !== id))
    } catch {
      alert('Error al eliminar el tratamiento.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">Planes de Tratamiento</h3>
          <p className="text-sm text-zinc-500 mt-1">Crea y gestiona los presupuestos de este paciente.</p>
        </div>
        <button
          onClick={() => { setTratamiendoEdit(null); setModalAbierto(true); }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-all active:scale-95"
        >
          + Nuevo tratamiento
        </button>
      </div>

      <TablaTratamientos
        tratamientos={tratamientos}
        onEditar={(t) => { setTratamiendoEdit(t); setModalAbierto(true); }}
        onEliminar={handleEliminar}
      />

      {modalAbierto && (
        <CrearTratamientoModal
          pacienteId={pacienteId}
          tratamiento={tratamiendoEdit}
          onCerrar={() => setModalAbierto(false)}
          onGuardado={handleGuardado}
        />
      )}
    </div>
  )
}
