'use client'

import { useState } from 'react'
import {
  CheckCircleIcon,
  EllipsisHorizontalIcon,
  PencilSquareIcon,
  TrashIcon
} from '@heroicons/react/24/outline'
import type { TratamientoConAbonosSerializado } from '@/types'

const ESTADOS: Record<string, { label: string; class: string }> = {
  EN_PROGRESO: { label: 'En progreso', class: 'bg-blue-50 text-blue-700 border-blue-200' },
  COMPLETADO: { label: 'Completado', class: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CANCELADO: { label: 'Cancelado', class: 'bg-zinc-100 text-zinc-600 border-zinc-200' },
}

interface Props {
  tratamientos: TratamientoConAbonosSerializado[]
  onEditar: (t: TratamientoConAbonosSerializado) => void
  onEliminar: (id: number) => void
}

export default function TablaTratamientos({ tratamientos, onEditar, onEliminar }: Props) {
  const [menuAbierto, setMenuAbierto] = useState<number | null>(null)

  if (tratamientos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-2xl border border-dashed border-zinc-300">
        <p className="text-sm text-zinc-500">No hay planes de tratamiento registrados.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
      <table className="w-full text-left text-sm text-zinc-600">
        <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase tracking-wider border-b border-zinc-200">
          <tr>
            <th scope="col" className="px-6 py-4 font-medium">Tratamiento</th>
            <th scope="col" className="px-6 py-4 font-medium">Estado</th>
            <th scope="col" className="px-6 py-4 font-medium">Costo Total</th>
            <th scope="col" className="px-6 py-4 font-medium">Pagado</th>
            <th scope="col" className="px-6 py-4 font-medium text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {tratamientos.map((t) => {
            const pagado = t.abonos.reduce((sum, a) => sum + a.monto, 0)
            const porcentaje = t.costoTotal > 0 ? Math.min(100, (pagado / t.costoTotal) * 100) : 100
            const estadoCfg = ESTADOS[t.estado] || ESTADOS.EN_PROGRESO

            return (
              <tr key={t.id} className="hover:bg-zinc-50/50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="font-semibold text-zinc-900 group-hover:text-blue-600 transition-colors">
                    {t.catalogo.nombre}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">ID: {t.id}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${estadoCfg.class}`}>
                    {estadoCfg.label}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-zinc-900">
                  S/. {t.costoTotal.toFixed(2)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1.5 w-32">
                    <div className="flex justify-between text-[10px] font-medium">
                      <span className="text-zinc-500">S/. {pagado.toFixed(2)}</span>
                      <span className={porcentaje === 100 ? 'text-emerald-600' : 'text-zinc-400'}>
                        {porcentaje.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${porcentaje === 100 ? 'bg-emerald-500' : 'bg-blue-600'}`}
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="relative inline-block text-left">
                    <button
                      onClick={() => setMenuAbierto(menuAbierto === t.id ? null : t.id)}
                      className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition"
                    >
                      <EllipsisHorizontalIcon className="h-5 w-5" />
                    </button>

                    {menuAbierto === t.id && (
                      <div className="absolute right-0 z-10 mt-2 w-36 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none border border-zinc-100 overflow-hidden">
                        <div className="py-1">
                          <button
                            onClick={() => { onEditar(t); setMenuAbierto(null); }}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-50 w-full text-left"
                          >
                            <PencilSquareIcon className="h-4 w-4" /> Editar
                          </button>
                          <button
                            onClick={() => { onEliminar(t.id); setMenuAbierto(null); }}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 w-full text-left"
                          >
                            <TrashIcon className="h-4 w-4" /> Eliminar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
