'use client'

import { useState, useMemo } from 'react'
import type { AbonoSerializado, TratamientoConAbonosSerializado } from '@/types'
import ResumenPagos from '@/components/pagos/ResumenPagos'
import TablaHistorialPagos from '@/components/pagos/TablaHistorialPagos'
import CrearPagoModal from '@/components/pagos/CrearPagoModal'

interface Props {
  pacienteId: number
  tratamientos: TratamientoConAbonosSerializado[]
}

export default function PagosClient({ pacienteId, tratamientos: tratamientosIniciales }: Props) {
  const [tratamientos, setTratamientos] = useState<TratamientoConAbonosSerializado[]>(tratamientosIniciales)
  const [modalAbierto, setModalAbierto]   = useState(false)

  // Calcular totales sumando todos los tratamientos del paciente
  const totalCobrado = useMemo(() =>
    tratamientos.reduce((sum, t) => sum + t.costoTotal, 0),
  [tratamientos])

  const totalPagado = useMemo(() =>
    tratamientos.reduce((sumTrat, t) => {
      const pagadoEnTrata = t.abonos.reduce((sumAbo, a) => sumAbo + a.monto, 0)
      return sumTrat + pagadoEnTrata
    }, 0),
  [tratamientos])

  // Obtener lista plana de todos los abonos para el historial
  const abonos = useMemo(() => {
    const todos = tratamientos.flatMap((t) =>
      t.abonos.map((a) => ({ ...a, tratamiento: t }))
    )
    return todos.sort((a, b) => new Date(b.fechaPago).getTime() - new Date(a.fechaPago).getTime())
  }, [tratamientos])

  function handleGuardado(nuevoAbono: AbonoSerializado) {
    setTratamientos((prev) =>
      prev.map((t) => {
        if (t.id === nuevoAbono.tratamientoId) {
          return { ...t, abonos: [nuevoAbono, ...t.abonos] }
        }
        return t
      })
    )
    setModalAbierto(false)
  }

  async function handleEliminarAbono(id: number) {
    try {
      const res = await fetch(`/api/pagos/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()

      setTratamientos((prev) =>
        prev.map((t) => ({
          ...t,
          abonos: t.abonos.filter((a) => a.id !== id)
        }))
      )
    } catch {
      alert('Error al eliminar el abono.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <ResumenPagos totalCobrado={totalCobrado} totalPagado={totalPagado} />

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-100 flex justify-between items-center">
          <div>
            <h3 className="text-base font-semibold text-zinc-900">Registro de Abonos</h3>
            <p className="text-sm text-zinc-500 mt-1">
              {abonos.length > 0
                ? `Mostrando ${abonos.length} pagos realizados.`
                : 'No hay actividad de cobro registrada.'
              }
            </p>
          </div>
          <button
            onClick={() => setModalAbierto(true)}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-all active:scale-95"
            disabled={tratamientos.length === 0}
          >
            + Registrar Pago
          </button>
        </div>

        <TablaHistorialPagos
          abonos={abonos}
          onEliminar={handleEliminarAbono}
        />
      </div>

      {modalAbierto && (
        <CrearPagoModal
          tratamientos={tratamientos}
          onCerrar={() => setModalAbierto(false)}
          onGuardado={handleGuardado}
        />
      )}
    </div>
  )
}
