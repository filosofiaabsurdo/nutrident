import { getPacientes } from '@/lib/queries/pacientes'
import BuscadorPacientes from '@/components/pacientes/BuscadorPacientes'
import TablaListaPacientes from '@/components/pacientes/TablaListaPacientes'

export const metadata = {
  title: 'Pacientes | NutriDent',
}

interface Props {
  searchParams: Promise<{ q?: string }>
}

export default async function PacientesPage({ searchParams }: Props) {
  const { q } = await searchParams
  const pacientes = await getPacientes(q)

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Pacientes</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Gestiona la información y el historial clínico de tus pacientes.
          </p>
        </div>
      </div>

      {/* Controles de Búsqueda y Botón Nuevo */}
      <div className="flex bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
        <BuscadorPacientes defaultValue={q} />
      </div>

      {/* Tabla de Resultados */}
      <div className="flex-1 bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <TablaListaPacientes pacientes={pacientes} query={q} />
      </div>
    </div>
  )
}
