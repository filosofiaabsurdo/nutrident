import { prisma } from '../prisma'
import type { Cara, EstadoCara } from '../../types'

export async function getOdontogramaByPaciente(pacienteId: number) {
  return prisma.odontograma.findUnique({
    where:   { pacienteId },
    include: { dientes: { include: { caras: true } } },
  })
}

export async function upsertCaraDiente(
  pacienteId:    number,
  numeroDiente:  number,
  cara:          Cara,
  estado:        EstadoCara,
) {
  // 1. Asegurar que existe el odontograma
  const odontograma = await prisma.odontograma.upsert({
    where:  { pacienteId },
    create: { pacienteId },
    update: {},
  })

  // 2. Asegurar que existe el diente
  const diente = await prisma.diente.upsert({
    where:  { odontogramaId_numeroDiente: { odontogramaId: odontograma.id, numeroDiente } },
    create: { odontogramaId: odontograma.id, numeroDiente },
    update: {},
  })

  // 3. Upsert la cara
  return prisma.caraDiente.upsert({
    where:  { dienteId_cara: { dienteId: diente.id, cara } },
    create: { dienteId: diente.id, cara, estado },
    update: { estado },
  })
}