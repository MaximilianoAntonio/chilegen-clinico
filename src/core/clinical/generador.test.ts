import test from 'node:test'
import assert from 'node:assert/strict'
import { generarCasoClinico, generarLoteCasosClinicos } from './generador'
import { validarRUT } from '../identity/rut'

test('Generación de caso obstétrico tiene sexo Femenino y CIE-10 coherente', () => {
  const caso = generarCasoClinico({ arquetipoId: 'obstetrico-urgencia' })
  assert.equal(caso.sexo, 'F')
  assert.equal(caso.diagnosticoCie10, 'O14.1')
  assert.equal(validarRUT(caso.run), true)
  assert.ok(caso.edad >= 18 && caso.edad <= 44)
})

test('Generación de caso pediátrico tiene edad <= 5', () => {
  const caso = generarCasoClinico({ arquetipoId: 'pediatrico-respiratorio' })
  assert.ok(caso.edad <= 4)
  assert.equal(caso.diagnosticoCie10, 'J21.0')
  assert.equal(validarRUT(caso.run), true)
})

test('Generación del caso canónico Hugo Estay (#15721)', () => {
  const caso = generarCasoClinico({ arquetipoId: 'geriatrico-sociosanitario' })
  assert.equal(caso.diagnosticoCie10, 'N10')
  assert.equal(caso.esSociosanitario, true)
  assert.ok(caso.trasladoRed)
  assert.ok(caso.trasladoRed.comentariosBitacora.length >= 3)
})

test('Generación masiva de 20 casos mantiene integridad', () => {
  const lote = generarLoteCasosClinicos({ cantidad: 20 })
  assert.equal(lote.length, 20)
  lote.forEach((c) => {
    assert.equal(validarRUT(c.run), true)
    assert.ok(c.nombreCompleto.length > 5)
    assert.ok(c.diagnosticoGlosa.length > 3)
  })
})

