import test from 'node:test'
import assert from 'node:assert/strict'
import { generarCasoClinico } from './generador'
import { generarBundleFHIR } from './fhir'

test('Generación de Bundle HL7 FHIR R4 cumple especificación CL-Core', () => {
  const caso = generarCasoClinico({ arquetipoId: 'critico-shock' })
  const bundle = generarBundleFHIR(caso)

  assert.equal(bundle.resourceType, 'Bundle')
  assert.equal(bundle.type, 'collection')
  assert.ok(bundle.meta.profile.includes('https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/BundleClCore'))
  assert.ok(bundle.entry.length >= 8, 'Bundle debe contener Patient, Encounter, Condition, Observations y ServiceRequest')

  // Validar Patient
  const patientEntry = bundle.entry.find((e: any) => e.resource.resourceType === 'Patient')
  assert.ok(patientEntry, 'Debe existir recurso Patient')
  assert.equal(patientEntry.resource.identifier[0].value, caso.run)
  assert.equal(patientEntry.resource.gender, caso.sexo === 'M' ? 'male' : 'female')
  assert.ok(patientEntry.resource.meta.profile.includes('https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/CorePacienteCl'))

  // Validar Encounter
  const encounterEntry = bundle.entry.find((e: any) => e.resource.resourceType === 'Encounter')
  assert.ok(encounterEntry, 'Debe existir recurso Encounter')
  assert.equal(encounterEntry.resource.status, 'in-progress')

  // Validar Condition
  const conditionEntry = bundle.entry.find((e: any) => e.resource.resourceType === 'Condition')
  assert.ok(conditionEntry, 'Debe existir recurso Condition')
  assert.equal(conditionEntry.resource.code.coding[0].code, caso.diagnosticoCie10)

  // Validar Observations LOINC de signos vitales
  const paEntry = bundle.entry.find((e: any) => e.resource.resourceType === 'Observation' && e.resource.code?.coding?.[0]?.code === '85354-9')
  assert.ok(paEntry, 'Debe existir observación panel PA LOINC 85354-9')
  assert.equal(paEntry.resource.component.length, 3)

  const fcEntry = bundle.entry.find((e: any) => e.resource.resourceType === 'Observation' && e.resource.code?.coding?.[0]?.code === '8867-4')
  assert.ok(fcEntry, 'Debe existir observación FC LOINC 8867-4')

  // Validar ServiceRequest para traslado de red
  if (caso.trasladoRed) {
    const srEntry = bundle.entry.find((e: any) => e.resource.resourceType === 'ServiceRequest')
    assert.ok(srEntry, 'Debe existir recurso ServiceRequest')
    assert.ok(srEntry.resource.meta.profile.includes('https://minsal.cl/fhir/StructureDefinition/ServiceRequestTrasladoCl'))
    assert.equal(srEntry.resource.identifier[0].value, caso.trasladoRed.numeroSolicitud)
  }
})

