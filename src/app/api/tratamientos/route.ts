import { NextResponse } from 'next/server'
import { crearTratamiento, getTratamientosByPaciente } from '@/lib/queries/tratamientos'
import { tratamientoSchema } from '@/lib/validations'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const pacienteId = searchParams.get('pacienteId')
  const estado = searchParams.get('estado')

  if (!pacienteId) {
    return NextResponse.json({ error: 'Falta pacienteId' }, { status: 400 })
  }

  try {
    let tratamientos = await getTratamientosByPaciente(parseInt(pacienteId))
    
    // Filtrar por estado si se provee
    if (estado) {
      tratamientos = tratamientos.filter(t => t.estado === estado)
    }

    return NextResponse.json(tratamientos)
  } catch (err) {
    return NextResponse.json({ error: 'Error al obtener tratamientos' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = tratamientoSchema.parse(body)
    const tratamiento = await crearTratamiento(data)
    return NextResponse.json(tratamiento, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al crear tratamiento' },
      { status: 400 }
    )
  }
}
