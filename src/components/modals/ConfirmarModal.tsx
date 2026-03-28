'use client'

import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline'

interface Props {
  titulo: string
  mensaje: string
  confirmarTexto?: string
  tipo?: 'danger' | 'info'
  onConfirmar: () => void
  onCerrar: () => void
}

export default function ConfirmarModal({ 
  titulo, 
  mensaje, 
  confirmarTexto = 'Confirmar', 
  tipo = 'danger', 
  onConfirmar, 
  onCerrar 
}: Props) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-end p-4 pb-0">
          <button onClick={onCerrar} className="text-zinc-400 hover:text-zinc-600 transition">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        
        <div className="px-6 pb-6 text-center">
          <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full mb-4 ${
            tipo === 'danger' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
          }`}>
            <ExclamationTriangleIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          
          <h3 className="text-lg font-bold text-zinc-900">{titulo}</h3>
          <p className="mt-2 text-sm text-zinc-500">
            {mensaje}
          </p>
          
          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={onConfirmar}
              className={`w-full rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] ${
                tipo === 'danger' ? 'bg-red-600 hover:bg-red-500' : 'bg-blue-600 hover:bg-blue-500'
              }`}
            >
              {confirmarTexto}
            </button>
            <button
              type="button"
              onClick={onCerrar}
              className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-zinc-700 border border-zinc-200 hover:bg-zinc-50 transition-all"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
