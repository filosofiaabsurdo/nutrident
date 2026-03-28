import { getTratamientosByPaciente } from '@/lib/queries/tratamientos'
import PagosClient from '@/components/pagos/PagosClient'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PacientePagosPage({ params }: Props) {
  const { id } = await params
  const pacienteId = parseInt(id)
  
  if (isNaN(pacienteId)) notFound()

  // Nota: PagosClient necesita los tratamientos para calcular el resumen y asociar abonos
  const tratamientos = await getTratamientosByPaciente(pacienteId)

  return (
    <PagosClient 
      pacienteId={pacienteId} 
      tratamientos={tratamientos} 
    />
  )
}
