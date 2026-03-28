'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface Props {
  pacienteId: number
}

export default function TabsPaciente({ pacienteId }: Props) {
  const pathname = usePathname()

  const tabs = [
    { name: 'Citas', href: `/pacientes/${pacienteId}/citas` },
    { name: 'Tratamientos', href: `/pacientes/${pacienteId}/tratamientos` },
    { name: 'Pagos y Abonos', href: `/pacientes/${pacienteId}/pagos` },
    { name: 'Odontograma', href: `/pacientes/${pacienteId}/odontograma` },
  ]

  return (
    <div className="border-t border-zinc-100 bg-zinc-50/30 px-6">
      <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href
          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={[
                isActive
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700',
                'whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium transition-colors',
              ].join(' ')}
              aria-current={isActive ? 'page' : undefined}
            >
              {tab.name}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
