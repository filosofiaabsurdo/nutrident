import { getCitasByMes } from '@/lib/queries/citas'
import AgendaShell from '@/components/agenda/AgendaShell'

export const metadata = {
  title: 'Agenda | NutriDent',
}

export default async function CitasPage() {
  const hoy = new Date()
  const citas = await getCitasByMes(hoy.getFullYear(), hoy.getMonth() + 1)

  return (
    <AgendaShell
      citasIniciales={citas}
      mesInicial={hoy.getMonth()}       // 0-indexed
      añoInicial={hoy.getFullYear()}
    />
  )
}
