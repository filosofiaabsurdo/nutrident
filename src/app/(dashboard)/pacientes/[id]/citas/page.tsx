import { getPacienteById } from '@/lib/queries/pacientes'
import { notFound } from 'next/navigation'
import PacienteCitasClient from '@/components/citas/PacienteCitasClient'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PacienteCitasPage({ params }: Props) {
  const { id } = await params
  const paciente = await getPacienteById(parseInt(id))

  if (!paciente) notFound()

  return (
    <PacienteCitasClient
      pacienteId={paciente.id}
      citasIniciales={paciente.citas}
    />
  )
}
