'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { XMarkIcon, TrashIcon, ChevronUpDownIcon, CheckIcon } from '@heroicons/react/24/outline'
import type { CitaConPacienteSerializada, Paciente, TratamientoSerializado, CatalogoTratamiento } from '@/types'
import { HORARIO_INICIO, HORARIO_FIN, ESTADOS_CITA } from '@/lib/constants'

const DURACIONES = [1, 2, 3, 4]

interface Props {
  cita: CitaConPacienteSerializada | null   // null = crear nueva
  diaInicial: Date
  horaInicial?: Date | null                 // hora seleccionada desde la franja
  onGuardado: (cita: CitaConPacienteSerializada) => void
  onEliminado: (id: number) => void
  onCerrar: () => void
}

export default function CrearEditarCitaModal({
  cita, diaInicial, horaInicial, onGuardado, onEliminado, onCerrar,
}: Props) {
  const router = useRouter()
  const modoEdicion = !!cita

  // Formulario Cita
  const [pacienteId, setPacienteId] = useState<string>(cita?.pacienteId.toString() ?? '')
  const [fecha, setFecha] = useState<string>(formatearFecha(cita ? new Date(cita.fechaHora) : diaInicial))
  const [hora, setHora] = useState<string>(
    cita ? formatearHora(new Date(cita.fechaHora)) : horaInicial ? formatearHora(horaInicial) : formatearHora(diaInicial)
  )
  const [duracion, setDuracion] = useState<number>(cita?.duracion ?? 1)
  const [estado, setEstado] = useState<string>(cita?.estado ?? 'PROGRAMADA')

  useEffect(() => {
    if (!cita && diaInicial) {
      const nuevaFecha = new Date(diaInicial)
      setFecha(formatearFecha(nuevaFecha))
      setHora(horaInicial ? formatearHora(horaInicial) : formatearHora(nuevaFecha))
    }

    // Restaurar contexto si existe (cuando se regresa de crear paciente)
    const contextoGuardado = sessionStorage.getItem('citaContexto')
    if (contextoGuardado && !cita) {
      try {
        const contexto = JSON.parse(contextoGuardado)
        if (contexto.fecha) setFecha(contexto.fecha)
        if (contexto.hora) setHora(contexto.hora)
        if (contexto.duracion) setDuracion(contexto.duracion)
        if (contexto.busqueda) setBusquedaPaciente(contexto.busqueda)
        sessionStorage.removeItem('citaContexto')
      } catch (e) {
        console.error('Error al restaurar contexto:', e)
      }
    }
  }, [diaInicial, cita, horaInicial])

  // Buscador de pacientes
  const [busquedaPaciente, setBusquedaPaciente] = useState('')
  const [pacientesFiltrados, setPacientesFiltrados] = useState<Paciente[]>([])
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false)
  const buscadorRef = useRef<HTMLDivElement>(null)

  // Wizard Lógica (Solo aplica al crear cita)
  const [tratamientosActivos, setTratamientosActivos] = useState<TratamientoSerializado[]>([])
  const [tratamientoIdSeleccionado, setTratamientoIdSeleccionado] = useState<string>('')
  const [catalogoIdSeleccionado, setCatalogoIdSeleccionado] = useState<string>('')
  const [nuevoTratamientoCosto, setNuevoTratamientoCosto] = useState<string>('')
  const [abonoInicial, setAbonoInicial] = useState<string>('')

  // Catálogo de tratamientos
  const [catalogos, setCatalogos] = useState<CatalogoTratamiento[]>([])

  // Estado global
  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Cerrar sugerencias al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (buscadorRef.current && !buscadorRef.current.contains(event.target as Node)) {
        setMostrarSugerencias(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Filtrar pacientes según búsqueda
  useEffect(() => {
    if (busquedaPaciente.trim()) {
      const termino = busquedaPaciente.toLowerCase()
      const filtrados = pacientes.filter(p =>
        p.nombres.toLowerCase().includes(termino) ||
        p.apellidos.toLowerCase().includes(termino) ||
        p.telefono?.toLowerCase().includes(termino)
      )
      setPacientesFiltrados(filtrados.slice(0, 10)) // Máximo 10 sugerencias
      setMostrarSugerencias(true)
    } else {
      setPacientesFiltrados([])
      setMostrarSugerencias(false)
    }
  }, [busquedaPaciente, pacientes])

  // Cargar pacientes
  useEffect(() => {
    fetch('/api/pacientes')
      .then((r) => r.json())
      .then((data: Paciente[]) => {
        setPacientes(data)
        // Si estamos editando, pre-llenar el buscador
        if (cita && data.length > 0) {
          const pacienteEdit = data.find(p => p.id === cita.pacienteId)
          if (pacienteEdit) {
            setBusquedaPaciente(`${pacienteEdit.apellidos}, ${pacienteEdit.nombres}`)
          }
        }
      })
      .catch(() => setError('No se pudo cargar la lista de pacientes.'))
  }, [cita])

  // Cargar catálogo de tratamientos
  useEffect(() => {
    fetch('/api/catalogo-tratamientos')
      .then((r) => r.json())
      .then((data: CatalogoTratamiento[]) => setCatalogos(data))
      .catch(() => setError('No se pudo cargar el catálogo de tratamientos.'))
  }, [])

  // Detectar tratamientos activos al cambiar el paciente
  useEffect(() => {
    if (!pacienteId || modoEdicion) {
      setTratamientosActivos([])
      setTratamientoIdSeleccionado('')
      return
    }

    fetch(`/api/tratamientos?pacienteId=${pacienteId}&estado=EN_PROGRESO`)
      .then((r) => r.json())
      .then((data: TratamientoSerializado[]) => {
        const activos = data || []
        setTratamientosActivos(activos)
        // Si hay exactamente 1 tratamiento activo, asociarlo automáticamente
        if (activos.length === 1) {
          setTratamientoIdSeleccionado(activos[0].id.toString())
        } else if (activos.length > 1) {
          // Si hay varios, preseleccionar el primero pero dejar que el usuario cambie
          setTratamientoIdSeleccionado(activos[0].id.toString())
        } else {
          // No hay tratamientos activos
          setTratamientoIdSeleccionado('')
        }
      })
      .catch((err) => console.error(err))
  }, [pacienteId, modoEdicion])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!pacienteId) return setError('Selecciona un paciente.')
    setError(null)
    setGuardando(true)

    const fechaHora = new Date(`${fecha}T${hora}:00`)
    const body: Record<string, any> = {
      pacienteId: parseInt(pacienteId),
      fechaHora: fechaHora.toISOString(),
      duracion,
      estado,
    }

    if (!modoEdicion) {
      const tieneActivos = tratamientosActivos.length > 0

      // Si hay tratamiento activo seleccionado, usarlo
      if (tieneActivos && tratamientoIdSeleccionado) {
        body.tratamientoId = parseInt(tratamientoIdSeleccionado)
      } else {
        // No hay tratamiento activo o no seleccionó ninguno → crear nuevo
        if (!catalogoIdSeleccionado) {
          setGuardando(false)
          return setError('Selecciona un tratamiento del catálogo.')
        }
        body.nuevoTratamiento = {
          catalogoId: parseInt(catalogoIdSeleccionado),
          costoTotal: nuevoTratamientoCosto ? parseFloat(nuevoTratamientoCosto) : 0,
        }
      }

      // Abono opcional (no permitir si es consulta)
      const esConsulta = catalogos.find(c => c.id.toString() === catalogoIdSeleccionado)?.esConsulta
      if (abonoInicial && parseFloat(abonoInicial) > 0 && !esConsulta) {
        body.abonoInicial = parseFloat(abonoInicial)
      }
    }

    try {
      const url = modoEdicion ? `/api/citas/${cita!.id}` : '/api/citas'
      const method = modoEdicion ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || 'Error al guardar la cita.')
      }

      const citaGuardada: CitaConPacienteSerializada = await res.json()
      onGuardado(citaGuardada)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar.')
    } finally {
      setGuardando(false)
    }
  }

  async function handleEliminar() {
    if (!cita) return
    if (!confirm('¿Seguro que deseas eliminar esta cita?')) return
    setGuardando(true)
    try {
      await fetch(`/api/citas/${cita.id}`, { method: 'DELETE' })
      onEliminado(cita.id)
    } catch {
      setError('Error al eliminar.')
    } finally {
      setGuardando(false)
    }
  }

  function seleccionarPaciente(paciente: Paciente) {
    setPacienteId(paciente.id.toString())
    setBusquedaPaciente(`${paciente.apellidos}, ${paciente.nombres}`)
    setMostrarSugerencias(false)
  }

  const horasDisponibles = Array.from(
    { length: HORARIO_FIN - HORARIO_INICIO },
    (_, i) => HORARIO_INICIO + i
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-full flex flex-col">
        {/* Header modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 bg-zinc-50 shrink-0">
          <h3 className="text-base font-semibold text-zinc-900">
            {modoEdicion ? 'Editar Cita Existente' : 'Agendar Nueva Cita'}
          </h3>
          <button onClick={onCerrar} className="text-zinc-400 hover:text-zinc-600 p-1 hover:bg-zinc-200 rounded-lg transition">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Contenido (con scroll si excede pantalla) */}
        <div className="overflow-y-auto p-6 bg-white flex-1">
          <form id="wizard-form" onSubmit={handleSubmit} className="flex flex-col gap-6">

            {/* ROW 1: Paciente */}
            <div ref={buscadorRef}>
              <div className="flex justify-between items-end mb-1.5">
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wide">Paciente *</label>
                {!modoEdicion && (
                  <button
                    type="button"
                    onClick={() => {
                      // Guardar contexto antes de redirigir
                      sessionStorage.setItem('citaContexto', JSON.stringify({
                        fecha,
                        hora,
                        duracion
                      }))
                      router.push('/pacientes')
                    }}
                    className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    + Nuevo paciente
                  </button>
                )}
              </div>

              {/* Input de búsqueda */}
              <div className="relative">
                <div className="relative">
                  <input
                    type="text"
                    value={busquedaPaciente}
                    onChange={(e) => setBusquedaPaciente(e.target.value)}
                    onFocus={() => pacientes.length > 0 && setMostrarSugerencias(true)}
                    placeholder="Buscar por nombre, apellido o teléfono..."
                    disabled={modoEdicion}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 pl-10 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 transition-all"
                  />
                  <ChevronUpDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                </div>

                {/* Lista de sugerencias */}
                {mostrarSugerencias && pacientesFiltrados.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 max-h-64 overflow-auto rounded-xl border border-zinc-200 bg-white shadow-lg">
                    {pacientesFiltrados.map((paciente) => (
                      <button
                        key={paciente.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault()
                          seleccionarPaciente(paciente)
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors border-b border-zinc-50 last:border-0"
                      >
                        <div className="font-medium text-zinc-900">
                          {paciente.apellidos}, {paciente.nombres}
                        </div>
                        {paciente.telefono && (
                          <div className="text-xs text-zinc-500 mt-0.5">
                            📞 {paciente.telefono}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* Mensaje cuando no hay resultados */}
                {mostrarSugerencias && busquedaPaciente.trim() && pacientesFiltrados.length === 0 && (
                  <div className="absolute z-50 w-full mt-1 p-4 text-center rounded-xl border border-zinc-200 bg-white shadow-lg">
                    <p className="text-sm text-zinc-500">No se encontraron pacientes</p>
                    <button
                      type="button"
                      onClick={() => {
                        sessionStorage.setItem('citaContexto', JSON.stringify({
                          fecha,
                          hora,
                          duracion,
                          busqueda: busquedaPaciente
                        }))
                        router.push('/pacientes')
                      }}
                      className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      Crear paciente "{busquedaPaciente}"
                    </button>
                  </div>
                )}
              </div>

              {/* Paciente seleccionado (oculto, para validación del form) */}
              {pacienteId && (
                <input type="hidden" value={pacienteId} required />
              )}
            </div>

            {/* ROW 2: Info Cita */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-zinc-50 rounded-xl border border-zinc-100">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1.5">Fecha</label>
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  disabled={!modoEdicion} // Bloqueado si viene de la grilla
                  required
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1.5">Hora Inicio</label>
                <select
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  disabled={!modoEdicion} // Bloqueado si viene de la grilla
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {horasDisponibles.map((h) => {
                    const label = `${String(h).padStart(2, '0')}:00`
                    return <option key={h} value={label}>{label}</option>
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1.5">Duración (hs)</label>
                <div className="flex gap-1.5">
                  {DURACIONES.map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => setDuracion(d)}
                      className={[
                        'flex-1 rounded-lg border py-1.5 text-xs font-bold transition-all',
                        duracion === d
                          ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                          : 'bg-white border-zinc-200 text-zinc-600 hover:border-blue-300 hover:bg-blue-50',
                      ].join(' ')}
                    >
                      {d}h
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* SECCIÓN WIZARD TRATAMIENTO (Solo Creación) */}
            {!modoEdicion && pacienteId && (
              <div className="flex flex-col gap-4 border-t border-zinc-100 pt-4">

                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">1</div>
                  <h4 className="text-sm font-bold text-zinc-800">Tratamiento Vinculado</h4>
                </div>

                {/* CASO 1: Hay tratamientos activos → mostrar selección o confirmación */}
                {tratamientosActivos.length > 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    {tratamientosActivos.length === 1 ? (
                      // Un solo tratamiento → asociar automáticamente (solo confirmación)
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <div className="text-xs font-medium text-emerald-600 mb-1">
                            Tratamiento activo detectado
                          </div>
                          <div className="text-sm font-semibold text-zinc-900">
                            {tratamientosActivos[0].catalogo.nombre}
                          </div>
                          <div className="text-xs text-zinc-500">
                            Costo total: S/.{tratamientosActivos[0].costoTotal.toFixed(2)}
                          </div>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
                          <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                    ) : (
                      // Múltiples tratamientos → dejar que elija
                      <>
                        <p className="text-xs text-emerald-800 font-medium mb-3">
                          Este paciente tiene {tratamientosActivos.length} tratamientos activos. Selecciona uno:
                        </p>
                        <div className="space-y-2">
                          {tratamientosActivos.map((t) => (
                            <label key={t.id} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-emerald-200 cursor-pointer hover:bg-emerald-50">
                              <input
                                type="radio"
                                name="tratamientoOpcion"
                                className="w-4 h-4 text-emerald-600"
                                checked={tratamientoIdSeleccionado === t.id.toString()}
                                onChange={() => setTratamientoIdSeleccionado(t.id.toString())}
                              />
                              <div className="flex-1">
                                <div className="text-sm font-semibold text-zinc-900">{t.catalogo.nombre}</div>
                                <div className="text-xs text-zinc-500">Costo total: S/.{t.costoTotal.toFixed(2)}</div>
                              </div>
                            </label>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ) : null}

                {/* CASO 2: No hay tratamientos activos → seleccionar del catálogo */}
                {tratamientosActivos.length === 0 && (
                  <div className="p-4 rounded-xl border border-zinc-200 bg-white flex flex-col gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-600 mb-2">Tratamiento del catálogo</label>
                      <select
                        value={catalogoIdSeleccionado}
                        onChange={(e) => {
                          setCatalogoIdSeleccionado(e.target.value)
                          const catalogo = catalogos.find(c => c.id.toString() === e.target.value)
                          if (catalogo?.esConsulta) {
                            setNuevoTratamientoCosto('0')
                          }
                        }}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Selecciona un tratamiento...</option>
                        {catalogos.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre} {c.esConsulta && '(Consulta - Sin costo)'}
                          </option>
                        ))}
                      </select>
                      {catalogos.length === 0 && (
                        <p className="text-xs text-amber-600 mt-1">
                          No hay tratamientos en el catálogo. Contacta al administrador.
                        </p>
                      )}
                    </div>

                    {catalogoIdSeleccionado && (
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1.5">
                          Costo Total (S/.) {!catalogos.find(c => c.id.toString() === catalogoIdSeleccionado)?.esConsulta && <span className="text-zinc-400 font-normal">(0 para revisiones)</span>}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={nuevoTratamientoCosto}
                          onChange={(e) => setNuevoTratamientoCosto(e.target.value)}
                          disabled={catalogos.find(c => c.id.toString() === catalogoIdSeleccionado)?.esConsulta}
                          className="w-full md:w-1/2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-lg font-mono text-zinc-900 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* SECCIÓN PAGOS (Solo Creación) */}
            {!modoEdicion && pacienteId && catalogoIdSeleccionado && !catalogos.find(c => c.id.toString() === catalogoIdSeleccionado)?.esConsulta && (
              <div className="flex flex-col gap-3 border-t border-zinc-100 pt-4">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs">2</div>
                  <h4 className="text-sm font-bold text-zinc-800">Abono Inicial <span className="font-normal text-zinc-400">(Opcional)</span></h4>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 bg-emerald-50/30 flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-xs text-zinc-500">
                      Regístralo ahora y quedará vinculado a esta cita y tratamiento. Déjalo vacío si el paciente pagará al finalizar.
                    </p>
                  </div>
                  <div className="w-32">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="S/. 0.00"
                      value={abonoInicial}
                      onChange={(e) => setAbonoInicial(e.target.value)}
                      className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2.5 text-base font-bold text-emerald-700 placeholder-emerald-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {catalogoIdSeleccionado && catalogos.find(c => c.id.toString() === catalogoIdSeleccionado)?.esConsulta && (
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50">
                <p className="text-xs text-emerald-700 font-medium">
                  ✓ Este es un tratamiento de consulta. No requiere abono inicial.
                </p>
              </div>
            )}

            {/* Estado (Solo Edición) */}
            {modoEdicion && (
              <div className="border-t border-zinc-100 pt-4">
                <label className="block text-xs font-semibold text-zinc-600 mb-1.5">Estado de la Cita</label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:ring-2 focus:ring-blue-500"
                >
                  {Object.keys(ESTADOS_CITA).map((e) => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Errores */}
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-100 p-3">
                <p className="text-xs text-red-600 font-medium">{error}</p>
              </div>
            )}
          </form>
        </div>

        {/* Footer Acciones */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-100 bg-zinc-50 shrink-0">
          {modoEdicion ? (
            <button
              type="button"
              onClick={handleEliminar}
              disabled={guardando}
              className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-700 transition"
            >
              <TrashIcon className="h-4 w-4" />
              Cancelar Cita
            </button>
          ) : (
            <div />
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCerrar}
              className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-500 hover:bg-zinc-200 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="wizard-form"
              disabled={guardando}
              className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 transition"
            >
              {guardando ? 'Guardando...' : modoEdicion ? 'Actualizar Cita' : 'Agendar Ahora'}
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}

function formatearFecha(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatearHora(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:00`
}
