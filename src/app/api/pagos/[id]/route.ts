import { NextResponse } from 'next/server'
import { eliminarAbono } from '@/lib/queries/pagos'

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await eliminarAbono(parseInt(id))
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al eliminar abono' },
      { status: 400 }
    )
  }
}
