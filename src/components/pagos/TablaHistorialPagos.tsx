'use client'

import { TrashIcon } from '@heroicons/react/24/outline'
import type { AbonoSerializado, TratamientoSerializado } from '@/types'

interface AbonoConTratamiento extends AbonoSerializado {
  tratamiento?: TratamientoSerializado | null
}

interface Props {
  abonos: AbonoConTratamiento[]
  onEliminar: (id: number) => void
}

export default function TablaHistorialPagos({ abonos, onEliminar }: Props) {
  if (abonos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-2xl border border-dashed border-zinc-200">
        <p className="text-sm text-zinc-400">No hay registros de pagos aún.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden text-sm">
      <table className="w-full text-left text-zinc-600">
        <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase tracking-wider border-b border-zinc-200">
          <tr>
            <th scope="col" className="px-6 py-4 font-medium">Fecha de Pago</th>
            <th scope="col" className="px-6 py-4 font-medium">Tratamiento Vinculado</th>
            <th scope="col" className="px-6 py-4 font-medium text-right">Monto (S/.)</th>
            <th scope="col" className="px-6 py-4 font-medium text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {abonos.map((a) => (
            <tr key={a.id} className="hover:bg-zinc-50/50 transition-colors group">
              <td className="px-6 py-4 font-medium text-zinc-900">
                {new Date(a.fechaPago).toLocaleDateString('es-ES', {
                  day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </td>
              <td className="px-6 py-4 text-zinc-500 italic">
                {a.tratamiento?.catalogo?.nombre || 'Sin tratamiento'}
              </td>
              <td className="px-6 py-4 text-right font-bold text-emerald-600">
                S/. {a.monto.toFixed(2)}
              </td>
              <td className="px-6 py-4 text-right">
                <button
                  onClick={() => { if(confirm('¿Eliminar este registro de pago?')) onEliminar(a.id) }}
                  className="p-1.5 rounded-lg text-zinc-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
