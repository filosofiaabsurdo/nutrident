import { NextResponse } from 'next/server'
import { crearAbono, getAbonosByTratamiento } from '@/lib/queries/pagos'
import { abonoSchema } from '@/lib/validations'

// GET /api/pagos?tratamientoId=X
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const tratamientoId = searchParams.get('tratamientoId')
  if (!tratamientoId) {
    return NextResponse.json({ error: 'Falta tratamientoId' }, { status: 400 })
  }
  const abonos = await getAbonosByTratamiento(parseInt(tratamientoId))
  return NextResponse.json(abonos)
}

// POST /api/pagos  — body: { tratamientoId, citaId?, monto }
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = abonoSchema.parse(body)
    const abono = await crearAbono(data)
    return NextResponse.json(abono, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al registrar abono' },
      { status: 400 }
    )
  }
}
