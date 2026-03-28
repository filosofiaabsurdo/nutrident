'use client'

import { HORARIO_INICIO, HORARIO_FIN } from '@/lib/constants'
import { Cog6ToothIcon, ClockIcon } from '@heroicons/react/24/outline'

export default function ConfiguracionPage() {
  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white rounded-lg border border-zinc-200 shadow-sm">
          <Cog6ToothIcon className="h-6 w-6 text-zinc-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Configuración del Sistema</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Ajustes globales de la clínica y horarios de atención.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        {/* Horarios de Atención */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-100 flex items-center gap-2">
            <ClockIcon className="h-5 w-5 text-zinc-400" />
            <h3 className="text-sm font-semibold text-zinc-900">Horario de Atención</h3>
          </div>
          <div className="p-6">
            <p className="text-xs text-zinc-500 mb-4">
              Estos horarios se leen desde <code>lib/constants.ts</code> y afectan la visualización de la Agenda.
            </p>
            <div className="flex items-center justify-between py-3 border-b border-zinc-50">
              <span className="text-sm text-zinc-600">Inicio de Jornada</span>
              <span className="text-sm font-bold text-zinc-900">{HORARIO_INICIO}:00 AM</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-zinc-50">
              <span className="text-sm text-zinc-600">Fin de Jornada</span>
              <span className="text-sm font-bold text-zinc-900">{HORARIO_FIN}:00 PM</span>
            </div>
            <button 
              disabled 
              className="w-full mt-6 rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-400 cursor-not-allowed"
            >
              Editar (Próximamente)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
