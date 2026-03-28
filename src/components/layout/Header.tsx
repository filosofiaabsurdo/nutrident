import { BellIcon } from '@heroicons/react/24/outline'

export default function Header() {
  const hour = new Date().getHours()

  let saludo = 'Hola'
  let mensaje = 'Hoy será un gran día para cuidar sonrisas 😄'

  if (hour < 12) {
    saludo = 'Buenos días'
    mensaje = 'Hoy es un excelente día para empezar con energía 💪'
  } else if (hour < 18) {
    saludo = 'Buenas tardes'
    mensaje = 'Sigues haciendo un gran trabajo 👏'
  } else {
    saludo = 'Buenas noches'
    mensaje = 'Aún puedes cerrar el día con éxito 🌙'
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-zinc-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6">

      <div className="flex flex-1 items-center justify-between">

        {/* 👋 Saludo */}
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-zinc-900">
            {saludo}, Dr. Rodríguez 👋
          </span>
          <span className="text-xs text-zinc-500 hidden sm:block">
            {mensaje}
          </span>
        </div>

        {/* 🔔 + usuario */}
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-zinc-400 hover:text-zinc-500"
          >
            <span className="sr-only">Notificaciones</span>
            <BellIcon className="h-6 w-6" />
          </button>

          <div
            className="hidden lg:block lg:h-6 lg:w-px lg:bg-zinc-200"
            aria-hidden="true"
          />

          <div className="text-sm font-semibold text-zinc-900">
            Ricardo Odontólogo
          </div>
        </div>
      </div>
    </header>
  )
}