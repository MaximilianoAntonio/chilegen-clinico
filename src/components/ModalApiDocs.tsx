import React from 'react'
import { IconoX, IconoCodigo, IconoDocumento, IconoCheck } from './Iconos'

interface ModalApiDocsProps {
  abierto: boolean
  onCerrar: () => void
}

export function ModalApiDocs({ abierto, onCerrar }: ModalApiDocsProps) {
  if (!abierto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-neutral-800 border border-neutral-700">
              <IconoCodigo className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white font-sans">
                Documentación Técnica y API
              </h2>
              <p className="text-xs text-neutral-400 font-sans mt-0.5">
                ChileGen Clínico · API REST, HL7 FHIR R4 CL-Core y CLI de Consola
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="p-2 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white transition"
          >
            <IconoX className="w-5 h-5" />
          </button>
        </div>

        {/* 1. API REST */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 font-mono">
            1. Endpoint REST Principal
          </h3>
          <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                GET
              </span>
              <span className="text-white">/api/clinical</span>
            </div>
            <p className="text-neutral-400 font-sans text-xs">
              Genera lotes sintéticos con validación Módulo 11, CUDYR, signos vitales y dossier de red.
            </p>
            <div className="text-neutral-300 space-y-1">
              <div><strong className="text-neutral-400">Parámetros Query:</strong></div>
              <div>• <code className="text-white">qty</code>: Cantidad de casos (1 a 100). Default: 1.</div>
              <div>• <code className="text-white">archetype</code>: ID de arquetipo específico (ej: <code className="text-neutral-200">critico-shock</code>, <code className="text-neutral-200">critico-iam</code>, <code className="text-neutral-200">canonico-hugo-estay</code>).</div>
              <div>• <code className="text-white">format</code>: Formato de entrega (<code className="text-neutral-200">json</code> | <code className="text-neutral-200">csv</code> | <code className="text-neutral-200">fhir</code>). Default: json.</div>
              <div>• <code className="text-white">prevision</code>: Filtro previsional (<code className="text-neutral-200">fonasa</code> | <code className="text-neutral-200">isapre</code> | <code className="text-neutral-200">todas</code>).</div>
            </div>

            <div className="pt-2 border-t border-neutral-800">
              <span className="text-[11px] text-neutral-500 block mb-1">Ejemplo cURL:</span>
              <pre className="p-2.5 rounded bg-neutral-900 text-neutral-300 overflow-x-auto text-[11px]">
curl -s "http://localhost:3001/api/clinical?qty=3&archetype=critico-shock&format=fhir"
              </pre>
            </div>
          </div>
        </div>

        {/* 2. CLI de Consola */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 font-mono">
            2. Herramienta de Línea de Comandos (CLI)
          </h3>
          <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 space-y-3 font-mono text-xs">
            <p className="text-neutral-400 font-sans text-xs">
              Ejecutable directo en terminal para pruebas de estrés, generación por lotes o inyección automática:
            </p>
            <pre className="p-3 rounded bg-neutral-900 text-neutral-200 overflow-x-auto text-[11px] space-y-1">
# Sintetizar 5 casos de trauma en JSON
npx tsx bin/cli.ts --qty 5 --archetype trauma-urgencia --format json

# Exportar lote masivo de 50 casos en CSV
npx tsx bin/cli.ts --qty 50 --format csv --out ./pacientes_red.csv

# Generar un caso crítico e inyectarlo en GESCA Integra
npx tsx bin/cli.ts --archetype critico-shock --inject http://localhost:8080
            </pre>
          </div>
        </div>

        {/* 3. Estándar HL7 FHIR R4 CL-Core */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 font-mono">
            3. Interoperabilidad HL7 FHIR R4
          </h3>
          <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-sans text-neutral-300 space-y-2">
            <p>
              El motor exporta Bundles conformes con la <strong>Guía de Implementación Core Chilena (CL-Core MINSAL)</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-neutral-400 font-mono text-[11px]">
              <li><strong className="text-white">Patient (CL-Core)</strong>: Identificador RUN / IPA oficial, SegundoApellido, telecom, dirección y PrevisionSalud.</li>
              <li><strong className="text-white">Encounter (CL-Core)</strong>: Encuentro de urgencia/hospitalización con prioridad Manchester C1-C5.</li>
              <li><strong className="text-white">Condition</strong>: Diagnóstico con codificación ICD-10 (CIE-10 MINSAL).</li>
              <li><strong className="text-white">Observation (LOINC)</strong>: Signos vitales cuantitativos (PA 85354-9, FC 8867-4, FR 9279-1, SpO2 2708-6, Temp 8310-5, Glasgow 9269-2) y Categorización CUDYR.</li>
              <li><strong className="text-white">ServiceRequest</strong>: Solicitud de traslado de red asistencial interhospitalaria con motivos y bitácora clínica.</li>
            </ul>
          </div>
        </div>

        {/* Pie */}
        <div className="pt-4 border-t border-neutral-800 flex justify-end">
          <button
            type="button"
            onClick={onCerrar}
            className="px-5 py-2 rounded-lg bg-neutral-800 text-white font-medium text-xs hover:bg-neutral-700 transition"
          >
            Cerrar Documentación
          </button>
        </div>
      </div>
    </div>
  )
}

