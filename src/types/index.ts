import type {
  Paciente,
  Cita,
  Tratamiento,
  Abono,
  Odontograma,
  Diente,
  CaraDiente,
  EstadoCita,
  EstadoTratamiento,
  Cara,
  EstadoCara,
  CatalogoTratamiento,
} from '../generated/prisma'

// Re-exports
export type {
  Paciente,
  Cita,
  Tratamiento,
  Abono,
  Odontograma,
  Diente,
  CaraDiente,
  EstadoCita,
  EstadoTratamiento,
  Cara,
  EstadoCara,
  CatalogoTratamiento,
}
import type { AgendarWizardSchema } from '../lib/validations'

export type { AgendarWizardSchema }

// ============================================================================
// TIPOS SERIALIZADOS (para pasar de Server a Client Components)
// Los campos Decimal de Prisma se convierten a number para serialización JSON
// ============================================================================

export type TratamientoSerializado = Omit<Tratamiento, 'costoTotal' | 'catalogo'> & {
  costoTotal: number
  catalogo: CatalogoTratamiento
}

export type AbonoSerializado = Omit<Abono, 'monto'> & {
  monto: number
}

export type CitaConPacienteSerializada = Omit<Cita, 'tratamiento' | 'abonos'> & {
  paciente: Paciente
  tratamiento: TratamientoSerializado | null
  abonos: AbonoSerializado[]
}

export type TratamientoConAbonosSerializado = Omit<Tratamiento, 'costoTotal' | 'abonos' | 'catalogo'> & {
  costoTotal: number
  catalogo: CatalogoTratamiento
  abonos: AbonoSerializado[]
  citas: any[]
}

// ============================================================================
// Con relaciones (tipos originales con Decimal - usar solo en server)
// ============================================================================

export type PacienteConRelaciones = Paciente & {
  citas: Cita[]
  tratamientos: Tratamiento[]
  odontograma: Odontograma | null
}

export type CitaConPaciente = Cita & {
  paciente: Paciente
  tratamiento: Tratamiento | null
  abonos: Abono[]
}

export type TratamientoConAbonos = Tratamiento & {
  abonos: Abono[]
  citas: Cita[]
}

export type DienteConCaras = Diente & {
  caras: CaraDiente[]
}

export type OdontogramaCompleto = Odontograma & {
  dientes: DienteConCaras[]
}

// ============================================================================
// Formularios
// ============================================================================

export type CrearPacienteInput = {
  nombres: string
  apellidos: string
  telefono?: string
}

export type CrearCitaInput = {
  pacienteId: number
  tratamientoId?: number
  fechaHora: Date
  duracion: number
  estado?: EstadoCita
}

export type CrearTratamientoInput = {
  pacienteId: number
  catalogoId: number
  costoTotal?: number
}

export type CrearAbonoInput = {
  tratamientoId: number
  citaId?: number
  monto: number
}