import { HORARIO_INICIO, HORARIO_FIN } from './constants'

export function formatearFecha(fecha: Date): string {
  return fecha.toLocaleDateString('es-AR', {
    day:   '2-digit',
    month: '2-digit',
    year:  'numeric',
  })
}

export function formatearHora(fecha: Date): string {
  return fecha.toLocaleTimeString('es-AR', {
    hour:   '2-digit',
    minute: '2-digit',
  })
}

export function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat('es-AR', {
    style:    'currency',
    currency: 'ARS',
  }).format(monto)
}

export function generarFranjasHorarias(): string[] {
  const franjas: string[] = []
  for (let h = HORARIO_INICIO; h < HORARIO_FIN; h++) {
    franjas.push(`${h.toString().padStart(2, '0')}:00`)
  }
  return franjas
}

export function calcularSaldo(costoTotal: number, abonos: { monto: number }[]): number {
  const totalAbonado = abonos.reduce((acc, a) => acc + Number(a.monto), 0)
  return costoTotal - totalAbonado
}