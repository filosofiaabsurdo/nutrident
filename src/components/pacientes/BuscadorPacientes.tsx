'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { useState, useTransition, useEffect } from 'react'
import CrearEditarPacienteModal from './CrearEditarPacienteModal'

interface Props {
  defaultValue?: string
}

export default function BuscadorPacientes({ defaultValue = '' }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [term, setTerm] = useState(defaultValue)
  const [modalAbierto, setModalAbierto] = useState(false)

  // Sincronizar input si la URL cambia (ej. al navegar atrás)
  useEffect(() => {
    setTerm(searchParams.get('q') ?? '')
  }, [searchParams])

  function handleSearch(val: string) {
    setTerm(val)
    startTransition(() => {
      const params = new URLSearchParams()
      if (val) {
        params.set('q', val)
      }
      router.push(`/pacientes?${params.toString()}`)
    })
  }

  return (
    <div className="flex w-full items-center justify-between gap-4">
      <div className="relative flex w-full max-w-md items-center">
        <MagnifyingGlassIcon className="absolute left-3 h-5 w-5 text-zinc-400" />
        <input
          type="text"
          value={term}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Buscar por nombre, apellido o teléfono..."
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
        />
        {isPending && (
          <div className="absolute right-3 h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600" />
        )}
      </div>

      <button
        onClick={() => setModalAbierto(true)}
        className="shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 active:scale-95 transition-all"
      >
        + Nuevo paciente
      </button>

      {modalAbierto && (
        <CrearEditarPacienteModal
          onCerrar={() => setModalAbierto(false)}
          onGuardado={(paciente) => {
            setModalAbierto(false)
            router.push(`/pacientes/${paciente.id}/citas`) // Ir al perfil del nuevo paciente
          }}
        />
      )}
    </div>
  )
}
