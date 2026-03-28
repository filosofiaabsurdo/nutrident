import type { CitaConPacienteSerializada } from '@/types'

interface Props {
  citas: CitaConPacienteSerializada[]
}

export default function TablaHistorialCitas({ citas }: Props) {
  if (citas.length === 0) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-zinc-200">
        <p className="text-sm text-zinc-500">Este paciente aún no tiene citas registradas.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
      <table className="w-full text-left text-sm text-zinc-600">
        <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase tracking-wider border-b border-zinc-200">
          <tr>
            <th scope="col" className="px-6 py-4 font-medium">Fecha y Hora</th>
            <th scope="col" className="px-6 py-4 font-medium">Tratamiento</th>
            <th scope="col" className="px-6 py-4 font-medium">Duración</th>
            <th scope="col" className="px-6 py-4 font-medium">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {citas.map((cita) => (
            <tr key={cita.id} className="hover:bg-zinc-50/50 transition-colors">
              <td className="px-6 py-4 font-medium text-zinc-900">
                {new Date(cita.fechaHora).toLocaleString('es-ES', {
                  dateStyle: 'medium',
                  timeStyle: 'short'
                })}
              </td>
              <td className="px-6 py-4">
                {cita.tratamiento?.catalogo?.nombre || <span className="text-zinc-400 italic">Sin tratamiento</span>}
              </td>
              <td className="px-6 py-4">
                {cita.duracion} hora{cita.duracion > 1 ? 's' : ''}
              </td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  cita.estado === 'COMPLETADA' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                  'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  {cita.estado}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
