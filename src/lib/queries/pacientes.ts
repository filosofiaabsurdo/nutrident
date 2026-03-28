import { prisma } from '../prisma'
import type { CrearPacienteInput, Paciente, TratamientoSerializado, AbonoSerializado, CitaConPacienteSerializada, CatalogoTratamiento } from '../../types'

type PacienteConRelacionesSerializado = Paciente & {
  citas: (CitaConPacienteSerializada & {
    tratamiento: (TratamientoSerializado & { catalogo: CatalogoTratamiento }) | null
    abonos: AbonoSerializado[]
  })[]
  tratamientos: (TratamientoSerializado & {
    catalogo: CatalogoTratamiento
    abonos: AbonoSerializado[]
  })[]
  odontograma: any | null
}

function serializarTratamiento(t: any) {
  return {
    ...t,
    costoTotal: t.costoTotal ? Number(t.costoTotal) : 0,
    catalogo: t.catalogo as CatalogoTratamiento,
    abonos: t.abonos.map((a: any) => ({
      ...a,
      monto: Number(a.monto),
    })),
  }
}

function serializarCita(c: any) {
  return {
    ...c,
    tratamiento: c.tratamiento ? {
      ...c.tratamiento,
      costoTotal: c.tratamiento.costoTotal ? Number(c.tratamiento.costoTotal) : 0,
      catalogo: c.tratamiento.catalogo as CatalogoTratamiento,
    } : null,
    abonos: c.abonos.map((a: any) => ({
      ...a,
      monto: Number(a.monto),
    })),
  }
}

export async function getPacientes(busqueda?: string) {
  return prisma.paciente.findMany({
    where: busqueda
      ? {
          OR: [
            { nombres:   { contains: busqueda, mode: 'insensitive' } },
            { apellidos: { contains: busqueda, mode: 'insensitive' } },
            { telefono:  { contains: busqueda, mode: 'insensitive' } },
          ],
        }
      : undefined,
    orderBy: { apellidos: 'asc' },
  })
}

export async function getPacienteById(id: number): Promise<PacienteConRelacionesSerializado | null> {
  const paciente = await prisma.paciente.findUnique({
    where: { id },
    include: {
      citas:        { include: { tratamiento: { include: { catalogo: true } }, abonos: true }, orderBy: { fechaHora: 'desc' } },
      tratamientos: { include: { abonos: true, catalogo: true }, orderBy: { id: 'desc' } },
      odontograma:  { include: { dientes: { include: { caras: true } } } },
    },
  })

  if (!paciente) return null

  return {
    ...paciente,
    citas: paciente.citas.map(serializarCita),
    tratamientos: paciente.tratamientos.map(serializarTratamiento),
  }
}

export async function crearPaciente(data: CrearPacienteInput) {
  return prisma.paciente.create({ data })
}

export async function actualizarPaciente(id: number, data: Partial<CrearPacienteInput>) {
  return prisma.paciente.update({ where: { id }, data })
}

export async function eliminarPaciente(id: number) {
  return prisma.paciente.delete({ where: { id } })
}