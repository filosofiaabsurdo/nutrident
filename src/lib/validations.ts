import { z } from 'zod'

// Instalá zod si no lo tenés: npm install zod

export const pacienteSchema = z.object({
  nombres: z.string().min(1, 'Requerido'),
  apellidos: z.string().min(1, 'Requerido'),
  telefono: z.string().optional(),
})

export const citaSchema = z.object({
  pacienteId: z.number().int().positive(),
  tratamientoId: z.number().int().positive().optional(),
  fechaHora: z.coerce.date(),
  duracion: z.number().int().min(1).max(8),
  estado: z.enum(['PROGRAMADA', 'COMPLETADA']).optional(),
})

export const tratamientoSchema = z.object({
  pacienteId: z.number().int().positive(),
  catalogoId: z.number().int().positive(),
  costoTotal: z.number().nonnegative().optional(),
  estado: z.enum(['EN_PROGRESO', 'COMPLETADO', 'CANCELADO']).optional(),
})

export const abonoSchema = z.object({
  tratamientoId: z.number().int().positive(),
  citaId: z.number().int().positive().optional(),
  monto: z.number().nonnegative(),
})

export const caraDienteSchema = z.object({
  dienteId: z.number().int().positive(),
  cara: z.enum(['VESTIBULAR', 'LINGUAL', 'MESIAL', 'DISTAL', 'OCLUSAL']),
  estado: z.enum(['SANO', 'CARIES', 'OBTURADO', 'EXTRACCION', 'CORONA']),
})

export const agendarWizardSchema = z.object({
  pacienteId: z.number().int().positive(),
  fechaHora: z.coerce.date(),
  duracion: z.number().int().min(1).max(8),
  estado: z.enum(['PROGRAMADA', 'COMPLETADA']).optional(),
  tratamientoId: z.number().int().positive().optional(),
  nuevoTratamiento: z.object({
    catalogoId: z.number().int().positive(),
    costoTotal: z.number().nonnegative().optional(),
  }).optional(),
  abonoInicial: z.number().nonnegative().optional(),
})

export type PacienteSchema = z.infer<typeof pacienteSchema>
export type CitaSchema = z.infer<typeof citaSchema>
export type TratamientoSchema = z.infer<typeof tratamientoSchema>
export type AbonoSchema = z.infer<typeof abonoSchema>
export type CaraDienteSchema = z.infer<typeof caraDienteSchema>
export type AgendarWizardSchema = z.infer<typeof agendarWizardSchema>