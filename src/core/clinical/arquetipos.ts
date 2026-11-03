import type { TriageManchester, NivelCuidadoMINSAL, CategoriaCUDYR } from './tipos'
import type { TipoRangoEdadRUN } from '../identity/rut'

export interface DefinicionArquetipoClinico {
  id: string
  nombre: string
  descripcion: string
  edadMin: number
  edadMax: number
  sexoPermitido?: 'M' | 'F'
  tipoRangoRUN: TipoRangoEdadRUN
  cie10Codigo: string
  diagnosticoGlosa: string
  especialidad: string
  triage: TriageManchester
  triageEsi: string
  nivelCuidado: NivelCuidadoMINSAL
  servicioSugerido: string
  canalSugerido: 'urgencia' | 'rescate' | 'programada'
  esLeyUrgencia: boolean
  esGes: boolean
  esSociosanitario: boolean
  cudyrTipico: CategoriaCUDYR
  patogenoIaas?: string
  requiereTrasladoRed: boolean
  motivosTrasladoTipicos?: string[]
}

export const ARQUETIPOS_CLINICOS: DefinicionArquetipoClinico[] = [
  {
    id: 'critico-shock',
    nombre: 'Shock Séptico Grave (C1 - Crítico UPC)',
    descripcion: 'Riesgo vital agudo con colapso hemodinámico. Paciente prioritario para UCI bajo Ley de Urgencia.',
    edadMin: 35,
    edadMax: 82,
    tipoRangoRUN: 'adulto',
    cie10Codigo: 'A41.9',
    diagnosticoGlosa: 'Shock séptico de foco pulmonar con falla multiorgánica',
    especialidad: 'Medicina Intensiva',
    triage: 'C1',
    triageEsi: 'ESI-1',
    nivelCuidado: 'critica',
    servicioSugerido: 'Unidad de Cuidados Intensivos (UCI)',
    canalSugerido: 'urgencia',
    esLeyUrgencia: true,
    esGes: false,
    esSociosanitario: false,
    cudyrTipico: 'A1',
    requiereTrasladoRed: false,
  },
  {
    id: 'critico-iam',
    nombre: 'Infarto Agudo Miocardio (C2 - Coronario / UTI)',
    descripcion: 'Síndrome coronario agudo con supradesnivel ST. Requiere cama Intermedia y hemodinamia urgente.',
    edadMin: 42,
    edadMax: 80,
    tipoRangoRUN: 'adulto',
    cie10Codigo: 'I21.0',
    diagnosticoGlosa: 'Infarto agudo del miocardio transmural de la pared anterior',
    especialidad: 'Cardiología',
    triage: 'C2',
    triageEsi: 'ESI-2',
    nivelCuidado: 'intermedia',
    servicioSugerido: 'Unidad de Tratamiento Intermedio (UTI)',
    canalSugerido: 'urgencia',
    esLeyUrgencia: true,
    esGes: true,
    esSociosanitario: false,
    cudyrTipico: 'A2',
    requiereTrasladoRed: false,
  },
  {
    id: 'adulto-quirurgico',
    nombre: 'Abdomen Agudo / Cirugía (C2 - Apendicitis)',
    descripcion: 'Apendicitis aguda con peritonitis localizada. Requiere pabellón de urgencia y cama en Cirugía.',
    edadMin: 18,
    edadMax: 65,
    tipoRangoRUN: 'adulto',
    cie10Codigo: 'K35.8',
    diagnosticoGlosa: 'Apendicitis aguda con peritonitis localizada en preparación para pabellón',
    especialidad: 'Cirugía General',
    triage: 'C2',
    triageEsi: 'ESI-2',
    nivelCuidado: 'media',
    servicioSugerido: 'Cirugía Adulto',
    canalSugerido: 'urgencia',
    esLeyUrgencia: false,
    esGes: false,
    esSociosanitario: false,
    cudyrTipico: 'B1',
    requiereTrasladoRed: false,
  },
  {
    id: 'medicina-infeccioso',
    nombre: 'Neumonía Grave con Aislamiento (C3 - Medicina)',
    descripcion: 'Infección respiratoria aguda con compromiso parenquimatoso y aislamiento de contacto.',
    edadMin: 30,
    edadMax: 88,
    tipoRangoRUN: 'adulto',
    cie10Codigo: 'J18.9',
    diagnosticoGlosa: 'Neumonía adquirida en la comunidad grave con insuficiencia respiratoria',
    especialidad: 'Medicina Interna',
    triage: 'C3',
    triageEsi: 'ESI-3',
    nivelCuidado: 'media',
    servicioSugerido: 'Medicina Interna',
    canalSugerido: 'urgencia',
    esLeyUrgencia: false,
    esGes: true,
    esSociosanitario: false,
    cudyrTipico: 'B2',
    patogenoIaas: 'SAMR',
    requiereTrasladoRed: false,
  },
  {
    id: 'pediatrico-respiratorio',
    nombre: 'Bronquiolitis Grave por VRS (C2 - Pediatría HPMM)',
    descripcion: 'Lactante con insuficiencia respiratoria aguda por Virus Sincicial. Aislamiento respiratorio.',
    edadMin: 0,
    edadMax: 4,
    tipoRangoRUN: 'pediatrico',
    cie10Codigo: 'J21.0',
    diagnosticoGlosa: 'Bronquiolitis aguda debida a virus respiratorio sincicial (VRS) con apremio respiratorio',
    especialidad: 'Pediatría',
    triage: 'C2',
    triageEsi: 'ESI-2',
    nivelCuidado: 'media',
    servicioSugerido: 'Servicio de Pediatría y Neonatología',
    canalSugerido: 'urgencia',
    esLeyUrgencia: true,
    esGes: false,
    esSociosanitario: false,
    cudyrTipico: 'A1',
    patogenoIaas: 'Virus Respiratorio Sincicial (VRS)',
    requiereTrasladoRed: false,
  },
  {
    id: 'obstetrico-urgencia',
    nombre: 'Urgencia Obstétrica / Preeclampsia (C2 - Maternidad)',
    descripcion: 'Gestante de 34 semanas con cifras tensionales severas y monitoreo fetal. Requiere cama materna.',
    edadMin: 18,
    edadMax: 44,
    sexoPermitido: 'F',
    tipoRangoRUN: 'adulto',
    cie10Codigo: 'O14.1',
    diagnosticoGlosa: 'Preeclampsia severa con crisis hipertensiva y proteinuria significativa',
    especialidad: 'Gineco-Obstetricia',
    triage: 'C2',
    triageEsi: 'ESI-2',
    nivelCuidado: 'intermedia',
    servicioSugerido: 'Servicio Gineco-Obstetricia (Maternidad)',
    canalSugerido: 'urgencia',
    esLeyUrgencia: true,
    esGes: false,
    esSociosanitario: false,
    cudyrTipico: 'A2',
    requiereTrasladoRed: false,
  },
  {
    id: 'geriatrico-sociosanitario',
    nombre: 'Caso Red Mi SSVQ (Hugo Estay #15721 - KPC NDM)',
    descripcion: 'PNA bilateral por KPC NDM tratada. Requiere curaciones y kinesiología motora. Caso sociosanitario de red.',
    edadMin: 65,
    edadMax: 88,
    tipoRangoRUN: 'mayor',
    cie10Codigo: 'N10',
    diagnosticoGlosa: 'PNA BILATERAL POR KPC NDM TRATADA',
    especialidad: 'Urología',
    triage: 'C2',
    triageEsi: 'ESI-2',
    nivelCuidado: 'media',
    servicioSugerido: 'Médico Quirúrgico 2',
    canalSugerido: 'rescate',
    esLeyUrgencia: false,
    esGes: false,
    esSociosanitario: true,
    cudyrTipico: 'B1',
    patogenoIaas: 'KPC NDM tratada',
    requiereTrasladoRed: true,
    motivosTrasladoTipicos: [
      'Continuar tratamiento farmacológico',
      'Continuar curaciones',
      'Rehabilitación integral',
    ],
  },
  {
    id: 'rescate-ugcc',
    nombre: 'Derivación Rescate UGCC Ley 19.650 (ACV Isquémico)',
    descripcion: 'Paciente proveniente de centro privado bajo Ley de Urgencia con solicitud de rescate por riesgo vital.',
    edadMin: 45,
    edadMax: 78,
    tipoRangoRUN: 'adulto',
    cie10Codigo: 'I63.9',
    diagnosticoGlosa: 'Infarto cerebral isquémico agudo no especificado en evolución',
    especialidad: 'Neurología / UPC',
    triage: 'C1',
    triageEsi: 'ESI-1',
    nivelCuidado: 'critica',
    servicioSugerido: 'Unidad de Paciente Crítico (UPC)',
    canalSugerido: 'rescate',
    esLeyUrgencia: true,
    esGes: true,
    esSociosanitario: false,
    cudyrTipico: 'A1',
    requiereTrasladoRed: true,
    motivosTrasladoTipicos: [
      'Continuar tratamiento farmacológico',
      'Capacidad diagnóstica',
    ],
  },
]

export function obtenerArquetipo(id?: string): DefinicionArquetipoClinico {
  if (id) {
    const encontrado = ARQUETIPOS_CLINICOS.find((a) => a.id === id)
    if (encontrado) return encontrado
  }
  // Por defecto retorna un caso representativo de red o aleatorio
  return ARQUETIPOS_CLINICOS[Math.floor(Math.random() * ARQUETIPOS_CLINICOS.length)]
}

