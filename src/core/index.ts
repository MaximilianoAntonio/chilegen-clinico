/**
 * ChileGen Clínico - Core Engine Exports
 * Generador de Casos Clínicos Sintéticos para el Sistema de Salud Chileno
 */

// Tipos
export * from './clinical/tipos'

// Motor Clínico
export {
  generarCasoClinico,
  generarLoteCasosClinicos,
  ARQUETIPOS_CLINICOS,
} from './clinical/generador'
export { obtenerArquetipo } from './clinical/arquetipos'
export { generarFisiopatologia } from './clinical/fisiopatologia'
export { calcularCUDYR } from './clinical/cudyr'
export { obtenerAlertaIAAS, CATÁLOGO_IAAS } from './clinical/iaas'
export { generarDossierGESCAS, MOTIVOS_MINSAL_CANONICOS } from './clinical/gescas'
export { CATALOGO_CIE10 } from './clinical/cie10'
export { generarBundleFHIR } from './clinical/fhir'
export { generarMensajeHL7v2, formatearFechaHL7, formatearFechaNacimientoHL7 } from './clinical/hl7v2'
export {
  validarMensajeHL7,
  validarMensajeHL7v2,
  validarMensajeFHIR,
  detectarFormatoHL7,
  type DiagnosticoValidacion,
  type HallazgoValidacion,
  type FormatoHL7Detectado,
} from './clinical/validador'

// Identidad Chilena (Módulo 11, Direcciones, Nombres, Previsión)
export {
  calcularDV,
  validarRUT,
  formatearRUN,
  limpiarRUT,
  generarRUNAleatorio,
  generarIdentificadorProvisorio,
} from './identity/rut'
export { generarNombreChileno, NOMBRES_MASCULINOS, NOMBRES_FEMENINOS, APELLIDOS_CHILENOS } from './identity/nombres'
export { generarDireccionChilena, COMUNAS_CHILE } from './identity/direcciones'
export { generarPrevisionChilena, determinarBeneficiarioPRAIS, PREVISIONES_FONASA, PREVISIONES_ISAPRE } from './identity/prevision'

