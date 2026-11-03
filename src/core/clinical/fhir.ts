import type { CasoClinicoChileno } from './tipos'

/**
 * Genera un recurso HL7 FHIR R4 compatible con la Guía de Implementación Core Chilena (CL-Core MINSAL).
 */
export function generarBundleFHIR(caso: CasoClinicoChileno) {
  const patientId = `pat-${caso.id}`
  const encounterId = `enc-${caso.id}`
  const conditionId = `cond-${caso.id}`

  return {
    resourceType: 'Bundle',
    id: `bundle-${caso.id}`,
    type: 'collection',
    timestamp: caso.generadoEn,
    meta: {
      profile: ['https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/BundleClCore'],
    },
    entry: [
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
                    code: '01',
                    display: 'RUN',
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
          extension: [
            {
              url: 'https://hl7chile.cl/fhir/ig/clcore/StructureDefinition/PrevisionSalud',
              valueString: caso.prevision,
            },
          ],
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
    ],
  }
}

