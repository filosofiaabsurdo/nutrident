'use client'

import type { CitaConPacienteSerializada } from '@/types'

const COLORES_ESTADO: Record<string, string> = {
  PROGRAMADA: 'bg-blue-50 border-blue-300 text-blue-800',
  COMPLETADA: 'bg-emerald-50 border-emerald-300 text-emerald-800',
}

interface Props {
  hora: number
  dia: Date
  citas: CitaConPacienteSerializada[]
  estaOcupada: boolean
  citaOcupando: CitaConPacienteSerializada | null
  citaComenzoAntes: boolean
  onClickVacia: () => void
  onEditarCita: (cita: CitaConPacienteSerializada) => void
}

export default function FranjaHoraria({
  hora,
  citas,
  estaOcupada,
  citaOcupando,
  citaComenzoAntes,
  onClickVacia,
  onEditarCita,
}: Props) {
  const etiquetaHora = `${String(hora).padStart(2, '0')}:00`
  const esHoraActual = new Date().getHours() === hora

  // Determinar si esta franja es clickeable
  const esClickeable = !estaOcupada || (citaComenzoAntes && citas.length === 0)
  const mostrarCita = citaOcupando && citaComenzoAntes

  return (
    <div
      className={[
        'flex border-b border-zinc-50 min-h-[56px] group transition-colors',
        esHoraActual ? 'bg-blue-50/40' : 'hover:bg-zinc-50/60',
        estaOcupada && !citaComenzoAntes ? 'bg-zinc-100/50' : '',
      ].join(' ')}
    >
      {/* Etiqueta de hora */}
      <div className="w-16 shrink-0 pt-2 px-2 text-right">
        <span
          className={[
            'text-[11px] font-medium',
            esHoraActual
              ? 'text-blue-500'
              : estaOcupada
                ? 'text-zinc-300'
                : 'text-zinc-400',
          ].join(' ')}
        >
          {etiquetaHora}
        </span>
      </div>

      {/* Área de contenido */}
      <div
        className={[
          'flex-1 flex flex-col gap-1 py-1 px-2',
          esClickeable ? 'cursor-pointer' : 'cursor-not-allowed',
        ].join(' ')}
        onClick={esClickeable && citas.length === 0 ? onClickVacia : undefined}
      >
        {citas.length === 0 && !citaOcupando ? (
          // Zona vacía: clic para crear cita
          <div
            className={[
              'h-full flex items-center transition-opacity',
              estaOcupada ? 'opacity-0' : 'opacity-0 group-hover:opacity-100',
            ].join(' ')}
          >
            <span
              className={[
                'text-[11px] select-none',
                estaOcupada ? 'text-zinc-300' : 'text-zinc-400',
              ].join(' ')}
            >
              {estaOcupada ? 'Bloqueado' : 'Haz clic para agendar'}
            </span>
          </div>
        ) : (
          <>
            {/* Mostrar cita si comenzó en esta hora O si es continuación de cita multi-hora */}
            {(citas.length > 0 || mostrarCita) && (
              <button
                onClick={() => onEditarCita(mostrarCita ? citaOcupando! : citas[0])}
                className={[
                  'text-left w-full rounded-lg border px-3 py-1.5 text-xs font-medium transition-all hover:shadow-sm active:scale-[0.98]',
                  COLORES_ESTADO[(mostrarCita ? citaOcupando! : citas[0]).estado] ?? COLORES_ESTADO.PROGRAMADA,
                  citaComenzoAntes ? 'opacity-60 border-dashed' : '',
                ].join(' ')}
              >
                <div className="font-semibold truncate">
                  {(mostrarCita ? citaOcupando! : citas[0]).paciente.nombres}{' '}
                  {(mostrarCita ? citaOcupando! : citas[0]).paciente.apellidos}
                </div>
                {(mostrarCita ? citaOcupando! : citas[0]).tratamiento && (
                  <div className="truncate opacity-70 mt-0.5">
                    {(mostrarCita ? citaOcupando! : citas[0]).tratamiento?.catalogo?.nombre || 'Sin tratamiento'}
                  </div>
                )}
                <div className="mt-0.5 opacity-60">
                  {String(new Date((mostrarCita ? citaOcupando! : citas[0]).fechaHora).getHours()).padStart(2, '0')}:00{' '}
                  →{' '}
                  {String(
                    new Date((mostrarCita ? citaOcupando! : citas[0]).fechaHora).getHours() +
                      (mostrarCita ? citaOcupando! : citas[0]).duracion
                  ).padStart(2, '0')}:00
                </div>
                {citaComenzoAntes && (
                  <div className="text-[10px] text-zinc-400 mt-1 italic">
                    ← Continúa de cita anterior
                  </div>
                )}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
