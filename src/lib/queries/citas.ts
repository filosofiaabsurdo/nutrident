import { prisma } from '../prisma'
import type { CrearCitaInput, CitaConPacienteSerializada, TratamientoSerializado, AbonoSerializado, CatalogoTratamiento } from '../../types'

type CitaConRelacionesSerializada = CitaConPacienteSerializada & {
  paciente: any
  tratamiento: (TratamientoSerializado & { catalogo: CatalogoTratamiento }) | null
  abonos: AbonoSerializado[]
}

function serializarCita(cita: any): CitaConRelacionesSerializada {
  return {
    ...cita,
    tratamiento: cita.tratamiento ? {
      ...cita.tratamiento,
      costoTotal: cita.tratamiento.costoTotal ? Number(cita.tratamiento.costoTotal) : 0,
      catalogo: cita.tratamiento.catalogo as CatalogoTratamiento,
    } : null,
    abonos: cita.abonos.map((a: any) => ({
      ...a,
      monto: Number(a.monto),
    })),
  }
}

export async function getCitasByMes(year: number, month: number): Promise<CitaConRelacionesSerializada[]> {
  const inicio = new Date(year, month - 1, 1)
  const fin = new Date(year, month, 1)

  const citas = await prisma.cita.findMany({
    where: { fechaHora: { gte: inicio, lt: fin } },
    include: { paciente: true, tratamiento: { include: { catalogo: true } }, abonos: true },
    orderBy: { fechaHora: 'asc' },
  })

  return citas.map(serializarCita)
}

export async function getCitasByFecha(fecha: Date): Promise<CitaConRelacionesSerializada[]> {
  const inicio = new Date(fecha)
  inicio.setHours(0, 0, 0, 0)
  const fin = new Date(fecha)
  fin.setHours(23, 59, 59, 999)

  const citas = await prisma.cita.findMany({
    where: { fechaHora: { gte: inicio, lte: fin } },
    include: { paciente: true, tratamiento: { include: { catalogo: true } }, abonos: true },
    orderBy: { fechaHora: 'asc' },
  })

  return citas.map(serializarCita)
}

export async function getCitasByPaciente(pacienteId: number): Promise<CitaConRelacionesSerializada[]> {
  const citas = await prisma.cita.findMany({
    where: { pacienteId },
    include: { tratamiento: { include: { catalogo: true } }, abonos: true },
    orderBy: { fechaHora: 'desc' },
  })

  return citas.map(serializarCita)
}

export async function crearCita(data: CrearCitaInput): Promise<CitaConRelacionesSerializada> {
  const cita = await prisma.cita.create({
    data,
    include: { paciente: true, tratamiento: { include: { catalogo: true } }, abonos: true },
  })

  return serializarCita(cita)
}

export async function actualizarCita(id: number, data: Partial<CrearCitaInput>): Promise<CitaConRelacionesSerializada> {
  const cita = await prisma.cita.update({
    where: { id },
    data,
    include: { paciente: true, tratamiento: { include: { catalogo: true } }, abonos: true },
  })

  return serializarCita(cita)
}

export async function eliminarCita(id: number) {
  return prisma.cita.delete({ where: { id } })
}

export async function crearCitaWizard(data: any): Promise<CitaConRelacionesSerializada> {
  const cita = await prisma.$transaction(async (tx) => {
    let tratamientoId = data.tratamientoId

    // 1. Crear Tratamiento si viene nuevoTratamiento y no hay ID
    if (!tratamientoId && data.nuevoTratamiento) {
      const t = await tx.tratamiento.create({
        data: {
          pacienteId: data.pacienteId,
          catalogoId: data.nuevoTratamiento.catalogoId,
          costoTotal: data.nuevoTratamiento.costoTotal ?? null,
          estado: 'EN_PROGRESO',
        }
      })
      tratamientoId = t.id
    }

    // 2. Crear Cita (sin includes para evitar queries paralelas)
    const citaCreada = await tx.cita.create({
      data: {
        pacienteId: data.pacienteId,
        tratamientoId: tratamientoId,
        fechaHora: data.fechaHora,
        duracion: data.duracion,
        estado: data.estado || 'PROGRAMADA',
        adelanto: data.abonoInicial ? parseFloat(data.abonoInicial) : null,
      },
    })

    // 3. Crear Abono si el abonoInicial es mayor a 0 y hay un tratamiento
    if (data.abonoInicial && data.abonoInicial > 0 && tratamientoId) {
      await tx.abono.create({
        data: {
          tratamientoId: tratamientoId,
          citaId: citaCreada.id,
          monto: data.abonoInicial,
        }
      })
    }

    return citaCreada
  })

  // Recargar datos con includes FUERA de la transacción
  const citaCompleta = await prisma.cita.findUnique({
    where: { id: cita.id },
    include: { paciente: true, tratamiento: { include: { catalogo: true } }, abonos: true },
  })

  if (!citaCompleta) {
    throw new Error('Cita no encontrada después de crear')
  }

  return serializarCita(citaCompleta)
}