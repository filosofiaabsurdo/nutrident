import { NextResponse } from 'next/server'
import { getCatalogoTratamientos, crearCatalogoTratamiento } from '@/lib/queries/catalogo-tratamientos'
import { z } from 'zod'

const catalogoSchema = z.object({
  nombre: z.string().min(1, 'Nombre requerido'),
  esConsulta: z.boolean().optional(),
})

// GET /api/catalogo-tratamientos
export async function GET() {
  try {
    const tratamientos = await getCatalogoTratamientos()
    return NextResponse.json(tratamientos)
  } catch (err) {
    return NextResponse.json(
      { error: 'Error al obtener catálogo de tratamientos' },
      { status: 500 }
    )
  }
}

// POST /api/catalogo-tratamientos
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = catalogoSchema.parse(body)
    const tratamiento = await crearCatalogoTratamiento(data)
    return NextResponse.json(tratamiento, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error al crear tratamiento del catálogo' },
      { status: 400 }
    )
  }
}
