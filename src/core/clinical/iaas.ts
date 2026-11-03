import type { PrecaucionAislamiento } from './tipos'

export interface AlertaMicrobiologica {
  patogeno: string
  glosaIAAS: string
  precaucion: PrecaucionAislamiento
  precaucionesLista: ('contacto' | 'gotitas' | 'aire')[]
}

export const CATÁLOGO_IAAS: AlertaMicrobiologica[] = [
  {
    patogeno: 'KPC NDM tratada',
    glosaIAAS: 'KPC NDM tratada (Carbapenemasa tipo NDM)',
    precaucion: { contacto: true, gotitas: false, aire: false, patogeno: 'Klebsiella pneumoniae Carbapenemasa (KPC-NDM)' },
    precaucionesLista: ['contacto'],
  },
  {
    patogeno: 'Clostridioides difficile',
    glosaIAAS: 'Toxina A/B positiva para C. difficile',
    precaucion: { contacto: true, gotitas: false, aire: false, patogeno: 'Clostridioides difficile (Aseo con Hipoclorito)' },
    precaucionesLista: ['contacto'],
  },
  {
    patogeno: 'Virus Respiratorio Sincicial (VRS)',
    glosaIAAS: 'Panel respiratorio IFI positivo para VRS',
    precaucion: { contacto: true, gotitas: true, aire: false, patogeno: 'Virus Respiratorio Sincicial (Cohorte Pediátrica)' },
    precaucionesLista: ['contacto', 'gotitas'],
  },
  {
    patogeno: 'Staphylococcus aureus resistente a meticilina (SAMR)',
    glosaIAAS: 'SAMR en herida operatoria',
    precaucion: { contacto: true, gotitas: false, aire: false, patogeno: 'Staphylococcus aureus resistente a meticilina' },
    precaucionesLista: ['contacto'],
  },
  {
    patogeno: 'Mycobacterium tuberculosis',
    glosaIAAS: 'Baciloscopía positiva (Sospecha TBC activa)',
    precaucion: { contacto: false, gotitas: false, aire: true, patogeno: 'Mycobacterium tuberculosis (Presión Negativa)' },
    precaucionesLista: ['aire'],
  },
]

export function obtenerAlertaIAAS(patogenoId?: string): AlertaMicrobiologica {
  if (patogenoId) {
    const encontrado = CATÁLOGO_IAAS.find((i) => i.patogeno.toLowerCase().includes(patogenoId.toLowerCase()))
    if (encontrado) return encontrado
  }
  return {
    patogeno: 'Sin alertas microbiológicas',
    glosaIAAS: 'Sin alertas microbiológicas activas',
    precaucion: { contacto: false, gotitas: false, aire: false },
    precaucionesLista: [],
  }
}

