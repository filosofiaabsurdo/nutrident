import Link from 'next/link'
import { 
  CalendarIcon, 
  UsersIcon, 
  Cog6ToothIcon, 
  ChartBarIcon 
} from '@heroicons/react/24/outline'

const navigation = [
  { name: 'Agenda', href: '/citas', icon: CalendarIcon },
  { name: 'Pacientes', href: '/pacientes', icon: UsersIcon },
  { name: 'Reportes', href: '#', icon: ChartBarIcon },
  { name: 'Configuración', href: '/configuracion', icon: Cog6ToothIcon },
]

export default function Sidebar() {
  return (
    <div className="flex flex-col w-64 border-r border-zinc-200 bg-white">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-zinc-100">
        <span className="text-xl font-bold text-zinc-900 tracking-tight">
          Nutri<span className="text-blue-600">Dent</span>
        </span>
      </div>
      <nav className="flex flex-col flex-1 px-4 py-6 gap-y-1">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="group flex gap-x-3 rounded-lg p-2 text-sm font-medium leading-6 text-zinc-600 hover:bg-zinc-50 hover:text-blue-600 transition-all"
          >
            <item.icon
              className="h-6 w-6 shrink-0 text-zinc-400 group-hover:text-blue-600"
              aria-hidden="true"
            />
            {item.name}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-zinc-100">
        <div className="flex items-center gap-3 px-2 py-3 rounded-lg bg-zinc-50">
          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
            DR
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-zinc-900">Dr. Ricardo</span>
            <span className="text-[10px] text-zinc-500">Odontólogo</span>
          </div>
        </div>
      </div>
    </div>
  )
}
