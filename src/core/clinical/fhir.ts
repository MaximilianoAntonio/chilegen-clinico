import type { CasoClinicoChileno } from './tipos'

/**
 * Genera un recurso HL7 FHIR R4 compatible con la Guía de Implementación Core Chilena (CL-Core MINSAL).
 * Incluye recursos Patient, Encounter, Condition, Observations LOINC (signos vitales y CUDYR)
 * y ServiceRequest para solicitudes de derivación / traslado de red asistencial.
 */
export function generarBundleFHIR(caso: CasoClinicoChileno) {
  const patientId = `pat-${caso.id}`
  const encounterId = `enc-${caso.id}`
  const conditionId = `cond-${caso.id}`

  // Extensiones de paciente CL-Core
  const patientExtensions: Array<{ url: string; valueString?: string; valueBoolean?: boolean }> = [
    {
      url: 'https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/PrevisionSalud',
      valueString: caso.prevision,
    },
  ]

  if (caso.nombreSocial) {
    patientExtensions.push({
      url: 'https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/NombreSocial',
      valueString: caso.nombreSocial,
    })
  }

  if (caso.esBeneficiarioPrais) {
    patientExtensions.push({
      url: 'https://minsal.cl/fhir/StructureDefinition/BeneficiarioPrais',
      valueBoolean: true,
    })
  }

  // Identificador de paciente: RUN oficial o Identificador Provisorio IPA/IPE
  const tipoCodigo = caso.tipoIdentificador === 'IPA' ? '02' : caso.tipoIdentificador === 'IPE' ? '03' : '01'
  const tipoDisplay = caso.tipoIdentificador === 'IPA' ? 'IPA' : caso.tipoIdentificador === 'IPE' ? 'IPE' : 'RUN'

  const entries: any[] = [
    // 1. Recurso Patient (CL-Core)
    {
      fullUrl: `urn:uuid:${patientId}`,
      resource: {
        resourceType: 'Patient',
        id: patientId,
        meta: {
          profile: ['https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/CorePacienteCl'],
        },
        identifier: [
          {
            use: 'official',
            type: {
              coding: [
                {
                  system: 'https://hl7chile.cl/fhir/ig/clcore/CodeSystem/CSTipoIdentificador',
                  code: tipoCodigo,
                  display: tipoDisplay,
                },
              ],
            },
            system: 'http://regcivil.cl/run',
            value: caso.run,
          },
        ],
        active: true,
        name: [
          {
            use: 'official',
            family: `${caso.apellidoPaterno} ${caso.apellidoMaterno}`,
            given: [caso.primerNombre],
            _family: {
              extension: [
                {
                  url: 'https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/SegundoApellido',
                  valueString: caso.apellidoMaterno,
                },
              ],
            },
          },
        ],
        telecom: [
          {
            system: 'phone',
            value: caso.telefono,
            use: 'mobile',
          },
        ],
        gender: caso.sexo === 'M' ? 'male' : 'female',
        birthDate: caso.fechaNacimiento,
        address: [
          {
            use: 'home',
            line: [caso.direccion],
            city: caso.comuna,
            state: caso.region,
            country: 'Chile',
          },
        ],
        extension: patientExtensions,
      },
    },

    // 2. Recurso Encounter (Atención de Urgencia / Hospitalización)
    {
      fullUrl: `urn:uuid:${encounterId}`,
      resource: {
        resourceType: 'Encounter',
        id: encounterId,
        meta: {
          profile: ['https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/EncounterClCore'],
        },
        status: 'in-progress',
        class: {
          system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
          code: caso.canal === 'urgencia' ? 'EMER' : 'IMP',
          display: caso.canal === 'urgencia' ? 'emergency' : 'inpatient encounter',
        },
        priority: {
          coding: [
            {
              system: 'https://minsal.cl/fhir/CodeSystem/TriageManchester',
              code: caso.triage,
              display: `Prioridad ${caso.triage} (${caso.triageEsi})`,
            },
          ],
        },
        subject: {
          reference: `urn:uuid:${patientId}`,
          display: caso.nombreCompleto,
        },
      },
    },

    // 3. Recurso Condition (Diagnóstico CIE-10 MINSAL)
    {
      fullUrl: `urn:uuid:${conditionId}`,
      resource: {
        resourceType: 'Condition',
        id: conditionId,
        clinicalStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
              code: 'active',
            },
          ],
        },
        verificationStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/condition-ver-status',
              code: 'confirmed',
            },
          ],
        },
        code: {
          coding: [
            {
              system: 'http://hl7.org/fhir/sid/icd-10',
              code: caso.diagnosticoCie10,
              display: caso.diagnosticoGlosa,
            },
          ],
          text: caso.diagnosticoGlosa,
        },
        subject: {
          reference: `urn:uuid:${patientId}`,
        },
      },
    },
  ]

  // 4. Observations LOINC de Signos Vitales (si existen en el caso)
  if (caso.signosVitales) {
    const sv = caso.signosVitales
    const fechaObs = caso.generadoEn

    // Panel de Presión Arterial (LOINC 85354-9)
    entries.push({
      fullUrl: `urn:uuid:obs-pa-${caso.id}`,
      resource: {
        resourceType: 'Observation',
        id: `obs-pa-${caso.id}`,
        status: 'final',
        category: [
          {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/observation-category',
                code: 'vital-signs',
                display: 'Vital Signs',
              },
            ],
          },
        ],
        code: {
          coding: [{ system: 'http://loinc.org', code: '85354-9', display: 'Blood pressure panel with all children optional' }],
          text: 'Presión Arterial',
        },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: fechaObs,
        component: [
          {
            code: { coding: [{ system: 'http://loinc.org', code: '8480-6', display: 'Systolic blood pressure' }] },
            valueQuantity: { value: sv.presionArterialSistolica, unit: 'mmHg', system: 'http://unitsofmeasure.org', code: 'mm[Hg]' },
          },
          {
            code: { coding: [{ system: 'http://loinc.org', code: '8462-4', display: 'Diastolic blood pressure' }] },
            valueQuantity: { value: sv.presionArterialDiastolica, unit: 'mmHg', system: 'http://unitsofmeasure.org', code: 'mm[Hg]' },
          },
          {
            code: { coding: [{ system: 'http://loinc.org', code: '8478-0', display: 'Mean blood pressure' }] },
            valueQuantity: { value: sv.presionArterialMedia, unit: 'mmHg', system: 'http://unitsofmeasure.org', code: 'mm[Hg]' },
          },
        ],
      },
    })

    // Frecuencia Cardíaca (LOINC 8867-4)
    entries.push({
      fullUrl: `urn:uuid:obs-fc-${caso.id}`,
      resource: {
        resourceType: 'Observation',
        id: `obs-fc-${caso.id}`,
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs', display: 'Vital Signs' }] }],
        code: { coding: [{ system: 'http://loinc.org', code: '8867-4', display: 'Heart rate' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: fechaObs,
        valueQuantity: { value: sv.frecuenciaCardiaca, unit: 'beats/min', system: 'http://unitsofmeasure.org', code: '/min' },
      },
    })

    // Frecuencia Respiratoria (LOINC 9279-1)
    entries.push({
      fullUrl: `urn:uuid:obs-fr-${caso.id}`,
      resource: {
        resourceType: 'Observation',
        id: `obs-fr-${caso.id}`,
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs', display: 'Vital Signs' }] }],
        code: { coding: [{ system: 'http://loinc.org', code: '9279-1', display: 'Respiratory rate' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: fechaObs,
        valueQuantity: { value: sv.frecuenciaRespiratoria, unit: 'breaths/min', system: 'http://unitsofmeasure.org', code: '/min' },
      },
    })

    // Saturación de Oxígeno (LOINC 2708-6)
    entries.push({
      fullUrl: `urn:uuid:obs-spo2-${caso.id}`,
      resource: {
        resourceType: 'Observation',
        id: `obs-spo2-${caso.id}`,
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs', display: 'Vital Signs' }] }],
        code: { coding: [{ system: 'http://loinc.org', code: '2708-6', display: 'Oxygen saturation in Arterial blood' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: fechaObs,
        valueQuantity: { value: sv.saturacionOxigeno, unit: '%', system: 'http://unitsofmeasure.org', code: '%' },
      },
    })

    // Temperatura Corporal (LOINC 8310-5)
    entries.push({
      fullUrl: `urn:uuid:obs-temp-${caso.id}`,
      resource: {
        resourceType: 'Observation',
        id: `obs-temp-${caso.id}`,
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs', display: 'Vital Signs' }] }],
        code: { coding: [{ system: 'http://loinc.org', code: '8310-5', display: 'Body temperature' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: fechaObs,
        valueQuantity: { value: sv.temperaturaAxilar, unit: 'Cel', system: 'http://unitsofmeasure.org', code: 'Cel' },
      },
    })

    // Escala de Coma de Glasgow (LOINC 9269-2)
    entries.push({
      fullUrl: `urn:uuid:obs-gcs-${caso.id}`,
      resource: {
        resourceType: 'Observation',
        id: `obs-gcs-${caso.id}`,
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'survey', display: 'Survey' }] }],
        code: { coding: [{ system: 'http://loinc.org', code: '9269-2', display: 'Glasgow coma score total' }] },
        subject: { reference: `urn:uuid:${patientId}` },
        effectiveDateTime: fechaObs,
        valueInteger: sv.escalaGlasgow,
      },
    })
  }

  // 5. Observation CUDYR MINSAL
  entries.push({
    fullUrl: `urn:uuid:obs-cudyr-${caso.id}`,
    resource: {
      resourceType: 'Observation',
      id: `obs-cudyr-${caso.id}`,
      status: 'final',
      category: [{ coding: [{ system: 'https://minsal.cl/fhir/CodeSystem/CategoriaEvaluacion', code: 'enfermeria-cudyr', display: 'CUDYR Enfermería' }] }],
      code: {
        coding: [{ system: 'https://minsal.cl/fhir/CodeSystem/CUDYR', code: caso.cudyr, display: `Categoría CUDYR ${caso.cudyr}` }],
        text: `Categorización CUDYR ${caso.cudyr}`,
      },
      subject: { reference: `urn:uuid:${patientId}` },
      effectiveDateTime: caso.generadoEn,
      component: [
        {
          code: { text: 'Puntaje de Dependencia' },
          valueInteger: caso.puntajeDependencia,
        },
        {
          code: { text: 'Puntaje de Riesgo' },
          valueInteger: caso.puntajeRiesgo,
        },
      ],
    },
  })

  // 6. Recurso ServiceRequest (Solicitud de Traslado de Red Mi SSVQ / GESCAS) si aplica
  if (caso.trasladoRed) {
    const red = caso.trasladoRed
    entries.push({
      fullUrl: `urn:uuid:sr-${caso.id}`,
      resource: {
        resourceType: 'ServiceRequest',
        id: `sr-${caso.id}`,
        meta: {
          profile: ['https://minsal.cl/fhir/StructureDefinition/ServiceRequestTrasladoCl'],
        },
        identifier: [
          {
            system: 'https://ssvq.cl/gescas/solicitudes',
            value: red.numeroSolicitud,
          },
        ],
        status: red.estado === 'aceptada' ? 'completed' : red.estado === 'rechazada' ? 'revoked' : 'active',
        intent: 'order',
        priority: caso.triage === 'C1' ? 'stat' : caso.triage === 'C2' ? 'urgent' : 'routine',
        code: {
          coding: [
            {
              system: 'https://minsal.cl/fhir/CodeSystem/TipoTrasladoRed',
              code: 'traslado-secundario',
              display: 'Traslado Interhospitalario de Red',
            },
          ],
          text: `Traslado a ${red.servicioDestino}`,
        },
        subject: {
          reference: `urn:uuid:${patientId}`,
          display: caso.nombreCompleto,
        },
        requester: {
          display: `${red.establecimientoOrigen} - ${red.servicioOrigen} (${red.ingresadaPor})`,
        },
        performer: [
          {
            display: `${red.establecimientoDestino} - ${red.servicioDestino}`,
          },
        ],
        reasonCode: red.motivos.map((m) => ({
          text: m,
        })),
        note: [
          {
            text: red.descripcionClinica,
          },
        ],
        authoredOn: red.ingresadaEn,
      },
    })
  }

  return {
    resourceType: 'Bundle',
    id: `bundle-${caso.id}`,
    type: 'collection',
    timestamp: caso.generadoEn,
    meta: {
      profile: ['https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/BundleClCore'],
    },
    entry: entries,
  }
}
