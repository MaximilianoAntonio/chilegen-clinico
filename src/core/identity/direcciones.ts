export interface ComunaChile {
  nombre: string
  region: string
  servicioSalud: string
  hospitalReferencia: string
}

export const COMUNAS_CHILE: ComunaChile[] = [
  // Región de Valparaíso (Red SSVQ)
  { nombre: 'Villa Alemana', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital Provincial Marga Marga' },
  { nombre: 'Quilpué', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital Provincial Marga Marga' },
  { nombre: 'Limache', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital Provincial Marga Marga' },
  { nombre: 'Olmué', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital Provincial Marga Marga' },
  { nombre: 'Quintero', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital de Quintero' },
  { nombre: 'Viña del Mar', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital Dr. Gustavo Fricke' },
  { nombre: 'Quillota', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital San Martín de Quillota' },
  { nombre: 'La Calera', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital San Martín de Quillota' },
  { nombre: 'La Ligua', region: 'Valparaíso', servicioSalud: 'SSVQ-P', hospitalReferencia: 'Hospital San Agustín de La Ligua' },
  { nombre: 'San Felipe', region: 'Valparaíso', servicioSalud: 'Aconcagua', hospitalReferencia: 'Hospital San Camilo' },
  { nombre: 'Los Andes', region: 'Valparaíso', servicioSalud: 'Aconcagua', hospitalReferencia: 'Hospital San Juan de Dios de Los Andes' },
  
  // Región Metropolitana
  { nombre: 'Santiago', region: 'Metropolitana', servicioSalud: 'Metropolitano Central', hospitalReferencia: 'Hospital San Borja Arriarán' },
  { nombre: 'Providencia', region: 'Metropolitana', servicioSalud: 'Metropolitano Oriente', hospitalReferencia: 'Hospital del Salvador' },
  { nombre: 'Puente Alto', region: 'Metropolitana', servicioSalud: 'Metropolitano Sur Oriente', hospitalReferencia: 'Hospital Dr. Sótero del Río' },
  { nombre: 'Maipú', region: 'Metropolitana', servicioSalud: 'Metropolitano Central', hospitalReferencia: 'Hospital El Carmen' },
  { nombre: 'La Florida', region: 'Metropolitana', servicioSalud: 'Metropolitano Sur Oriente', hospitalReferencia: 'Hospital Dra. Eloísa Díaz' },
]

export const CALLES_CHILE = [
  'Av. Marga Marga', 'Av. Valparaíso', 'Calle Condell', 'Calle Prat', 'Av. Troncal Sur',
  'Av. Los Carrera', 'Calle San Martín', 'Av. Libertad', 'Calle O\'Higgins', 'Av. Perú',
  'Av. 1 Norte', 'Calle Freire', 'Calle Blanco Encalada', 'Av. Errázuriz', 'Av. Alemania',
]

export function generarDireccionChilena(comunaPreferencia?: string): {
  direccion: string
  comuna: string
  region: string
  servicioSalud: string
  hospitalReferencia: string
  telefono: string
} {
  let comuna = COMUNAS_CHILE.find((c) => c.nombre.toLowerCase() === comunaPreferencia?.toLowerCase())
  if (!comuna) {
    comuna = COMUNAS_CHILE[Math.floor(Math.random() * COMUNAS_CHILE.length)]
  }

  const calle = CALLES_CHILE[Math.floor(Math.random() * CALLES_CHILE.length)]
  const numero = Math.floor(Math.random() * 3500) + 120
  const depto = Math.random() > 0.65 ? `, Depto. ${Math.floor(Math.random() * 140) + 101}` : ''
  const telefonoNum = Math.floor(Math.random() * 89999999) + 10000000

  return {
    direccion: `${calle} ${numero}${depto}`,
    comuna: comuna.nombre,
    region: comuna.region,
    servicioSalud: comuna.servicioSalud,
    hospitalReferencia: comuna.hospitalReferencia,
    telefono: `+56 9 ${telefonoNum.toString().slice(0, 4)} ${telefonoNum.toString().slice(4)}`,
  }
}

