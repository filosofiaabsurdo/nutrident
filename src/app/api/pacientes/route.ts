import { NextResponse } from 'next/server'
import { getPacientes, crearPaciente } from '@/lib/queries/pacientes'
import { pacienteSchema } from '@/lib/validations'

// GET /api/pacientes — usado por el modal de citas para llenar el select
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const busqueda = searchParams.get('q') ?? undefined
  const pacientes = await getPacientes(busqueda)
  return NextResponse.json(pacientes)
}

// POST /api/pacientes — crear nuevo paciente
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = pacienteSchema.parse(body)
    const paciente = await crearPaciente(data)
    return NextResponse.json(paciente, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al crear paciente' },
      { status: 400 }
    )
  }
}
