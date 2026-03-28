import { NextResponse } from 'next/server'
import { crearCitaWizard } from '@/lib/queries/citas'
import { agendarWizardSchema } from '@/lib/validations'

// POST /api/citas
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = agendarWizardSchema.parse(body)
    const cita = await crearCitaWizard(data)
    return NextResponse.json(cita, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al agendar cita' },
      { status: 400 }
    )
  }
}
