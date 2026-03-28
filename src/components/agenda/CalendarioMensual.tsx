'use client'

import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const DIAS_SEMANA = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']

interface Props {
  mes: number        // 0-indexed
  año: number
  diaSeleccionado: Date
  diasConCitas: Set<string>
  onSeleccionarDia: (dia: Date) => void
  onIrMesAnterior: () => void
  onIrMesSiguiente: () => void
}

export default function CalendarioMensual({
  mes, año, diaSeleccionado, diasConCitas,
  onSeleccionarDia, onIrMesAnterior, onIrMesSiguiente,
}: Props) {
  const hoy = new Date()

  // Primer día del mes (lunes como inicio de semana)
  const primerDia = new Date(año, mes, 1)
  // Día de la semana del primero (0=Dom → convertir a lunes primero)
  let offsetInicio = primerDia.getDay() - 1
  if (offsetInicio < 0) offsetInicio = 6

  const diasEnMes = new Date(año, mes + 1, 0).getDate()

  // Construir las celdas del grid
  const celdas: (Date | null)[] = [
    ...Array(offsetInicio).fill(null),
    ...Array.from({ length: diasEnMes }, (_, i) => new Date(año, mes, i + 1)),
  ]

  function esDiaSeleccionado(dia: Date) {
    return (
      dia.getDate() === diaSeleccionado.getDate() &&
      dia.getMonth() === diaSeleccionado.getMonth() &&
      dia.getFullYear() === diaSeleccionado.getFullYear()
    )
  }

  function esHoy(dia: Date) {
    return (
      dia.getDate() === hoy.getDate() &&
      dia.getMonth() === hoy.getMonth() &&
      dia.getFullYear() === hoy.getFullYear()
    )
  }

  function tieneCitas(dia: Date) {
    return diasConCitas.has(`${dia.getFullYear()}-${dia.getMonth()}-${dia.getDate()}`)
  }

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-4">
      {/* Encabezado: mes / año + navegación */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onIrMesAnterior}
          className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800 transition-colors"
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <h2 className="text-sm font-semibold text-zinc-900">
          {MESES[mes]} {año}
        </h2>
        <button
          onClick={onIrMesSiguiente}
          className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800 transition-colors"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Cabecera días de semana */}
      <div className="grid grid-cols-7 mb-1">
        {DIAS_SEMANA.map((d) => (
          <div key={d} className="text-center text-[10px] font-medium text-zinc-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Celdas del mes */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {celdas.map((dia, i) => {
          if (!dia) return <div key={`empty-${i}`} />

          const seleccionado = esDiaSeleccionado(dia)
          const hoyFlag = esHoy(dia)
          const conCitas = tieneCitas(dia)

          return (
            <button
              key={dia.toISOString()}
              onClick={() => onSeleccionarDia(dia)}
              className={[
                'relative flex flex-col items-center justify-center rounded-lg h-8 w-full text-xs font-medium transition-all',
                seleccionado
                  ? 'bg-blue-600 text-white shadow-md'
                  : hoyFlag
                    ? 'border border-blue-400 text-blue-600 hover:bg-blue-50'
                    : 'text-zinc-700 hover:bg-zinc-100',
              ].join(' ')}
            >
              {dia.getDate()}
              {/* Punto indicador de cita */}
              {conCitas && !seleccionado && (
                <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-blue-500" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
