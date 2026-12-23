import React from 'react'
import { IconoX, IconoCodigo, IconoDocumento, IconoCheck, IconoEscudoAlerta } from './Iconos'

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
                Documentación Técnica & Especificación HL7
              </h2>
              <p className="text-xs text-neutral-400 font-sans mt-0.5">
                ChileGen Clínico · Validador de Conformidad, API REST, FHIR R4 CL-Core y HL7 v2.x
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

        {/* 1. Endpoint de Validación HL7 */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 font-mono flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            1. Endpoint de Validación de Mensajes HL7
          </h3>
          <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800 font-bold">
                POST
              </span>
              <span className="text-white">/api/validate</span>
            </div>
            <p className="text-neutral-400 font-sans text-xs">
              Valida mensajes en tiempo real. Aplica reglas sintácticas, algoritmo Módulo 11 oficial para RUN chilenos, campos obligatorios y extensiones MINSAL.
            </p>

            <div className="pt-2 border-t border-neutral-800">
              <span className="text-[11px] text-neutral-500 block mb-1">Cuerpo de la solicitud (JSON):</span>
              <pre className="p-2.5 rounded bg-neutral-900 text-neutral-300 overflow-x-auto text-[11px]">
{`{
  "mensaje": "MSH|^~\\\\&|... o { resourceType: 'Bundle', ... }",
  "formato": "hl7-v2"
}`}
              </pre>
            </div>

            <div className="pt-2 border-t border-neutral-800">
              <span className="text-[11px] text-neutral-500 block mb-1">Ejemplo cURL:</span>
              <pre className="p-2.5 rounded bg-neutral-900 text-neutral-300 overflow-x-auto text-[11px]">
{`curl -X POST http://localhost:3001/api/validate \\
  -H "Content-Type: application/json" \\
  -d '{"mensaje":"MSH|^~\\\\&|CHILEGEN|...\\\\r\\\\nPID|1||14285714-3^^^MINSAL^RUT|..."}'`}
              </pre>
            </div>
          </div>
        </div>

        {/* 2. Endpoint Generador REST */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 font-mono">
            2. Generación Sintética de Casos
          </h3>
          <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                GET
              </span>
              <span className="text-white">/api/clinical</span>
            </div>
            <p className="text-neutral-400 font-sans text-xs">
              Sintetiza casos con perfiles asistenciales chilenos (CUDYR, LOINC, CIE-10, Módulo 11).
            </p>
            <div className="text-neutral-300 space-y-1">
              <div>• <code className="text-white">format</code>: <code className="text-neutral-200">json</code> | <code className="text-neutral-200">csv</code> | <code className="text-neutral-200">fhir</code> | <code className="text-neutral-200">hl7v2</code></div>
              <div>• <code className="text-white">archetype</code>: <code className="text-neutral-200">critico-shock</code>, <code className="text-neutral-200">critico-iam</code>, <code className="text-neutral-200">pediatrico-respiratorio</code>, etc.</div>
            </div>

            <pre className="p-2.5 rounded bg-neutral-900 text-neutral-300 overflow-x-auto text-[11px]">
# Obtener 1 caso pediátrico en HL7 v2
curl -s "http://localhost:3001/api/clinical?archetype=pediatrico-respiratorio&format=hl7v2"
            </pre>
          </div>
        </div>

        {/* 3. Estándares HL7 Soportados */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 font-mono">
            3. Estándares de Interoperabilidad Implementados
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 space-y-2">
              <div className="font-semibold text-white flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-neutral-800 text-[10px] font-mono">FHIR R4</span>
                Guía Core Chilena (CL-Core)
              </div>
              <ul className="text-neutral-400 text-[11px] space-y-1 list-disc pl-4 font-sans">
                <li><strong>Patient (CorePacienteCl)</strong>: RUN/IPA/IPE, Previsión, Segundo Apellido, Nombre Social Ley 21.120.</li>
                <li><strong>Encounter</strong>: Triage Manchester C1-C5 / ESI.</li>
                <li><strong>Observation</strong>: Paneles LOINC (PA, FC, FR, SpO2, Temp, GCS) y escala CUDYR.</li>
                <li><strong>Condition</strong>: Diagnóstico con catálogo oficial CIE-10.</li>
                <li><strong>ServiceRequest</strong>: Solicitud de traslado de red.</li>
              </ul>
            </div>

            <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 space-y-2">
              <div className="font-semibold text-white flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-neutral-800 text-[10px] font-mono">HL7 v2.5.1</span>
                Mensajería ADT Hospitalaria
              </div>
              <ul className="text-neutral-400 text-[11px] space-y-1 list-disc pl-4 font-sans">
                <li><strong>MSH / EVN</strong>: Mensajes canónicos ADT^A01 (ingreso) y ADT^A08 (actualización).</li>
                <li><strong>PID</strong>: PID-3 con RUN y validación Módulo 11; PID-5 y PID-11 estructurados.</li>
                <li><strong>PV1</strong>: Nivel de cuidado, médico tratante y servicio asistencial.</li>
                <li><strong>DG1</strong>: Diagnóstico CIE-10 de admisión.</li>
                <li><strong>OBX</strong>: Observaciones cuantitativas LOINC y puntaje CUDYR.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 4. Línea de Comandos CLI */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 font-mono">
            4. Ejecución en Consola (CLI)
          </h3>
          <div className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 font-mono text-xs">
            <pre className="text-neutral-200 overflow-x-auto text-[11px] space-y-1">
# Sintetizar caso en HL7 FHIR
npx tsx bin/cli.ts -a critico-shock -f fhir

# Inyectar directamente a GESCA Integra (:8080)
npx tsx bin/cli.ts -a critico-iam --inject http://localhost:8080
            </pre>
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
