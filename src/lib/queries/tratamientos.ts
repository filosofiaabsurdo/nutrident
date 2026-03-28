import { prisma } from '../prisma'
import type { CrearTratamientoInput, TratamientoSerializado, AbonoSerializado, CatalogoTratamiento } from '../../types'

type TratamientoConAbonosSerializado = TratamientoSerializado & {
  abonos: AbonoSerializado[]
  citas: any[]
}

export async function getTratamientosByPaciente(pacienteId: number): Promise<TratamientoConAbonosSerializado[]> {
  const tratamientos = await prisma.tratamiento.findMany({
    where: { pacienteId },
    include: { abonos: true, citas: true, catalogo: true },
    orderBy: { id: 'desc' },
  })

  return tratamientos.map((t) => ({
    ...t,
    costoTotal: t.costoTotal ? Number(t.costoTotal) : 0,
    catalogo: t.catalogo as CatalogoTratamiento,
    abonos: t.abonos.map((a) => ({
      ...a,
      monto: Number(a.monto),
    })),
  }))
}

export async function getTratamientoById(id: number): Promise<TratamientoConAbonosSerializado | null> {
  const tratamiento = await prisma.tratamiento.findUnique({
    where: { id },
    include: { abonos: true, citas: { include: { paciente: true } }, catalogo: true },
  })

  if (!tratamiento) return null

  return {
    ...tratamiento,
    costoTotal: tratamiento.costoTotal ? Number(tratamiento.costoTotal) : 0,
    catalogo: tratamiento.catalogo as CatalogoTratamiento,
    abonos: tratamiento.abonos.map((a) => ({
      ...a,
      monto: Number(a.monto),
    })),
  }
}

export async function crearTratamiento(data: CrearTratamientoInput): Promise<TratamientoConAbonosSerializado> {
  // Validar que no haya más de un tratamiento activo por paciente
  const activos = await prisma.tratamiento.count({
    where: {
      pacienteId: data.pacienteId,
      estado: 'EN_PROGRESO'
    }
  })

  // Obtener el catálogo para verificar si es consulta
  const catalogo = await prisma.catalogoTratamiento.findUnique({
    where: { id: data.catalogoId }
  })

  if (!catalogo) {
    throw new Error('Catálogo de tratamiento no encontrado')
  }

  // Si no es consulta y ya hay un tratamiento activo, rechazar
  if (!catalogo.esConsulta && activos > 0) {
    throw new Error('El paciente ya tiene un tratamiento en curso. Solo se permite un tratamiento activo a la vez.')
  }

  const tratamiento = await prisma.tratamiento.create({
    data: {
      pacienteId: data.pacienteId,
      catalogoId: data.catalogoId,
      costoTotal: data.costoTotal ?? null,
      estado: 'EN_PROGRESO',
    },
    include: { abonos: true, catalogo: true },
  })

  return {
    ...tratamiento,
    costoTotal: tratamiento.costoTotal ? Number(tratamiento.costoTotal) : 0,
    catalogo: tratamiento.catalogo as CatalogoTratamiento,
    abonos: tratamiento.abonos.map((a) => ({
      ...a,
      monto: Number(a.monto),
    })),
  }
}

export async function actualizarTratamiento(id: number, data: Partial<CrearTratamientoInput> & { estado?: any }): Promise<TratamientoConAbonosSerializado> {
  const tratamiento = await prisma.tratamiento.update({
    where: { id },
    data,
    include: { abonos: true, catalogo: true },
  })

  return {
    ...tratamiento,
    costoTotal: tratamiento.costoTotal ? Number(tratamiento.costoTotal) : 0,
    catalogo: tratamiento.catalogo as CatalogoTratamiento,
    abonos: tratamiento.abonos.map((a) => ({
      ...a,
      monto: Number(a.monto),
    })),
  }
}

export async function eliminarTratamiento(id: number) {
  return prisma.tratamiento.delete({ where: { id } })
}