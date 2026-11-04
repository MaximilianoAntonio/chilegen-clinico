export type TipoPrevisionChile =
  | 'Fonasa A'
  | 'Fonasa B'
  | 'Fonasa C'
  | 'Fonasa D'
  | 'Isapre Banmédica'
  | 'Isapre Colmena'
  | 'Isapre Consalud'
  | 'Isapre Cruz Blanca'
  | 'Isapre Nueva Masvida'
  | 'Isapre Vida Tres'
  | 'Dipreca'
  | 'Capredena'

export const PREVISIONES_FONASA: TipoPrevisionChile[] = ['Fonasa A', 'Fonasa B', 'Fonasa C', 'Fonasa D']
export const PREVISIONES_ISAPRE: TipoPrevisionChile[] = [
  'Isapre Banmédica',
  'Isapre Colmena',
  'Isapre Consalud',
  'Isapre Cruz Blanca',
  'Isapre Nueva Masvida',
  'Isapre Vida Tres',
]

export function generarPrevisionChilena(preferencia?: 'fonasa' | 'isapre' | 'todas', esVulnerable = false): TipoPrevisionChile {
  if (esVulnerable) {
    return Math.random() > 0.5 ? 'Fonasa A' : 'Fonasa B'
  }

  if (preferencia === 'fonasa') {
    return PREVISIONES_FONASA[Math.floor(Math.random() * PREVISIONES_FONASA.length)]
  }

  if (preferencia === 'isapre') {
    return PREVISIONES_ISAPRE[Math.floor(Math.random() * PREVISIONES_ISAPRE.length)]
  }

  // Distribución real en el sistema público chileno (~80% Fonasa, 15% Isapre, 5% FFAA)
  const r = Math.random()
  if (r < 0.78) {
    return PREVISIONES_FONASA[Math.floor(Math.random() * PREVISIONES_FONASA.length)]
  } else if (r < 0.94) {
    return PREVISIONES_ISAPRE[Math.floor(Math.random() * PREVISIONES_ISAPRE.length)]
  } else {
    return Math.random() > 0.5 ? 'Dipreca' : 'Capredena'
  }
}

/**
 * Determina si el paciente es beneficiario de la Ley 19.992 / 19.123 (PRAIS - Programa de Reparación y Atención Integral de Salud).
 * Confiere gratuidad total en prestaciones ambulatorias y hospitalarias en toda la red pública nacional.
 */
export function determinarBeneficiarioPRAIS(edad: number, esSociosanitario = false): boolean {
  // Adultos mayores y casos sociosanitarios tienen mayor prevalencia histórica
  if (esSociosanitario && edad >= 60) {
    return Math.random() < 0.22
  }
  if (edad >= 55) {
    return Math.random() < 0.06
  }
  return Math.random() < 0.02
}
