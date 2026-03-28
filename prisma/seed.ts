import { PrismaClient } from '../src/generated/prisma'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Limpiar datos existentes en orden correcto (por dependencias)
  await prisma.abono.deleteMany()
  await prisma.cita.deleteMany()
  await prisma.caraDiente.deleteMany()
  await prisma.diente.deleteMany()
  await prisma.odontograma.deleteMany()
  await prisma.tratamiento.deleteMany()
  await prisma.catalogoTratamiento.deleteMany()
  await prisma.paciente.deleteMany()

  console.log('📦 Limpiando datos anteriores...')

  // ============================================================================
  // 1. CREAR CATÁLOGO DE TRATAMIENTOS
  // ============================================================================
  console.log('📋 Creando catálogo de tratamientos...')

  const consultaGeneral = await prisma.catalogoTratamiento.create({
    data: { nombre: 'Consulta General', esConsulta: true }
  })

  const limpieza = await prisma.catalogoTratamiento.create({
    data: { nombre: 'Limpieza Dental Profunda', esConsulta: false }
  })

  const extraccion = await prisma.catalogoTratamiento.create({
    data: { nombre: 'Extracción Dental', esConsulta: false }
  })

  const curacion = await prisma.catalogoTratamiento.create({
    data: { nombre: 'Curación/Restauración', esConsulta: false }
  })

  const endodoncia = await prisma.catalogoTratamiento.create({
    data: { nombre: 'Endodoncia', esConsulta: false }
  })

  const ortodoncia = await prisma.catalogoTratamiento.create({
    data: { nombre: 'Ortodoncia', esConsulta: false }
  })

  const coronas = await prisma.catalogoTratamiento.create({
    data: { nombre: 'Coronas Dentales', esConsulta: false }
  })

  console.log(`   ✅ ${7} tratamientos creados en el catálogo`)

  // ============================================================================
  // 2. CREAR PACIENTES DE PRUEBA
  // ============================================================================
  console.log('👥 Creando pacientes de prueba...')

  const paciente1 = await prisma.paciente.create({
    data: {
      nombres: 'Juan Carlos',
      apellidos: 'Pérez Gómez',
      telefono: '987654321',
      odontograma: {
        create: {
          dientes: {
            create: Array.from({ length: 32 }, (_, i) => ({
              numeroDiente: i + 1,
              notas: null
            }))
          }
        }
      }
    }
  })

  const paciente2 = await prisma.paciente.create({
    data: {
      nombres: 'María Elena',
      apellidos: 'Rodríguez López',
      telefono: '912345678',
      odontograma: {
        create: {
          dientes: {
            create: Array.from({ length: 32 }, (_, i) => ({
              numeroDiente: i + 1,
              notas: null
            }))
          }
        }
      }
    }
  })

  const paciente3 = await prisma.paciente.create({
    data: {
      nombres: 'Carlos Alberto',
      apellidos: 'Martínez Silva',
      telefono: '998877665',
      odontograma: {
        create: {
          dientes: {
            create: Array.from({ length: 32 }, (_, i) => ({
              numeroDiente: i + 1,
              notas: null
            }))
          }
        }
      }
    }
  })

  console.log(`   ✅ ${3} pacientes creados`)

  // ============================================================================
  // 3. CREAR TRATAMIENTOS PARA PACIENTES
  // ============================================================================
  console.log('🦷 Creando tratamientos...')

  // Paciente 1: Tratamiento de limpieza (con deuda parcial)
  const tratamiento1 = await prisma.tratamiento.create({
    data: {
      pacienteId: paciente1.id,
      catalogoId: limpieza.id,
      costoTotal: 150.00,
      estado: 'EN_PROGRESO',
      abonos: {
        create: { monto: 50.00 } // Abono parcial
      }
    }
  })

  // Paciente 1: Cita próxima
  const cita1 = await prisma.cita.create({
    data: {
      pacienteId: paciente1.id,
      tratamientoId: tratamiento1.id,
      fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000), // En 2 horas
      duracion: 2,
      estado: 'PROGRAMADA'
    }
  })

  // Paciente 2: Consulta general (sin costo)
  const tratamiento2 = await prisma.tratamiento.create({
    data: {
      pacienteId: paciente2.id,
      catalogoId: consultaGeneral.id,
      costoTotal: 0, // Sin costo por ser consulta
      estado: 'COMPLETADO'
    }
  })

  // Paciente 2: Cita completada
  const cita2 = await prisma.cita.create({
    data: {
      pacienteId: paciente2.id,
      tratamientoId: tratamiento2.id,
      fechaHora: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // Hace 2 días
      duracion: 1,
      estado: 'COMPLETADA'
    }
  })

  // Paciente 2: Nuevo tratamiento de ortodoncia (tratamiento largo)
  const tratamiento3 = await prisma.tratamiento.create({
    data: {
      pacienteId: paciente2.id,
      catalogoId: ortodoncia.id,
      costoTotal: 800.00,
      estado: 'EN_PROGRESO',
      abonos: {
        create: [
          { monto: 200.00 },
          { monto: 150.00 }
        ]
      }
    }
  })

  // Paciente 3: Extracción dental (completado, pagado totalmente)
  const tratamiento4 = await prisma.tratamiento.create({
    data: {
      pacienteId: paciente3.id,
      catalogoId: extraccion.id,
      costoTotal: 120.00,
      estado: 'COMPLETADO',
      abonos: {
        create: [
          { monto: 60.00 },
          { monto: 60.00 } // Pagado completamente
        ]
      }
    }
  })

  // Paciente 3: Cita de seguimiento
  const cita3 = await prisma.cita.create({
    data: {
      pacienteId: paciente3.id,
      tratamientoId: tratamiento4.id,
      fechaHora: new Date(Date.now() + 24 * 60 * 60 * 1000), // Mañana
      duracion: 1,
      estado: 'PROGRAMADA'
    }
  })

  console.log(`   ✅ ${4} tratamientos creados`)
  console.log(`   ✅ ${4} citas creadas`)

  // ============================================================================
  // RESUMEN
  // ============================================================================
  console.log('\n✅ Base de datos sembrada con éxito.')
  console.log('\n📊 Resumen:')
  console.log(`   - ${7} tratamientos en catálogo`)
  console.log(`   - ${3} pacientes`)
  console.log(`   - ${4} tratamientos activos`)
  console.log(`   - ${4} citas programadas`)
  console.log('\n📋 Estados de tratamientos:')
  console.log(`   - Paciente 1 (Juan Pérez): Limpieza Dental - S/. 100 pendientes`)
  console.log(`   - Paciente 2 (María Rodríguez): Ortodoncia - S/. 450 pendientes`)
  console.log(`   - Paciente 3 (Carlos Martínez): Extracción - Completado y pagado`)
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seeding:')
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
