import test from 'node:test'
import assert from 'node:assert/strict'
import { generarCasoClinico, generarLoteCasosClinicos, ARQUETIPOS_CLINICOS } from './generador'
import { validarRUT } from '../identity/rut'

test('Generación de caso obstétrico tiene sexo Femenino y CIE-10 coherente', () => {
  const caso = generarCasoClinico({ arquetipoId: 'obstetrico-urgencia' })
  assert.equal(caso.sexo, 'F')
  assert.equal(caso.diagnosticoCie10, 'O14.1')
  assert.equal(validarRUT(caso.run), true)
  assert.ok(caso.edad >= 18 && caso.edad <= 44)
  assert.ok(caso.trasladoRed)
  assert.match(caso.trasladoRed.descripcionClinica, /PREECLAMPSIA|GESTANTE/i)
  assert.ok(caso.signosVitales.presionArterialSistolica >= 140, 'Preeclampsia severa debe tener PAS elevada')
})

test('Generación de caso pediátrico tiene edad <= 5 y narrativa respiratoria', () => {
  const caso = generarCasoClinico({ arquetipoId: 'pediatrico-respiratorio' })
  assert.ok(caso.edad <= 4)
  assert.equal(caso.diagnosticoCie10, 'J21.0')
  assert.equal(validarRUT(caso.run), true)
  assert.ok(caso.trasladoRed)
  assert.match(caso.trasladoRed.descripcionClinica, /PEDIÁTRICO|VRS|BRONQUIOLITIS/i)
  assert.ok(!caso.trasladoRed.descripcionClinica.includes('PERI OSTOMIA'))
  assert.ok(caso.signosVitales.frecuenciaRespiratoria >= 40, 'Taquipnea pediátrica')
})

test('Generación de caso crítico shock tiene VMI, PAM baja y destino UCI', () => {
  const caso = generarCasoClinico({ arquetipoId: 'critico-shock' })
  assert.equal(caso.diagnosticoCie10, 'A41.9')
  assert.equal(caso.nivelCuidado, 'critica')
  assert.ok(caso.trasladoRed)
  assert.match(caso.trasladoRed.descripcionClinica, /SHOCK SÉPTICO|NORADRENALINA/i)
  assert.match(caso.trasladoRed.servicioDestino, /UCI|UPC/i)
  assert.equal(caso.signosVitales.ventilacionMecanica, true)
  assert.ok(caso.signosVitales.presionArterialMedia <= 68, 'Shock debe tener PAM baja o en límite')
  assert.ok(caso.farmacosActivos.some((f) => f.nombre.includes('Noradrenalina')))
})

test('Generación de caso sociosanitario dinámico NO repite datos estáticos de Hugo Estay si el paciente es distinto', () => {
  const caso = generarCasoClinico({ arquetipoId: 'geriatrico-sociosanitario' })
  assert.equal(caso.esSociosanitario, true)
  assert.ok(caso.trasladoRed)
  if (caso.nombreCompleto !== 'Hugo Estay Poblete') {
    const todosTextos = caso.trasladoRed.comentariosBitacora.map((c) => c.texto).join(' ')
    assert.ok(!todosTextos.includes('dra Gandolfo'))
    assert.ok(!caso.trasladoRed.descripcionClinica.includes('DERMATITIS PERI OSTOMIA'))
  }
})

test('Generación del caso canónico explícito Hugo Estay (#15721)', () => {
  const caso = generarCasoClinico({ arquetipoId: 'canonico-hugo-estay' })
  assert.equal(caso.nombreCompleto, 'Hugo Estay Poblete')
  assert.equal(caso.run, '11.452.889-4')
  assert.equal(caso.runLimpio, '114528894')
  assert.equal(caso.runSinPuntos, '11452889-4')
  assert.equal(caso.edad, 62)
  assert.equal(caso.sexo, 'M')
  assert.equal(caso.diagnosticoCie10, 'N10')
  assert.equal(caso.esSociosanitario, true)
  assert.ok(caso.trasladoRed)
  assert.equal(caso.trasladoRed.numeroSolicitud, '#15721')
  assert.equal(caso.trasladoRed.ingresadaPor, 'Valery Aniluz Díaz Ruiz')
  assert.equal(caso.trasladoRed.establecimientoOrigen, 'Hospital de Quilpué')
  assert.equal(caso.trasladoRed.establecimientoDestino, 'Hospital de Quintero')
  assert.match(caso.trasladoRed.descripcionClinica, /DERMATITIS PERI OSTOMIA/i)
  assert.ok(caso.trasladoRed.comentariosBitacora.some((c) => c.autor.includes('Camila Maximiliana Vilches')))
  assert.ok(caso.farmacosActivos.some((f) => f.nombre.includes('Meropenem')))
})

test('Fisiopatología: Cálculo exacto de PAM en todos los arquetipos', () => {
  ARQUETIPOS_CLINICOS.forEach((arq) => {
    const c = generarCasoClinico({ arquetipoId: arq.id })
    const sv = c.signosVitales
    const pamEsperada = Math.round((2 * sv.presionArterialDiastolica + sv.presionArterialSistolica) / 3)
    assert.equal(sv.presionArterialMedia, pamEsperada, `PAM divergente en arquetipo ${arq.id}`)
    assert.ok(c.farmacosActivos.length > 0, `Arquetipo ${arq.id} debe contener fármacos activos`)
  })
})

test('Generación masiva de 20 casos mantiene integridad y variedad', () => {
  const lote = generarLoteCasosClinicos({ cantidad: 20 })
  assert.equal(lote.length, 20)
  const nombresSet = new Set<string>()
  const foliosSet = new Set<string>()

  lote.forEach((c) => {
    assert.equal(validarRUT(c.run), true)
    assert.ok(c.nombreCompleto.length > 5)
    assert.ok(c.diagnosticoGlosa.length > 3)
    assert.ok(c.trasladoRed, 'Todo caso debe tener dossier de red')
    assert.ok(c.signosVitales, 'Todo caso debe tener signos vitales')
    assert.ok(c.farmacosActivos.length >= 2, 'Todo caso debe tener fármacos')
    nombresSet.add(c.nombreCompleto)
    foliosSet.add(c.trasladoRed.numeroSolicitud)
  })

  // Verificar variedad: no deben ser todos el mismo paciente ni folio
  assert.ok(nombresSet.size > 15, `Esperaba más de 15 nombres distintos, obtuve ${nombresSet.size}`)
  assert.ok(foliosSet.size > 15, `Esperaba más de 15 folios distintos, obtuve ${foliosSet.size}`)
})
