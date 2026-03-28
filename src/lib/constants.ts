export const HORARIO_INICIO = 8   // 8:00
export const HORARIO_FIN = 21     // 21:00

export const DURACION_DEFAULT = 1 // horas

export const ESTADOS_CITA = {
  PROGRAMADA: 'PROGRAMADA',
  COMPLETADA: 'COMPLETADA',
} as const

export const ESTADOS_TRATAMIENTO = {
  EN_PROGRESO: 'EN_PROGRESO',
  COMPLETADO: 'COMPLETADO',
  CANCELADO: 'CANCELADO',
} as const

export const CARAS_DIENTE = [
  'VESTIBULAR',
  'LINGUAL',
  'MESIAL',
  'DISTAL',
  'OCLUSAL',
] as const

export const ESTADOS_CARA = {
  SANO: 'SANO',
  CARIES: 'CARIES',
  OBTURADO: 'OBTURADO',
  EXTRACCION: 'EXTRACCION',
  CORONA: 'CORONA',
} as const