import test from 'node:test'
import assert from 'node:assert/strict'
import { calcularDV, validarRUT, generarRUNAleatorio } from './rut'

test('Cálculo de Dígito Verificador Módulo 11 (Casos conocidos)', () => {
  // Casos matemáticos exactos del algoritmo Módulo 11 chileno
  assert.equal(calcularDV(11111111), '1')
  assert.equal(calcularDV(14285714), '6')
  assert.equal(calcularDV(11452889), '7')
})

test('Validación de RUN con validarRUT', () => {
  assert.equal(validarRUT('14.285.714-6'), true)
  assert.equal(validarRUT('14285714-6'), true)
  assert.equal(validarRUT('11.111.111-1'), true)
  assert.equal(validarRUT('14.285.714-4'), false) // DV incorrecto
  assert.equal(validarRUT(''), false)
})

test('Generación aleatoria de 500 RUNs válidos', () => {
  for (let i = 0; i < 500; i++) {
    const run = generarRUNAleatorio('adulto')
    assert.equal(validarRUT(run.rutFormateado), true)
    assert.equal(validarRUT(run.rutLimpio), true)
  }
})
