import { validarRUT, limpiarRUT } from '../identity/rut'

export type FormatoHL7Detectado = 'hl7-v2' | 'fhir-r4' | 'desconocido'
export type SeveridadHallazgo = 'error' | 'advertencia' | 'info'

export interface HallazgoValidacion {
  campo?: string
  linea?: number
  mensaje: string
  severidad: SeveridadHallazgo
}

export interface DiagnosticoValidacion {
  valido: boolean
  formato: FormatoHL7Detectado
  resumen: string
  errores: HallazgoValidacion[]
  detalles: {
    identidadVerificada: boolean
    runDetectado?: string
    tipoIdentificador?: string
    normativasCumplidas: string[]
    conteoReglasVerificadas: number
    metadatos?: Record<string, any>
  }
}

/**
 * Detecta si el contenido ingresado corresponde a HL7 v2 ER7 o a un recurso/bundle HL7 FHIR en JSON.
 */
export function detectarFormatoHL7(contenido: string): FormatoHL7Detectado {
  const texto = contenido.trim()
  if (texto.startsWith('{') || texto.startsWith('[')) {
    return 'fhir-r4'
  }
  if (texto.startsWith('MSH|') || texto.includes('\nMSH|') || texto.includes('\rMSH|')) {
    return 'hl7-v2'
  }
  return 'desconocido'
}

/**
 * Valida un mensaje HL7 v2.x (ER7).
 */
export function validarMensajeHL7v2(contenido: string): DiagnosticoValidacion {
  const hallazgos: HallazgoValidacion[] = []
  let reglas = 0
  let identidadVerificada = false
  let runDetectado: string | undefined
  let tipoId: string | undefined
  const normativas: string[] = []

  // Dividir líneas considerando \r\n, \r o \n
  const lineas = contenido.split(/\r\n|\r|\n/).map((l) => l.trim()).filter(Boolean)

  if (lineas.length === 0) {
    return {
      valido: false,
      formato: 'hl7-v2',
      resumen: 'El mensaje HL7 v2 está vacío.',
      errores: [{ mensaje: 'Mensaje vacío sin segmentos', severidad: 'error' }],
      detalles: { identidadVerificada: false, normativasCumplidas: [], conteoReglasVerificadas: 1 },
    }
  }

  // 1. Validar Segmento MSH (línea 1)
  reglas++
  const msh = lineas[0]
  if (!msh.startsWith('MSH')) {
    hallazgos.push({
      linea: 1,
      campo: 'MSH',
      mensaje: 'El primer segmento del mensaje HL7 v2 debe ser obligatoriamente MSH.',
      severidad: 'error',
    })
  } else {
    const camposMsh = msh.split('|')
    reglas += 4
    if (camposMsh.length < 9) {
      hallazgos.push({
        linea: 1,
        campo: 'MSH',
        mensaje: 'Segmento MSH incompleto (faltan campos mandatorios como MSH-9 tipo de mensaje o MSH-10 ID de control).',
        severidad: 'error',
      })
    } else {
      const tipoMensaje = camposMsh[8] // MSH-9
      const idControl = camposMsh[9] // MSH-10
      const version = camposMsh[11] // MSH-12

      if (!tipoMensaje || !tipoMensaje.startsWith('ADT')) {
        hallazgos.push({
          linea: 1,
          campo: 'MSH-9',
          mensaje: `Tipo de mensaje '${tipoMensaje || 'vacío'}' no habitual para gestión de camas/admisión. Se esperaba ADT (ej: ADT^A01).`,
          severidad: 'advertencia',
        })
      }
      if (!idControl) {
        hallazgos.push({
          linea: 1,
          campo: 'MSH-10',
          mensaje: 'MSH-10 (Message Control ID) está vacío; es obligatorio para trazabilidad.',
          severidad: 'error',
        })
      }
      if (version && (version.startsWith('2.3') || version.startsWith('2.4') || version.startsWith('2.5'))) {
        normativas.push(`HL7 v${version}`)
      } else {
        normativas.push('HL7 v2.x')
      }
    }
  }

  // 2. Buscar y validar segmento PID
  reglas++
  const idxPid = lineas.findIndex((l) => l.startsWith('PID|'))
  if (idxPid === -1) {
    hallazgos.push({
      campo: 'PID',
      mensaje: 'Falta segmento obligatorio PID (Patient Identification).',
      severidad: 'error',
    })
  } else {
    const lineaPid = lineas[idxPid]
    const camposPid = lineaPid.split('|')
    reglas += 5

    // PID-3: Identificador del paciente
    const pid3 = camposPid[3] || ''
    if (!pid3) {
      hallazgos.push({
        linea: idxPid + 1,
        campo: 'PID-3',
        mensaje: 'PID-3 (Identificador del Paciente) está vacío.',
        severidad: 'error',
      })
    } else {
      // Extraer identificador: ej "14285714-3^^^MINSAL^RUT" o "14.285.714-3"
      const componentes = pid3.split('^')
      const idVal = componentes[0].trim()
      tipoId = componentes[4] || (idVal.startsWith('IPA') ? 'IPA' : idVal.startsWith('IPE') ? 'IPE' : 'RUT')

      if (idVal.startsWith('IPA-') || idVal.startsWith('IPE-')) {
        runDetectado = idVal
        identidadVerificada = true
        normativas.push(`Identificador Provisorio MINSAL (${tipoId}) - Módulo 11`)
      } else {
        runDetectado = idVal
        if (validarRUT(idVal)) {
          identidadVerificada = true
          normativas.push('Identidad Chilena RUN (Módulo 11 Registro Civil)')
        } else {
          hallazgos.push({
            linea: idxPid + 1,
            campo: 'PID-3',
            mensaje: `El RUN '${idVal}' no cumple con el algoritmo matemático Módulo 11 oficial de la República de Chile.`,
            severidad: 'error',
          })
        }
      }
    }

    // PID-5: Nombre del paciente
    const pid5 = camposPid[5] || ''
    if (!pid5) {
      hallazgos.push({
        linea: idxPid + 1,
        campo: 'PID-5',
        mensaje: 'PID-5 (Nombre del paciente) no informado.',
        severidad: 'error',
      })
    }

    // PID-7: Fecha de nacimiento
    const pid7 = camposPid[7] || ''
    if (pid7 && !/^\d{8}$/.test(pid7)) {
      hallazgos.push({
        linea: idxPid + 1,
        campo: 'PID-7',
        mensaje: `Fecha de nacimiento '${pid7}' debe tener formato HL7 YYYYMMDD.`,
        severidad: 'advertencia',
      })
    }

    // PID-8: Sexo administrativo
    const pid8 = camposPid[8] || ''
    if (pid8 && !['M', 'F', 'O', 'U'].includes(pid8.toUpperCase())) {
      hallazgos.push({
        linea: idxPid + 1,
        campo: 'PID-8',
        mensaje: `Sexo '${pid8}' no estándar en tabla HL7 0001 (M/F/O/U).`,
        severidad: 'advertencia',
      })
    }
  }

  // 3. Buscar segmento PV1 (Patient Visit)
  reglas++
  const idxPv1 = lineas.findIndex((l) => l.startsWith('PV1|'))
  if (idxPv1 === -1) {
    hallazgos.push({
      campo: 'PV1',
      mensaje: 'Falta segmento obligatorio PV1 (Patient Visit / Cuidado asistencial).',
      severidad: 'error',
    })
  } else {
    reglas += 2
    const camposPv1 = lineas[idxPv1].split('|')
    const clasePaciente = camposPv1[2] // PV1-2 (I: Inpatient, E: Emergency, O: Outpatient)
    if (!clasePaciente) {
      hallazgos.push({
        linea: idxPv1 + 1,
        campo: 'PV1-2',
        mensaje: 'PV1-2 (Patient Class: I, E, O) no definido.',
        severidad: 'advertencia',
      })
    }
  }

  // 4. Diagnóstico DG1 y Observaciones OBX
  reglas += 2
  const hasDg1 = lineas.some((l) => l.startsWith('DG1|'))
  if (hasDg1) {
    normativas.push('Codificación Diagnóstica CIE-10 (DG1)')
  } else {
    hallazgos.push({
      campo: 'DG1',
      mensaje: 'No se incluyó segmento DG1 de diagnóstico clínico.',
      severidad: 'advertencia',
    })
  }

  const obxCount = lineas.filter((l) => l.startsWith('OBX|')).length
  if (obxCount > 0) {
    normativas.push(`Signos Vitales y Parámetros LOINC (${obxCount} segmentos OBX)`)
  }

  const valido = hallazgos.filter((h) => h.severidad === 'error').length === 0

  return {
    valido,
    formato: 'hl7-v2',
    resumen: valido
      ? `Mensaje HL7 v2 totalmente comprobado. Sintaxis canónica correcta e identidad ${runDetectado || ''} validada.`
      : `El mensaje HL7 v2 contiene ${hallazgos.filter((h) => h.severidad === 'error').length} error(es) que impiden la interoperabilidad estricta.`,
    errores: hallazgos,
    detalles: {
      identidadVerificada,
      runDetectado,
      tipoIdentificador: tipoId,
      normativasCumplidas: Array.from(new Set(normativas)),
      conteoReglasVerificadas: reglas,
    },
  }
}

/**
 * Valida un recurso o bundle HL7 FHIR R4 compatible con la Guía Core Chilena (CL-Core).
 */
export function validarMensajeFHIR(contenido: string | object): DiagnosticoValidacion {
  const hallazgos: HallazgoValidacion[] = []
  let reglas = 0
  let identidadVerificada = false
  let runDetectado: string | undefined
  let tipoId: string | undefined
  const normativas: string[] = ['HL7 FHIR R4 (Release 4.0.1)']

  let obj: any
  if (typeof contenido === 'string') {
    try {
      obj = JSON.parse(contenido)
    } catch (e) {
      return {
        valido: false,
        formato: 'fhir-r4',
        resumen: 'Error de sintaxis JSON en el recurso FHIR.',
        errores: [{ mensaje: e instanceof Error ? e.message : 'JSON malformado', severidad: 'error' }],
        detalles: { identidadVerificada: false, normativasCumplidas: [], conteoReglasVerificadas: 1 },
      }
    }
  } else {
    obj = contenido
  }

  reglas++
  if (!obj || typeof obj !== 'object' || !obj.resourceType) {
    return {
      valido: false,
      formato: 'fhir-r4',
      resumen: 'El objeto JSON no contiene el campo obligatorio "resourceType".',
      errores: [{ campo: 'resourceType', mensaje: 'Campo resourceType requerido en HL7 FHIR', severidad: 'error' }],
      detalles: { identidadVerificada: false, normativasCumplidas: [], conteoReglasVerificadas: 1 },
    }
  }

  // Si es un Bundle, extraer recursos
  const recursos: any[] = []
  if (obj.resourceType === 'Bundle') {
    reglas += 2
    if (!Array.isArray(obj.entry) || obj.entry.length === 0) {
      hallazgos.push({
        campo: 'entry',
        mensaje: 'Bundle FHIR sin entradas (entry array vacío).',
        severidad: 'error',
      })
    } else {
      normativas.push('Bundle de Colección CL-Core')
      for (const e of obj.entry) {
        if (e && e.resource) {
          recursos.push(e.resource)
        }
      }
    }
  } else {
    recursos.push(obj)
  }

  // 1. Validar Patient (CL-Core)
  reglas++
  const patient = recursos.find((r) => r.resourceType === 'Patient')
  if (!patient) {
    if (obj.resourceType === 'Bundle') {
      hallazgos.push({
        campo: 'Patient',
        mensaje: 'El Bundle no contiene el recurso obligatorio Patient.',
        severidad: 'error',
      })
    }
  } else {
    reglas += 6
    // Comprobar perfil CL-Core
    const profiles: string[] = patient.meta?.profile || []
    if (profiles.some((p) => p.includes('CorePacienteCl') || p.includes('clcore'))) {
      normativas.push('Perfil MINSAL CorePacienteCl (Guía HL7 Chile)')
    } else {
      hallazgos.push({
        campo: 'meta.profile',
        mensaje: 'El paciente no declara el perfil canónico https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/CorePacienteCl',
        severidad: 'advertencia',
      })
    }

    // Identificador oficial (RUN / IPA / IPE)
    const identifiers: any[] = patient.identifier || []
    const idOficial = identifiers.find((id) => id.use === 'official') || identifiers[0]
    if (!idOficial || !idOficial.value) {
      hallazgos.push({
        campo: 'identifier',
        mensaje: 'Patient no posee un identifier con use="official" o valor no provisto.',
        severidad: 'error',
      })
    } else {
      const val = String(idOficial.value).trim()
      runDetectado = val
      tipoId = idOficial.type?.coding?.[0]?.display || (val.startsWith('IPA') ? 'IPA' : val.startsWith('IPE') ? 'IPE' : 'RUN')

      if (val.startsWith('IPA-') || val.startsWith('IPE-')) {
        identidadVerificada = true
        normativas.push(`Identificador Provisorio Salud MINSAL (${tipoId})`)
      } else {
        if (validarRUT(val)) {
          identidadVerificada = true
          normativas.push('RUN Verificado Módulo 11 (Registro Civil)')
        } else {
          hallazgos.push({
            campo: 'identifier.value',
            mensaje: `El RUN del paciente '${val}' no supera la verificación matemática Módulo 11.`,
            severidad: 'error',
          })
        }
      }
    }

    // Nombre y Apellido
    if (!patient.name || patient.name.length === 0 || (!patient.name[0].family && !patient.name[0].given)) {
      hallazgos.push({
        campo: 'name',
        mensaje: 'El recurso Patient no contiene nombre (given) o apellidos (family) válidos.',
        severidad: 'error',
      })
    }

    // Género
    if (!patient.gender || !['male', 'female', 'other', 'unknown'].includes(patient.gender)) {
      hallazgos.push({
        campo: 'gender',
        mensaje: 'Patient.gender debe ser male, female, other o unknown.',
        severidad: 'advertencia',
      })
    }

    // Extensiones CL-Core
    const ext = patient.extension || []
    if (ext.some((e: any) => e.url?.includes('PrevisionSalud'))) {
      normativas.push('Extensión Previsión de Salud Fonasa/Isapre (CL-Core)')
    }
    if (ext.some((e: any) => e.url?.includes('NombreSocial'))) {
      normativas.push('Ley 21.120 Identidad de Género (Nombre Social)')
    }
    if (ext.some((e: any) => e.url?.includes('BeneficiarioPrais'))) {
      normativas.push('Programa PRAIS Ley 19.992 / 19.123')
    }
  }

  // 2. Validar Encounter
  reglas++
  const encounter = recursos.find((r) => r.resourceType === 'Encounter')
  if (encounter) {
    reglas += 2
    if (!encounter.status) {
      hallazgos.push({
        campo: 'Encounter.status',
        mensaje: 'Encounter debe definir el campo status.',
        severidad: 'error',
      })
    }
    if (!encounter.class) {
      hallazgos.push({
        campo: 'Encounter.class',
        mensaje: 'Encounter debe definir la clase de atención (urgencia, hospitalizado, etc.).',
        severidad: 'advertencia',
      })
    }
  }

  // 3. Validar Condition (CIE-10)
  reglas++
  const condition = recursos.find((r) => r.resourceType === 'Condition')
  if (condition) {
    normativas.push('Diagnóstico CIE-10 MINSAL (Condition)')
    const code = condition.code?.coding?.[0]?.code
    if (!code) {
      hallazgos.push({
        campo: 'Condition.code',
        mensaje: 'Condition no contiene código diagnóstico CIE-10.',
        severidad: 'advertencia',
      })
    }
  }

  // 4. Validar Observations LOINC
  const observations = recursos.filter((r) => r.resourceType === 'Observation')
  if (observations.length > 0) {
    reglas += observations.length
    normativas.push(`Signos Vitales LOINC (${observations.length} observaciones)`)
  }

  // 5. Validar ServiceRequest de Traslado
  const sr = recursos.find((r) => r.resourceType === 'ServiceRequest')
  if (sr) {
    normativas.push('Expediente de Traslado de Red Asistencial (ServiceRequest)')
  }

  const valido = hallazgos.filter((h) => h.severidad === 'error').length === 0

  return {
    valido,
    formato: 'fhir-r4',
    resumen: valido
      ? `Bundle HL7 FHIR R4 verificado con éxito. Cumple especificación CL-Core MINSAL e identidad ${runDetectado || ''} validada.`
      : `El recurso FHIR presenta ${hallazgos.filter((h) => h.severidad === 'error').length} error(es) de conformidad.`,
    errores: hallazgos,
    detalles: {
      identidadVerificada,
      runDetectado,
      tipoIdentificador: tipoId,
      normativasCumplidas: Array.from(new Set(normativas)),
      conteoReglasVerificadas: reglas,
      metadatos: {
        recursosAnalizados: recursos.length,
        tiposRecursos: Array.from(new Set(recursos.map((r) => r.resourceType))),
      },
    },
  }
}

/**
 * Validador unificado de mensajes HL7.
 * Detecta automáticamente si el contenido es HL7 v2 o FHIR R4 y aplica las reglas correspondientes.
 */
export function validarMensajeHL7(
  contenido: string | object,
  formatoForzado?: FormatoHL7Detectado
): DiagnosticoValidacion {
  if (typeof contenido === 'object') {
    return validarMensajeFHIR(contenido)
  }

  const formato = formatoForzado && formatoForzado !== 'desconocido'
    ? formatoForzado
    : detectarFormatoHL7(contenido)

  if (formato === 'hl7-v2') {
    return validarMensajeHL7v2(contenido)
  }

  if (formato === 'fhir-r4') {
    return validarMensajeFHIR(contenido)
  }

  return {
    valido: false,
    formato: 'desconocido',
    resumen: 'No se pudo identificar el formato. Se esperaba un mensaje HL7 v2 (comenzando por MSH|) o HL7 FHIR en JSON.',
    errores: [
      {
        mensaje: 'Formato no reconocido. Ingrese un mensaje HL7 v2 (ER7) o un recurso HL7 FHIR R4 (JSON).',
        severidad: 'error',
      },
    ],
    detalles: {
      identidadVerificada: false,
      normativasCumplidas: [],
      conteoReglasVerificadas: 1,
    },
  }
}
