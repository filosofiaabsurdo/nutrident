import { getPacienteById } from '@/lib/queries/pacientes'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PacienteOdontogramaPage({ params }: Props) {
  const { id } = await params
  const paciente = await getPacienteById(parseInt(id))
  
  if (!paciente) notFound()

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
      <div className="px-6 py-5 border-b border-zinc-100 flex justify-between items-center">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">Odontograma</h3>
          <p className="text-sm text-zinc-500 mt-1">
            Registro dental interactivo de {paciente.nombres}.
          </p>
        </div>
        <div className="flex gap-2">
          {/* Aquí irán botones de "Guardar", "Exportar PDF", etc. */}
        </div>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-zinc-50/30">
        <div className="h-16 w-16 mb-4 rounded-full bg-blue-100 flex justify-center items-center text-blue-500 mx-auto">
          🦷
        </div>
        <h4 className="text-sm font-semibold text-zinc-900 mb-1">
          Módulo de Odontograma
        </h4>
        <p className="text-sm text-zinc-500 max-w-sm">
          Este espacio está reservado para el Client Component <code>OdontogramaClient.tsx</code>. Se construirá en la siguiente fase respetando la estructura con los 32 dientes y sus 5 caras.
        </p>
      </div>
    </div>
  )
}
