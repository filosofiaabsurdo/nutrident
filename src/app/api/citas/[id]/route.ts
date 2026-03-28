import { NextResponse } from 'next/server'
import { actualizarCita, eliminarCita } from '@/lib/queries/citas'
import { citaSchema } from '@/lib/validations'

// PUT /api/citas/[id]
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = citaSchema.partial().parse(body)
    const cita = await actualizarCita(parseInt(id), data)
    return NextResponse.json(cita)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al actualizar' },
      { status: 400 }
    )
  }
}

// DELETE /api/citas/[id]
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await eliminarCita(parseInt(id))
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al eliminar' },
      { status: 400 }
    )
  }
}
