import Link from 'next/link'
import { ChevronRightIcon, UserCircleIcon } from '@heroicons/react/24/outline'
import type { Paciente } from '@/types'

interface Props {
  pacientes: Paciente[]
  query?: string
}

export default function TablaListaPacientes({ pacientes, query }: Props) {
  if (pacientes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center mb-4">
          <UserCircleIcon className="h-6 w-6 text-zinc-400" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-900">No se encontraron pacientes</h3>
        <p className="mt-1 text-sm text-zinc-500 max-w-sm">
          {query
            ? `No hay resultados para "${query}". Intenta con otro término o crea un nuevo paciente.`
            : 'Tu clínica aún no tiene pacientes registrados. Haz clic en "Nuevo paciente" para empezar.'}
        </p>
      </div>
    )
  }

  return (
    <div className="w-full">
      <table className="w-full text-left text-sm text-zinc-600">
        <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase tracking-wider border-b border-zinc-200">
          <tr>
            <th scope="col" className="px-6 py-4 font-medium">Nombre completo</th>
            <th scope="col" className="px-6 py-4 font-medium">Teléfono</th>
            <th scope="col" className="px-6 py-4 font-medium text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {pacientes.map((p) => (
            <tr
              key={p.id}
              className="group hover:bg-blue-50/50 transition-colors cursor-pointer"
            >
              <td className="px-6 py-4 w-1/2">
                <Link
                  href={`/pacientes/${p.id}/citas`}
                  className="flex items-center gap-3 w-full"
                >
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    <span className="text-blue-700 font-bold text-xs uppercase">
                      {p.nombres.charAt(0)}{p.apellidos.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-zinc-900 group-hover:text-blue-600 transition-colors">
                      {p.apellidos}, {p.nombres}
                    </span>
                    <p className="text-xs text-zinc-400 mt-0.5">ID: {p.id}</p>
                  </div>
                </Link>
              </td>
              <td className="px-6 py-4 text-zinc-500">
                {p.telefono ? p.telefono : <span className="text-zinc-300 italic">No registrado</span>}
              </td>
              <td className="px-6 py-4 text-right">
                <Link
                  href={`/pacientes/${p.id}/citas`}
                  className="inline-flex items-center justify-center p-2 rounded-lg text-zinc-400 opacity-0 group-hover:opacity-100 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all"
                  title="Ver perfil"
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
