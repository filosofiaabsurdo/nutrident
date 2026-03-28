import { prisma } from '../prisma'
import type { CatalogoTratamiento } from '../../types'

export async function getCatalogoTratamientos(): Promise<CatalogoTratamiento[]> {
  return prisma.catalogoTratamiento.findMany({
    orderBy: { nombre: 'asc' },
  })
}

export async function getCatalogoTratamientoById(id: number): Promise<CatalogoTratamiento | null> {
  return prisma.catalogoTratamiento.findUnique({
    where: { id },
  })
}

export async function getCatalogoTratamientoByNombre(nombre: string): Promise<CatalogoTratamiento | null> {
  return prisma.catalogoTratamiento.findUnique({
    where: { nombre },
  })
}

export async function crearCatalogoTratamiento(data: { nombre: string; esConsulta?: boolean }): Promise<CatalogoTratamiento> {
  return prisma.catalogoTratamiento.create({
    data: {
      nombre: data.nombre,
      esConsulta: data.esConsulta ?? false,
    },
  })
}

export async function actualizarCatalogoTratamiento(
  id: number,
  data: { nombre?: string; esConsulta?: boolean }
): Promise<CatalogoTratamiento> {
  return prisma.catalogoTratamiento.update({
    where: { id },
    data,
  })
}

export async function eliminarCatalogoTratamiento(id: number) {
  return prisma.catalogoTratamiento.delete({ where: { id } })
}
