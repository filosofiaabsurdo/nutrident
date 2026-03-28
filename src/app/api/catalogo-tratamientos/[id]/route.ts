import { NextResponse } from 'next/server'
import {
  getCatalogoTratamientoById,
  actualizarCatalogoTratamiento,
  eliminarCatalogoTratamiento,
} from '@/lib/queries/catalogo-tratamientos'
import { z } from 'zod'

const catalogoUpdateSchema = z.object({
  nombre: z.string().min(1).optional(),
  esConsulta: z.boolean().optional(),
})

// GET /api/catalogo-tratamientos/[id]
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const tratamiento = await getCatalogoTratamientoById(parseInt(id))
    if (!tratamiento) {
      return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
    }
    return NextResponse.json(tratamiento)
  } catch (err) {
    return NextResponse.json(
      { error: 'Error al obtener tratamiento del catálogo' },
      { status: 500 }
    )
  }
}

// PUT /api/catalogo-tratamientos/[id]
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const data = catalogoUpdateSchema.parse(body)
    const tratamiento = await actualizarCatalogoTratamiento(parseInt(id), data)
    return NextResponse.json(tratamiento)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al actualizar' },
      { status: 400 }
    )
  }
}

// DELETE /api/catalogo-tratamientos/[id]
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await eliminarCatalogoTratamiento(parseInt(id))
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al eliminar' },
      { status: 400 }
    )
  }
}
