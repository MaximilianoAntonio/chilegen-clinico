import type { CategoriaCUDYR } from './tipos'

export interface EvaluacionCUDYR {
  categoria: CategoriaCUDYR
  puntosDependencia: number
  puntosRiesgo: number
  descripcionDependencia: string
  descripcionRiesgo: string
  horasEnfermeriaEstimadas: number
}

/**
 * Sistema CUDYR (Categorización de Usuarios según Dependencia y Riesgo).
 * Estándar oficial MINSAL para dotación de enfermería y gestión de camas hospitalarias.
 * 
 * Riesgo:
 *  A (Alto riesgo vital / inestabilidad): 19 - 24 puntos
 *  B (Medio riesgo / estabilidad relativa): 12 - 18 puntos
 *  C (Bajo riesgo / estabilidad clínica): 8 - 11 puntos
 * 
 * Dependencia:
 *  1 (Total / Dependiente absoluto): 19 - 24 puntos
 *  2 (Parcial / Asistencia moderada): 12 - 18 puntos
 *  3 (Independiente / Autovalente): 8 - 11 puntos
 */
export function calcularCUDYR(categoriaDeseada?: CategoriaCUDYR): EvaluacionCUDYR {
  const cat = categoriaDeseada || 'B1'
  const letraRiesgo = cat.charAt(0) as 'A' | 'B' | 'C'
  const numeroDep = cat.charAt(1) as '1' | '2' | '3'

  let puntosRiesgo = 14
  if (letraRiesgo === 'A') puntosRiesgo = Math.floor(Math.random() * 5) + 20
  if (letraRiesgo === 'B') puntosRiesgo = Math.floor(Math.random() * 6) + 13
  if (letraRiesgo === 'C') puntosRiesgo = Math.floor(Math.random() * 3) + 9

  let puntosDep = 14
  if (numeroDep === '1') puntosDep = Math.floor(Math.random() * 5) + 20
  if (numeroDep === '2') puntosDep = Math.floor(Math.random() * 6) + 13
  if (numeroDep === '3') puntosDep = Math.floor(Math.random() * 3) + 9

  const descripcionesRiesgo = {
    A: 'Alto riesgo de paro cardiorrespiratorio o inestabilidad hemodinámica',
    B: 'Riesgo moderado, requiere monitoreo horario de signos vitales',
    C: 'Bajo riesgo, paciente compensado con control habitual por turno',
  }

  const descripcionesDep = {
    '1': 'Dependencia total en baño, alimentación, movilización y eliminación',
    '2': 'Dependencia parcial, requiere asistencia para deambulación o curaciones',
    '3': 'Autovalente o asistencia mínima para actividades de la vida diaria',
  }

  const horas = {
    A1: 12.5,
    A2: 9.8,
    A3: 7.2,
    B1: 6.8,
    B2: 5.1,
    B3: 3.9,
    C1: 4.5,
    C2: 3.2,
    C3: 1.8,
  }

  return {
    categoria: cat,
    puntosDependencia: puntosDep,
    puntosRiesgo: puntosRiesgo,
    descripcionDependencia: descripcionesDep[numeroDep],
    descripcionRiesgo: descripcionesRiesgo[letraRiesgo],
    horasEnfermeriaEstimadas: horas[cat] || 5.0,
  }
}

