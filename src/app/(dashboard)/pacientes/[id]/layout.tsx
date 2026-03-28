import Link from 'next/link'
import { getPacienteById } from '@/lib/queries/pacientes'
import { notFound } from 'next/navigation'
import TabsPaciente from '@/components/pacientes/TabsPaciente'
import { UserIcon, PhoneIcon } from '@heroicons/react/24/outline'

interface Props {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

export default async function PacienteLayout({ children, params }: Props) {
  const { id } = await params
  const pacienteId = parseInt(id)

  if (isNaN(pacienteId)) notFound()

  const paciente = await getPacienteById(pacienteId)
  if (!paciente) notFound()

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Botón Volver */}
      <div>
        <Link
          href="/pacientes"
          className="text-sm font-medium text-zinc-500 hover:text-blue-600 transition"
        >
          &larr; Volver a pacientes
        </Link>
      </div>

      {/* Tarjeta de Encabezado Fijo */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="h-20 w-20 rounded-full bg-blue-100 flex items-center justify-center shrink-0 border-4 border-white shadow-sm ring-1 ring-zinc-100">
            <UserIcon className="h-10 w-10 text-blue-500" />
          </div>

          <div className="flex-1">
            <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">
              {paciente.nombres} {paciente.apellidos}
            </h1>
            <div className="flex items-center gap-4 mt-2">
              <span className="inline-flex items-center text-sm font-medium text-zinc-500 bg-zinc-100/80 px-2.5 py-1.5 rounded-md">
                ID Paciente: {paciente.id}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 bg-zinc-100/80 px-2.5 py-1.5 rounded-md">
                <PhoneIcon className="h-4 w-4 text-zinc-400" />
                {paciente.telefono || 'Sin teléfono'}
              </span>
            </div>
          </div>
        </div>

        {/* Client Component para las pestañas de navegación */}
        <TabsPaciente pacienteId={paciente.id} />
      </div>

      {/* Contenedor del contenido variable (page, citas, tratamientos, etc.) */}
      <div className="flex-1 rounded-2xl">
        {children}
      </div>
    </div>
  )
}
