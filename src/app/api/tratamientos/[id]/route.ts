import { NextResponse } from 'next/server'
import { actualizarTratamiento, eliminarTratamiento } from '@/lib/queries/tratamientos'
import { tratamientoSchema } from '@/lib/validations'

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = tratamientoSchema.partial().parse(body)
    const tratamiento = await actualizarTratamiento(parseInt(id), data)
    return NextResponse.json(tratamiento)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al actualizar tratamiento' },
      { status: 400 }
    )
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await eliminarTratamiento(parseInt(id))
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al eliminar tratamiento' },
      { status: 400 }
    )
  }
}
