import { prisma } from '../prisma'
import type { CrearAbonoInput, AbonoSerializado, TratamientoSerializado } from '../../types'

type AbonoConTratamientoSerializado = AbonoSerializado & {
  tratamiento: TratamientoSerializado | null
  cita: any | null
}

export async function getAbonosByTratamiento(tratamientoId: number): Promise<AbonoConTratamientoSerializado[]> {
  const abonos = await prisma.abono.findMany({
    where: { tratamientoId },
    include: { cita: true },
    orderBy: { fechaPago: 'desc' },
  })

  return abonos.map((a) => ({
    ...a,
    monto: Number(a.monto),
  }))
}

export async function getAbonosByPaciente(pacienteId: number): Promise<AbonoConTratamientoSerializado[]> {
  const abonos = await prisma.abono.findMany({
    where: { tratamiento: { pacienteId } },
    include: { tratamiento: true, cita: true },
    orderBy: { fechaPago: 'desc' },
  })

  return abonos.map((a) => ({
    ...a,
    monto: Number(a.monto),
    tratamiento: a.tratamiento ? {
      ...a.tratamiento,
      costoTotal: Number(a.tratamiento.costoTotal),
    } : null,
  }))
}

export async function crearAbono(data: CrearAbonoInput): Promise<AbonoConTratamientoSerializado> {
  const abono = await prisma.abono.create({
    data,
    include: { tratamiento: true, cita: true },
  })

  // Verificar si el tratamiento está completamente pagado
  if (abono.tratamiento && abono.tratamiento.costoTotal !== null) {
    const todosLosAbonos = await prisma.abono.findMany({
      where: { tratamientoId: abono.tratamientoId },
      select: { monto: true }
    })

    const totalPagado = todosLosAbonos.reduce((sum, a) => sum + Number(a.monto), 0)
    const costoTotal = Number(abono.tratamiento.costoTotal)

    // Si el tratamiento está pagado completamente y no es consulta, marcar como COMPLETADO
    if (totalPagado >= costoTotal && abono.tratamiento.estado === 'EN_PROGRESO') {
      await prisma.tratamiento.update({
        where: { id: abono.tratamiento.id },
        data: { estado: 'COMPLETADO' }
      })
    }
  }

  return {
    ...abono,
    monto: Number(abono.monto),
    tratamiento: abono.tratamiento ? {
      ...abono.tratamiento,
      costoTotal: Number(abono.tratamiento.costoTotal),
    } : null,
  }
}

export async function eliminarAbono(id: number) {
  return prisma.abono.delete({ where: { id } })
}