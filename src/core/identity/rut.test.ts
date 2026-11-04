import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calcularDV,
  validarRUT,
  limpiarRUT,
  generarRUNAleatorio,
  generarIdentificadorProvisorio,
} from './rut'

test('Cálculo de Dígito Verificador Módulo 11 (Casos conocidos)', () => {
  // Casos matemáticos exactos del algoritmo Módulo 11 chileno
  assert.equal(calcularDV(11111111), '1')
  assert.equal(calcularDV(14285714), '6')
  assert.equal(calcularDV(11452889), '7')
})

test('Validación de RUN con validarRUT', () => {
  assert.equal(validarRUT('14.285.714-6'), true)
  assert.equal(validarRUT('14285714-6'), true)
  assert.equal(validarRUT('142857146'), true)
  assert.equal(validarRUT('11.111.111-1'), true)
  assert.equal(validarRUT('14.285.714-4'), false) // DV incorrecto
  assert.equal(validarRUT(''), false)
})

test('Limpieza de RUT con limpiarRUT', () => {
  assert.equal(limpiarRUT('11.452.889-4'), '114528894')
  assert.equal(limpiarRUT('14.285.714-K'), '14285714K')
  assert.equal(limpiarRUT('14285714-k'), '14285714K')
})

test('Generación aleatoria de 500 RUNs válidos con consistencia de propiedades', () => {
  for (let i = 0; i < 500; i++) {
    const run = generarRUNAleatorio('adulto')
    assert.equal(validarRUT(run.rutFormateado), true)
    assert.equal(validarRUT(run.rutLimpio), true)
    assert.equal(validarRUT(run.rutSinPuntos), true)
    // rutLimpio no debe contener puntos ni guion
    assert.match(run.rutLimpio, /^[0-9]+[0-9K]$/)
    // rutSinPuntos debe contener guion pero no puntos
    assert.match(run.rutSinPuntos, /^[0-9]+-[0-9K]$/)
  }
})

test('Generación de Identificadores Provisorios de Salud (IPA / IPE)', () => {
  const ipa = generarIdentificadorProvisorio('IPA')
  assert.match(ipa.rutFormateado, /^IPA-\d{3}\.\d{3}\.\d{3}-[\dK]$/)
  assert.match(ipa.rutLimpio, /^IPA\d{9}[\dK]$/)
  assert.match(ipa.rutSinPuntos, /^IPA-\d{9}-[\dK]$/)
  assert.equal(calcularDV(ipa.numero), ipa.dv)

  const ipe = generarIdentificadorProvisorio('IPE')
  assert.match(ipe.rutFormateado, /^IPE-\d{3}\.\d{3}\.\d{3}-[\dK]$/)
  assert.equal(calcularDV(ipe.numero), ipe.dv)
})
