'use client'

import { useState, useMemo } from 'react'
import type { CitaConPacienteSerializada } from '@/types'
import CalendarioMensual from './CalendarioMensual'
import VistaDiaria from './VistaDiaria'
import CrearEditarCitaModal from './CrearEditarCitaModal'

interface Props {
  citasIniciales: CitaConPacienteSerializada[]
  mesInicial: number   // 0-indexed
  añoInicial: number
}

export default function AgendaShell({ citasIniciales, mesInicial, añoInicial }: Props) {
  // Estado: mes y año actual visible en el calendario
  const [mes, setMes] = useState(mesInicial)
  const [año, setAño] = useState(añoInicial)

  // Estado: día seleccionado (default = hoy)
  const [diaSeleccionado, setDiaSeleccionado] = useState<Date>(() => {
    const hoy = new Date()
    return new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  })

  // Estado: citas en memoria (se actualiza con mutaciones sin recargar)
  const [citas, setCitas] = useState<CitaConPacienteSerializada[]>(citasIniciales)

  // Estado: modal
  const [modalAbierto, setModalAbierto] = useState(false)
  const [citaEditando, setCitaEditando] = useState<CitaConPacienteSerializada | null>(null)
  const [horaInicial, setHoraInicial] = useState<Date | null>(null)

  // Citas del día seleccionado
  const citasDelDia = useMemo(() => {
    return citas.filter((c) => {
      const fecha = new Date(c.fechaHora)
      return (
        fecha.getFullYear() === diaSeleccionado.getFullYear() &&
        fecha.getMonth() === diaSeleccionado.getMonth() &&
        fecha.getDate() === diaSeleccionado.getDate()
      )
    })
  }, [citas, diaSeleccionado])

  // Días que tienen al menos una cita (para marcarlos en el calendario)
  const diasConCitas = useMemo(() => {
    return new Set(
      citas.map((c) => {
        const f = new Date(c.fechaHora)
        return `${f.getFullYear()}-${f.getMonth()}-${f.getDate()}`
      })
    )
  }, [citas])

  // Avanzar / retroceder mes
  function irMesAnterior() {
    if (mes === 0) { setMes(11); setAño((a) => a - 1) }
    else { setMes((m) => m - 1) }
  }
  function irMesSiguiente() {
    if (mes === 11) { setMes(0); setAño((a) => a + 1) }
    else { setMes((m) => m + 1) }
  }

  // Abrir modal para nueva cita (con hora pre-seleccionada opcional)
  function abrirModalNuevaCita(horaInicio?: Date) {
    setCitaEditando(null)
    setHoraInicial(horaInicio ?? null)
    setModalAbierto(true)
  }

  // Abrir modal para editar cita
  function abrirModalEditar(cita: CitaConPacienteSerializada) {
    setCitaEditando(cita)
    setModalAbierto(true)
  }

  // Callback al guardar (crear o editar)
  function onCitaGuardada(cita: CitaConPacienteSerializada) {
    setCitas((prev) => {
      const existe = prev.find((c) => c.id === cita.id)
      if (existe) return prev.map((c) => (c.id === cita.id ? cita : c))
      return [...prev, cita]
    })
    setModalAbierto(false)
  }

  // Callback al eliminar
  function onCitaEliminada(id: number) {
    setCitas((prev) => prev.filter((c) => c.id !== id))
    setModalAbierto(false)
  }

  return (
    <div className="flex gap-6 h-full min-h-[calc(100vh-10rem)]">
      {/* Panel izquierdo: calendario mensual */}
      <div className="w-80 shrink-0 flex flex-col gap-4">
        <CalendarioMensual
          mes={mes}
          año={año}
          diaSeleccionado={diaSeleccionado}
          diasConCitas={diasConCitas}
          onSeleccionarDia={setDiaSeleccionado}
          onIrMesAnterior={irMesAnterior}
          onIrMesSiguiente={irMesSiguiente}
        />
      </div>

      {/* Panel derecho: vista diaria */}
      <div className="flex-1 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <VistaDiaria
          dia={diaSeleccionado}
          citas={citasDelDia}
          onNuevaCita={abrirModalNuevaCita}
          onEditarCita={abrirModalEditar}
        />
      </div>

      {/* Modal crear / editar */}
      {modalAbierto && (
        <CrearEditarCitaModal
          cita={citaEditando}
          diaInicial={diaSeleccionado}
          horaInicial={horaInicial}
          onGuardado={onCitaGuardada}
          onEliminado={onCitaEliminada}
          onCerrar={() => setModalAbierto(false)}
        />
      )}
    </div>
  )
}
