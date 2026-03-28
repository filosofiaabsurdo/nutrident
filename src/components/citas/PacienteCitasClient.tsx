'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { CitaConPacienteSerializada } from '@/types'
import TablaHistorialCitas from '@/components/citas/TablaHistorialCitas'
import CrearEditarCitaModal from '@/components/agenda/CrearEditarCitaModal'

interface Props {
  pacienteId: number
  citasIniciales: CitaConPacienteSerializada[]
}

export default function PacienteCitasClient({ pacienteId, citasIniciales }: Props) {
  const router = useRouter()
  const [citas, setCitas] = useState<CitaConPacienteSerializada[]>(citasIniciales)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [citaEditando, setCitaEditando] = useState<CitaConPacienteSerializada | null>(null)

  function handleCitaGuardada(cita: CitaConPacienteSerializada) {
    setCitas((prev) => {
      const existe = prev.find((c) => c.id === cita.id)
      if (existe) return prev.map((c) => (c.id === cita.id ? cita : c))
      return [...prev, cita]
    })
    setModalAbierto(false)
  }

  function handleCitaEliminada(id: number) {
    setCitas((prev) => prev.filter((c) => c.id !== id))
    setModalAbierto(false)
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="bg-white px-6 py-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h3 className="text-base font-semibold text-zinc-900">Historial Clínico de Citas</h3>
            <p className="text-sm text-zinc-500 mt-0.5">
              Registro cronológico de todas las atenciones recibidas por el paciente.
            </p>
          </div>

        </div>

        <TablaHistorialCitas citas={citas} />
      </div>

      {modalAbierto && (
        <CrearEditarCitaModal
          cita={null}
          diaInicial={new Date()}
          onGuardado={handleCitaGuardada}
          onEliminado={handleCitaEliminada}
          onCerrar={() => setModalAbierto(false)}
        />
      )}
    </>
  )
}
