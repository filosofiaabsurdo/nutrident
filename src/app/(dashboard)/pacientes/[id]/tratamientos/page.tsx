import { getTratamientosByPaciente } from '@/lib/queries/tratamientos'
import TratamientosClient from '@/components/tratamientos/TratamientosClient'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PacienteTratamientosPage({ params }: Props) {
  const { id } = await params
  const pacienteId = parseInt(id)
  
  if (isNaN(pacienteId)) notFound()

  const tratamientos = await getTratamientosByPaciente(pacienteId)

  return (
    <TratamientosClient 
      pacienteId={pacienteId} 
      tratamientosIniciales={tratamientos} 
    />
  )
}
