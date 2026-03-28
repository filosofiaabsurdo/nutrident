'use client'

import { 
  BanknotesIcon, 
  CreditCardIcon, 
  ExclamationCircleIcon 
} from '@heroicons/react/24/outline'

interface Props {
  totalCobrado: number
  totalPagado: number
}

export default function ResumenPagos({ totalCobrado, totalPagado }: Props) {
  const saldoPendiente = totalCobrado - totalPagado
  const porcentajePagado = totalCobrado > 0 ? (totalPagado / totalCobrado) * 100 : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Total Tratamientos */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm flex flex-col justify-between h-36">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total Presupuestado</span>
          <div className="p-2 bg-zinc-50 rounded-lg">
            <CreditCardIcon className="h-5 w-5 text-zinc-400" />
          </div>
        </div>
        <div>
          <p className="text-3xl font-bold text-zinc-900 tracking-tight">S/. {totalCobrado.toFixed(2)}</p>
          <p className="text-[10px] text-zinc-400 mt-1">Suma de todos los planes de tratamiento</p>
        </div>
      </div>

      {/* Total Abonado */}
      <div className="bg-white rounded-2xl border border-emerald-100 bg-emerald-50/20 p-6 shadow-sm flex flex-col justify-between h-36">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Total Cobrado</span>
          <div className="p-2 bg-emerald-100/50 rounded-lg">
            <BanknotesIcon className="h-5 w-5 text-emerald-600" />
          </div>
        </div>
        <div>
          <p className="text-3xl font-bold text-emerald-700 tracking-tight">S/. {totalPagado.toFixed(2)}</p>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1 bg-emerald-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 transition-all duration-700" 
                style={{ width: `${porcentajePagado}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-emerald-600">{porcentajePagado.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* Saldo Deudor */}
      <div className={`rounded-2xl border p-6 shadow-sm flex flex-col justify-between h-36 transition-colors ${
        saldoPendiente > 0 
          ? 'bg-amber-50/40 border-amber-200' 
          : 'bg-white border-zinc-200'
      }`}>
        <div className="flex items-center justify-between">
          <span className={`text-xs font-semibold uppercase tracking-wider ${
            saldoPendiente > 0 ? 'text-amber-800' : 'text-zinc-500'
          }`}>
            Saldo Pendiente
          </span>
          <div className={`p-2 rounded-lg ${saldoPendiente > 0 ? 'bg-amber-100/50' : 'bg-zinc-50'}`}>
            <ExclamationCircleIcon className={`h-5 w-5 ${saldoPendiente > 0 ? 'text-amber-600' : 'text-zinc-400'}`} />
          </div>
        </div>
        <div>
          <p className={`text-3xl font-bold tracking-tight ${
            saldoPendiente > 0 ? 'text-amber-700' : 'text-zinc-900'
          }`}>
            S/. {saldoPendiente.toFixed(2)}
          </p>
          <p className={`text-[10px] mt-1 ${saldoPendiente > 0 ? 'text-amber-600/70' : 'text-zinc-400'}`}>
            {saldoPendiente > 0 ? 'Monto pendiente por cobrar' : 'Cuenta al día'}
          </p>
        </div>
      </div>
    </div>
  )
}
