import type { TipoPrevisionChile } from '../identity/prevision'

export type TriageManchester = 'C1' | 'C2' | 'C3' | 'C4' | 'C5'
export type NivelCuidadoMINSAL = 'critica' | 'intermedia' | 'media' | 'basica'
export type CategoriaCUDYR = 'A1' | 'A2' | 'A3' | 'B1' | 'B2' | 'B3' | 'C1' | 'C2' | 'C3'

export interface PrecaucionAislamiento {
  contacto: boolean
  gotitas: boolean
  aire: boolean
  patogeno?: string
}

export interface ComentarioBitacora {
  id: string
  autor: string
  cargo: string
  institucion: string
  texto: string
  fecha: string
  tipo: 'comentario' | 'resolicitud' | 'rechazo' | 'aceptacion'
  causalRechazo?: string
}

export interface AdjuntoClinicoSintetico {
  id: string
  nombre: string
  tamanio: string
  tipoMime: string
}

export interface SolicitudTrasladoSintetica {
  numeroSolicitud: string
  folioNumerico: number
  ingresadaPor: string
  ingresadaEn: string
  estado: 'enviada' | 'en_gestion' | 'aceptada' | 'rechazada' | 'resolicitada'
  establecimientoOrigen: string
  servicioOrigen: string
  establecimientoDestino: string
  servicioDestino: string
  motivos: string[]
  descripcionClinica: string
  diagnostico: string
  especialidad: string
  cudyr: CategoriaCUDYR
  iaas: string
  esSociosanitario: boolean
  precauciones: ('contacto' | 'gotitas' | 'aire')[]
  adjuntos: AdjuntoClinicoSintetico[]
  comentariosBitacora: ComentarioBitacora[]
}

export interface CasoClinicoChileno {
  id: string
  
  // ── Identidad Sintética (ChileGen Engine) ──
  run: string
  runLimpio: string
  nombreCompleto: string
  primerNombre: string
  apellidoPaterno: string
  apellidoMaterno: string
  sexo: 'M' | 'F'
  edad: number
  fechaNacimiento: string
  telefono: string
  direccion: string
  comuna: string
  region: string
  prevision: TipoPrevisionChile
  grupoSanguineo: 'O+' | 'A+' | 'B+' | 'AB+' | 'O-' | 'A-'
  
  // ── Perfil Asistencial y Diagnóstico (MINSAL) ──
  arquetipoId: string
  arquetipoNombre: string
  diagnosticoCie10: string
  diagnosticoGlosa: string
  triage: TriageManchester
  triageEsi: string
  nivelCuidado: NivelCuidadoMINSAL
  servicioSugerido: string
  canal: 'urgencia' | 'rescate' | 'programada'
  esLeyUrgencia19650: boolean
  esGesaUge: boolean
  esSociosanitario: boolean
  
  // ── Enfermería y Cuidados Clínicos ──
  cudyr: CategoriaCUDYR
  puntajeDependencia: number
  puntajeRiesgo: number
  aislamiento: PrecaucionAislamiento
  
  // ── Dossier de Traslado de Red (Portal Mi SSVQ / GESCAS / UGCC) ──
  trasladoRed?: SolicitudTrasladoSintetica
  
  // ── Metadatos Técnicos ──
  generadoEn: string
  versionGenerador: string
}

export interface ParametrosGeneracion {
  cantidad?: number
  arquetipoId?: string
  edadMin?: number
  edadMax?: number
  sexo?: 'M' | 'F'
  prevision?: 'fonasa' | 'isapre' | 'todas'
  comuna?: string
  incluirDossierRed?: boolean
}

