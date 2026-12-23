import test from 'node:test'
import assert from 'node:assert/strict'
import { generarCasoClinico } from './generador'
import { generarBundleFHIR } from './fhir'
import { generarMensajeHL7v2 } from './hl7v2'
import { validarMensajeHL7, validarMensajeHL7v2, validarMensajeFHIR } from './validador'

test('Validador HL7 FHIR: Bundle CL-Core generado es 100% válido', () => {
  const caso = generarCasoClinico({ arquetipoId: 'critico-shock' })
  const bundle = generarBundleFHIR(caso)
  const diag = validarMensajeFHIR(bundle)

  assert.equal(diag.valido, true, 'El bundle generado debe ser válido')
  assert.equal(diag.formato, 'fhir-r4')
  assert.equal(diag.detalles.identidadVerificada, true)
  assert.ok(diag.detalles.normativasCumplidas.length >= 3)
  assert.equal(diag.errores.filter((e) => e.severidad === 'error').length, 0)
})

test('Validador HL7 FHIR: Detecta RUN con dígito verificador adulterado', () => {
  const caso = generarCasoClinico({ arquetipoId: 'adulto-quirurgico' })
  const bundle = generarBundleFHIR(caso)

  // Adulterar RUN en Patient
  const patientEntry = bundle.entry.find((e: any) => e.resource.resourceType === 'Patient')
  patientEntry.resource.identifier[0].value = '11.111.111-9' // DV incorrecto para 11111111 (es 1)

  const diag = validarMensajeFHIR(bundle)
  assert.equal(diag.valido, false, 'Debe fallar ante RUN adulterado')
  const errRun = diag.errores.find((e) => e.campo === 'identifier.value' && e.severidad === 'error')
  assert.ok(errRun, 'Debe reportar error específico de Módulo 11')
})

test('Validador HL7 v2: Mensaje ADT^A01 generado es 100% válido', () => {
  const caso = generarCasoClinico({ arquetipoId: 'cardiovascular-iam', tipoIdentificador: 'RUN' })
  const hl7v2 = generarMensajeHL7v2(caso, 'A01')
  const diag = validarMensajeHL7v2(hl7v2)

  assert.equal(diag.valido, true, 'El mensaje HL7 v2 generado debe ser válido')
  assert.equal(diag.formato, 'hl7-v2')
  assert.equal(diag.detalles.identidadVerificada, true)
  assert.ok(diag.detalles.normativasCumplidas.some((n) => n.includes('Módulo 11')))
  assert.equal(diag.errores.filter((e) => e.severidad === 'error').length, 0)
})

test('Validador HL7 v2: Falla si no tiene segmento PID o MSH', () => {
  const mensajeMalformado = 'EVN|A01|20261104120000\r\nPV1|1|I|URGENCIA'
  const diag = validarMensajeHL7v2(mensajeMalformado)

  assert.equal(diag.valido, false)
  const errMsh = diag.errores.find((e) => e.campo === 'MSH')
  assert.ok(errMsh, 'Debe exigir MSH como primer segmento')
  const errPid = diag.errores.find((e) => e.campo === 'PID')
  assert.ok(errPid, 'Debe exigir PID')
})

test('Validador unificado auto-detecta formato y procesa strings y objetos', () => {
  const caso = generarCasoClinico({ arquetipoId: 'pediatrico-respiratorio' })

  // Probar string HL7 v2
  const v2String = generarMensajeHL7v2(caso, 'A01')
  const diagV2 = validarMensajeHL7(v2String)
  assert.equal(diagV2.formato, 'hl7-v2')
  assert.equal(diagV2.valido, true)

  // Probar JSON FHIR
  const fhirString = JSON.stringify(generarBundleFHIR(caso))
  const diagFhir = validarMensajeHL7(fhirString)
  assert.equal(diagFhir.formato, 'fhir-r4')
  assert.equal(diagFhir.valido, true)
})

