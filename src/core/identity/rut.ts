/**
 * Algoritmo oficial de validación y cálculo del Dígito Verificador (Módulo 11) de la República de Chile.
 */
export function calcularDV(rutSinDV: number): string {
  let suma = 0
  let multiplicador = 2
  let rut = Math.floor(Math.abs(rutSinDV))

  while (rut > 0) {
    suma += (rut % 10) * multiplicador
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1
    rut = Math.floor(rut / 10)
  }

  const resto = suma % 11
  const dv = 11 - resto
  if (dv === 11) return '0'
  if (dv === 10) return 'K'
  return String(dv)
}

/** Formatea un número como RUN chileno oficial con puntos y guión (ej: 14.285.714-3). */
export function formatearRUN(rutNum: number, dv: string, conPuntos = true): string {
  const s = String(rutNum)
  if (!conPuntos) {
    return `${s}-${dv}`
  }
  const partes: string[] = []
  let fin = s.length
  while (fin > 0) {
    const inicio = Math.max(0, fin - 3)
    partes.unshift(s.slice(inicio, fin))
    fin = inicio
  }
  return `${partes.join('.')}-${dv}`
}

/** Valida si una cadena de RUN chileno es sintáctica y matemáticamente válida. */
export function validarRUT(rutCompleto: string): boolean {
  if (!rutCompleto) return false
  const limpio = rutCompleto.replace(/[^0-9kK]/g, '').toUpperCase()
  if (limpio.length < 2) return false

  const cuerpo = parseInt(limpio.slice(0, -1), 10)
  const dvIngresado = limpio.slice(-1)
  if (isNaN(cuerpo)) return false

  return calcularDV(cuerpo) === dvIngresado
}

export type TipoRangoEdadRUN = 'pediatrico' | 'joven' | 'adulto' | 'mayor'

export interface IdentidadRUN {
  rutFormateado: string
  rutLimpio: string
  numero: number
  dv: string
}

/**
 * Genera un RUN chileno matemáticamente válido para una categoría etaria.
 * - Pediátrico: RUNs entre 26.000.000 y 29.500.000 (nacidos ~2019-2026)
 * - Joven: RUNs entre 20.000.000 y 25.999.999 (18-28 años)
 * - Adulto: RUNs entre 10.000.000 y 19.999.999 (29-65 años)
 * - Mayor: RUNs entre 4.000.000 y 9.999.999 (65+ años)
 */
export function generarRUNAleatorio(tipo: TipoRangoEdadRUN = 'adulto'): IdentidadRUN {
  let min = 10_000_000
  let max = 19_999_999

  switch (tipo) {
    case 'pediatrico':
      min = 26_000_000
      max = 29_500_000
      break
    case 'joven':
      min = 20_000_000
      max = 25_999_999
      break
    case 'adulto':
      min = 10_000_000
      max = 19_999_999
      break
    case 'mayor':
      min = 4_000_000
      max = 9_999_999
      break
  }

  const numero = Math.floor(Math.random() * (max - min + 1)) + min
  const dv = calcularDV(numero)
  return {
    rutFormateado: formatearRUN(numero, dv, true),
    rutLimpio: `${numero}-${dv}`,
    numero,
    dv,
  }
}

