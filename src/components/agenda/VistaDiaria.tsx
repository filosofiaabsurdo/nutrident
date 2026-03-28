'use client'

import { HORARIO_INICIO, HORARIO_FIN } from '@/lib/constants'
import type { CitaConPacienteSerializada } from '@/types'
import FranjaHoraria from './FranjaHoraria'

const DIAS_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES_ES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

interface Props {
  dia: Date
  citas: CitaConPacienteSerializada[]
  onNuevaCita: (horaInicio: Date) => void
  onEditarCita: (cita: CitaConPacienteSerializada) => void
}

/**
 * Verifica si una hora específica está ocupada por alguna cita,
 * considerando la duración de cada cita.
 */
function esHoraOcupada(hora: number, citas: CitaConPacienteSerializada[]): boolean {
  return citas.some((c) => {
    const inicioCita = new Date(c.fechaHora).getHours()
    const finCita = inicioCita + c.duracion
    return hora >= inicioCita && hora < finCita
  })
}

/**
 * Obtiene la cita que ocupa una hora específica (para citas multi-hora)
 */
function getCitaEnHora(hora: number, citas: CitaConPacienteSerializada[]): CitaConPacienteSerializada | null {
  const cita = citas.find((c) => {
    const inicioCita = new Date(c.fechaHora).getHours()
    const finCita = inicioCita + c.duracion
    return hora >= inicioCita && hora < finCita
  })
  return cita || null
}

export default function VistaDiaria({ dia, citas, onNuevaCita, onEditarCita }: Props) {
  // Calcular rango de horas: puede extenderse si hay citas fuera del horario
  const horasCitas = citas.map((c) => new Date(c.fechaHora).getHours())
  const minHora = Math.min(HORARIO_INICIO, ...horasCitas)
  const maxHoraFin = citas.reduce((max, c) => {
    const fin = new Date(c.fechaHora).getHours() + c.duracion
    return Math.max(max, fin)
  }, HORARIO_FIN)

  const horas = Array.from({ length: maxHoraFin - minHora }, (_, i) => minHora + i)

  const etiquetaDia = `${DIAS_ES[dia.getDay()]}, ${dia.getDate()} de ${MESES_ES[dia.getMonth()]}`

  return (
    <div className="flex flex-col h-full">
      {/* Cabecera del día */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 capitalize">{etiquetaDia}</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {citas.length === 0
              ? 'Sin citas para este día'
              : `${citas.length} cita${citas.length > 1 ? 's' : ''}`}
          </p>
        </div>
      </div>

      {/* Grid de horas */}
      <div className="flex-1 overflow-y-auto">
        {horas.map((hora) => {
          // Citas que comienzan EXACTAMENTE en esta hora (para mostrar)
          const citasQueComienzan = citas.filter(
            (c) => new Date(c.fechaHora).getHours() === hora
          )

          // Verificar si esta hora está ocupada por alguna cita (incluyendo multi-hora)
          const estaOcupada = esHoraOcupada(hora, citas)

          // Obtener la cita que ocupa esta hora (puede ser una cita que comenzó antes)
          const citaOcupando = getCitaEnHora(hora, citas)
          const citaComenzoAntes =
            citaOcupando !== null &&
            new Date(citaOcupando.fechaHora).getHours() !== hora

          return (
            <FranjaHoraria
              key={hora}
              hora={hora}
              dia={dia}
              citas={citasQueComienzan}
              estaOcupada={estaOcupada}
              citaOcupando={citaOcupando}
              citaComenzoAntes={citaComenzoAntes}
              onClickVacia={() => {
                const fecha = new Date(dia)
                fecha.setHours(hora, 0, 0, 0)
                onNuevaCita(fecha)
              }}
              onEditarCita={onEditarCita}
            />
          )
        })}
      </div>
    </div>
  )
}
