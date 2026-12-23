import type { CasoClinicoChileno } from './tipos'

/**
 * Formatea una fecha ISO o actual a timestamp canónico HL7 v2 (YYYYMMDDHHMMSS).
 */
export function formatearFechaHL7(fechaIso?: string): string {
  const d = fechaIso ? new Date(fechaIso) : new Date()
  const anyo = d.getFullYear()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  const hora = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  const seg = String(d.getSeconds()).padStart(2, '0')
  return `${anyo}${mes}${dia}${hora}${min}${seg}`
}

/**
 * Formatea una fecha de nacimiento a formato HL7 YYYYMMDD.
 */
export function formatearFechaNacimientoHL7(fechaIso: string): string {
  return fechaIso.replace(/-/g, '').slice(0, 8)
}

/**
 * Genera un mensaje HL7 v2.5.1 ER7 (tuberías y sombreros `|^~\&|`)
 * que representa la admisión o actualización clínica del paciente chileno.
 *
 * Cumple con especificaciones estándar para interoperabilidad con HIS, EHR y GESCA Integra:
 * - MSH: Cabecera con sistema emisor, receptor, timestamp HL7 y control ID.
 * - EVN: Tipo de evento registrado (A01 admisión hospitalaria o A08 actualización).
 * - PID: RUN con Módulo 11 oficial o identificador provisorio IPA/IPE en PID-3,
 *        apellidos y nombres en PID-5, previsión Fonasa/Isapre en PID-38.
 * - PV1: Cuidado asistencial, unidad y cama sugerida, médico regulador.
 * - DG1: Diagnóstico CIE-10 oficial chileno.
 * - OBX: Signos vitales con terminología LOINC y categorización CUDYR.
 */
export function generarMensajeHL7v2(
  caso: CasoClinicoChileno,
  tipoEvento: 'A01' | 'A08' = 'A01'
): string {
  const timestamp = formatearFechaHL7(caso.generadoEn)
  const fechaNac = formatearFechaNacimientoHL7(caso.fechaNacimiento)
  const idControl = `MSG-${caso.id.slice(0, 8).toUpperCase()}`

  // Determinación de tipo de identificador en PID-3
  const tipoIdCodigo = caso.tipoIdentificador === 'IPA' ? 'IPA' : caso.tipoIdentificador === 'IPE' ? 'IPE' : 'RUT'

  // MSH
  const msh = [
    'MSH',
    '^~\\&',
    'CHILEGEN_CLINICO',
    'SSVQ',
    'INTEGRA_HPMM',
    'HOSPITAL_MARGA_MARGA',
    timestamp,
    '',
    `ADT^${tipoEvento}^ADT_${tipoEvento}`,
    idControl,
    'P',
    '2.5.1',
    '',
    '',
    'AL',
    'NE',
    '',
    'ASCII',
    'es-CL',
  ].join('|')

  // EVN
  const evn = [
    'EVN',
    tipoEvento,
    timestamp,
    '',
    '',
    'OPERADOR_CHILEGEN',
  ].join('|')

  // PID
  // PID-3: RUN / IPA / IPE con Módulo 11 verificado
  const pid3 = `${caso.runSinPuntos}^^^MINSAL^${tipoIdCodigo}`
  // PID-5: ApellidoPaterno^PrimerNombre^SegundoNombre^^Prefijo (o ApellidoMaterno)
  const pid5 = `${caso.apellidoPaterno.toUpperCase()}^${caso.primerNombre.toUpperCase()}^${caso.apellidoMaterno.toUpperCase()}`
  // PID-11: Direccion^^Comuna^Region^^^Chile
  const pid11 = `${caso.direccion.toUpperCase()}^^${caso.comuna.toUpperCase()}^${caso.region.toUpperCase()}^^CHL`
  // PID-13: Teléfono
  const pid13 = caso.telefono

  const pid = [
    'PID',
    '1',
    '',
    pid3,
    '',
    pid5,
    caso.nombreSocial ? caso.nombreSocial.toUpperCase() : '',
    fechaNac,
    caso.sexo,
    '',
    '',
    pid11,
    '',
    pid13,
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    caso.prevision,
  ].join('|')

  // PV1
  // PV1-2: Tipo de paciente (I: Inpatient / Hospitalizado, E: Emergency / Urgencia)
  const pv1_2 = caso.triage === 'C1' || caso.triage === 'C2' ? 'E' : 'I'
  // PV1-3: Ubicación asignada (Unidad^Sala^Cama)
  const servicio = caso.servicioSugerido.replace(/\s+/g, '_').toUpperCase()
  const pv1_3 = `${servicio}^SALA-01^CAMA-${caso.id.slice(0, 3)}`
  // PV1-7: Médico tratante/regulador
  const pv1_7 = 'MED-182^SOTO^DRA^^^DRA'

  const pv1 = [
    'PV1',
    '1',
    pv1_2,
    pv1_3,
    caso.nivelCuidado.toUpperCase(),
    '',
    '',
    pv1_7,
    '',
    '',
    servicio,
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    `ADM-${caso.id.slice(0, 6)}`,
    '',
    caso.prevision,
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    timestamp,
  ].join('|')

  // DG1: Diagnóstico principal codificado en CIE-10 MINSAL
  const dg1 = [
    'DG1',
    '1',
    'ICD10',
    `${caso.diagnosticoCie10}^${caso.diagnosticoGlosa.toUpperCase()}^MINSAL_CIE10`,
    '',
    timestamp,
    'A', // Diagnóstico de Admisión
  ].join('|')

  // Segmentos OBX: Signos vitales cuantitativos LOINC
  const vit = caso.signosVitales
  const obxList: string[] = [
    // 1. Presión Arterial Sistólica / Diastólica / PAM
    [
      'OBX', '1', 'NM', '8480-6^Presion Arterial Sistolica^LN', '',
      String(vit.presionArterialSistolica), 'mm[Hg]', '90-140', 'N', '', '', 'F', '', '', timestamp
    ].join('|'),
    [
      'OBX', '2', 'NM', '8462-4^Presion Arterial Diastolica^LN', '',
      String(vit.presionArterialDiastolica), 'mm[Hg]', '60-90', 'N', '', '', 'F', '', '', timestamp
    ].join('|'),
    [
      'OBX', '3', 'NM', '85354-9^Presion Arterial Media^LN', '',
      String(vit.presionArterialMedia), 'mm[Hg]', '70-105', vit.presionArterialMedia < 65 ? 'L' : 'N', '', '', 'F', '', '', timestamp
    ].join('|'),
    // 2. Frecuencia Cardíaca
    [
      'OBX', '4', 'NM', '8867-4^Frecuencia Cardiaca^LN', '',
      String(vit.frecuenciaCardiaca), '/min', '60-100', vit.frecuenciaCardiaca > 100 ? 'H' : 'N', '', '', 'F', '', '', timestamp
    ].join('|'),
    // 3. Frecuencia Respiratoria
    [
      'OBX', '5', 'NM', '9279-1^Frecuencia Respiratoria^LN', '',
      String(vit.frecuenciaRespiratoria), '/min', '12-20', vit.frecuenciaRespiratoria > 22 ? 'H' : 'N', '', '', 'F', '', '', timestamp
    ].join('|'),
    // 4. Saturación O2
    [
      'OBX', '6', 'NM', '2708-6^Saturacion Oxigeno^LN', '',
      String(vit.saturacionOxigeno), '%', '95-100', vit.saturacionOxigeno < 93 ? 'L' : 'N', '', '', 'F', '', '', timestamp
    ].join('|'),
    // 5. Temperatura Axilar
    [
      'OBX', '7', 'NM', '8310-5^Temperatura Corporal Axilar^LN', '',
      String(vit.temperaturaAxilar), 'Cel', '36.0-37.5', vit.temperaturaAxilar >= 38.0 ? 'H' : 'N', '', '', 'F', '', '', timestamp
    ].join('|'),
    // 6. Glasgow Coma Scale
    [
      'OBX', '8', 'NM', '9269-2^Glasgow Coma Scale^LN', '',
      String(vit.escalaGlasgow), '{score}', '3-15', vit.escalaGlasgow < 15 ? 'A' : 'N', '', '', 'F', '', '', timestamp
    ].join('|'),
    // 7. CUDYR (MINSAL)
    [
      'OBX', '9', 'ST', 'CUDYR^Categorizacion CUDYR^MINSAL', '',
      caso.cudyr, '', '', '', '', '', 'F', '', '', timestamp
    ].join('|'),
  ]

  const lineas = [msh, evn, pid, pv1, dg1, ...obxList]
  return lineas.join('\r\n')
}

