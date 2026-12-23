import React, { useState, useEffect, useMemo } from 'react'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'
import { generarBundleFHIR } from '@/core/clinical/fhir'
import { generarMensajeHL7v2 } from '@/core/clinical/hl7v2'
import {
  validarMensajeHL7,
  type DiagnosticoValidacion,
} from '@/core/clinical/validador'
import {
  IconoCheck,
  IconoEscudoAlerta,
  IconoCopiar,
  IconoCodigo,
} from './Iconos'

interface ValidadorHl7VisualProps {
  casoActivo?: CasoClinicoChileno
}

export function ValidadorHl7Visual({ casoActivo }: ValidadorHl7VisualProps) {
  const [formatoModo, setFormatoModo] = useState<'fhir-r4' | 'hl7-v2'>('fhir-r4')
  const [contenidoMensaje, setContenidoMensaje] = useState<string>('')
  const [copiado, setCopiado] = useState(false)

  // Cargar caso inicial o cuando cambia el caso
  useEffect(() => {
    if (casoActivo && !contenidoMensaje) {
      cargarCasoActual()
    }
  }, [casoActivo])

  // Ejecución reactiva de la validación HL7
  const diagnostico: DiagnosticoValidacion = useMemo(() => {
    if (!contenidoMensaje.trim()) {
      return {
        valido: false,
        formato: formatoModo,
        resumen: 'Editor vacío. Pegue un mensaje HL7 o cargue un caso para iniciar la validación.',
        errores: [],
        detalles: {
          identidadVerificada: false,
          normativasCumplidas: [],
          conteoReglasVerificadas: 0,
        },
      }
    }
    return validarMensajeHL7(contenidoMensaje, formatoModo)
  }, [contenidoMensaje, formatoModo])

  const cargarCasoActual = (modo = formatoModo) => {
    if (!casoActivo) return
    if (modo === 'fhir-r4') {
      const bundle = generarBundleFHIR(casoActivo)
      setContenidoMensaje(JSON.stringify(bundle, null, 2))
    } else {
      const v2 = generarMensajeHL7v2(casoActivo, 'A01')
      setContenidoMensaje(v2)
    }
    setFormatoModo(modo)
  }

  const cargarEjemploConError = () => {
    if (formatoModo === 'fhir-r4') {
      if (!casoActivo) return
      const bundle = generarBundleFHIR(casoActivo)
      const copia = JSON.parse(JSON.stringify(bundle))
      const pat = copia.entry.find((e: any) => e.resource?.resourceType === 'Patient')
      if (pat) {
        // RUN con DV adulterado para disparar alerta Módulo 11
        pat.resource.identifier[0].value = '19.999.999-9'
      }
      setContenidoMensaje(JSON.stringify(copia, null, 2))
    } else {
      // HL7 v2 con RUN adulterado y falta de PV1
      const mensaje = [
        'MSH|^~\\&|CHILEGEN_CLINICO|SSVQ|INTEGRA_HPMM|HOSPITAL_MARGA_MARGA|20261104120000||ADT^A01^ADT_A01|MSG-TEST99|P|2.5.1|||AL|NE||ASCII|es-CL',
        'EVN|A01|20261104120000|||OPERADOR_CHILEGEN',
        'PID|1||19999999-9^^^MINSAL^RUT||GONZALEZ^JUAN||19850101|M|||AV PRINCIPAL 123^^QUILPUE^VALPARAISO^^CHL||+56911223344|||||||FONASA D',
        'DG1|1|ICD10|I21.0^INFARTO AGUDO DE MIOCARDIO^MINSAL_CIE10||20261104120000|A',
      ].join('\r\n')
      setContenidoMensaje(mensaje)
    }
  }

  const handleCopiar = () => {
    navigator.clipboard.writeText(contenidoMensaje)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const lineasCount = contenidoMensaje.split('\n').length
  const caracteresCount = contenidoMensaje.length
  const erroresCriticos = diagnostico.errores.filter((e) => e.severidad === 'error')
  const advertencias = diagnostico.errores.filter((e) => e.severidad === 'advertencia')

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 mb-4">
      {/* Cabecera del Validador */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-white font-sans">
              Herramienta de Validación HL7
            </h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
              Dual FHIR R4 / HL7 v2
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Comprobación matemática Módulo 11 (RUN), perfiles MINSAL CL-Core y sintaxis de mensajería hospitalaria.
          </p>
        </div>

        {/* Selector de Estándar HL7 */}
        <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded-lg border border-neutral-800">
          <button
            type="button"
            onClick={() => cargarCasoActual('fhir-r4')}
            className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all ${formatoModo === 'fhir-r4'
                ? 'bg-neutral-800 text-white font-bold border border-neutral-700 shadow-sm'
                : 'text-neutral-400 hover:text-white'
              }`}
          >
            HL7 FHIR R4 (CL-Core)
          </button>
          <button
            type="button"
            onClick={() => cargarCasoActual('hl7-v2')}
            className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all ${formatoModo === 'hl7-v2'
                ? 'bg-neutral-800 text-white font-bold border border-neutral-700 shadow-sm'
                : 'text-neutral-400 hover:text-white'
              }`}
          >
            HL7 v2.5.1 (ADT)
          </button>
        </div>
      </div>

      {/* Barra de Acciones del Editor */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
        <div className="flex items-center gap-2">
          {casoActivo && (
            <button
              type="button"
              onClick={() => cargarCasoActual()}
              className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded transition-colors flex items-center gap-1.5"
            >
              <IconoCodigo className="w-3.5 h-3.5" />
              Cargar Caso Actual ({casoActivo.primerNombre})
            </button>
          )}
          <button
            type="button"
            onClick={cargarEjemploConError}
            className="px-2.5 py-1 bg-neutral-950 hover:bg-neutral-800 text-amber-400 border border-neutral-800 hover:border-amber-900/60 rounded transition-colors"
          >
            Cargar Caso con Error (Test)
          </button>
          <button
            type="button"
            onClick={() => setContenidoMensaje('')}
            className="px-2.5 py-1 bg-neutral-950 hover:bg-neutral-800 text-neutral-400 border border-neutral-800 rounded transition-colors"
          >
            Limpiar
          </button>
        </div>

        <div className="flex items-center gap-3 text-neutral-500 font-mono text-[11px]">
          <span>{lineasCount} líneas</span>
          <span>·</span>
          <span>{caracteresCount} caracteres</span>
          <button
            type="button"
            onClick={handleCopiar}
            disabled={!contenidoMensaje}
            className="hover:text-neutral-300 transition-colors flex items-center gap-1"
          >
            {copiado ? <IconoCheck className="w-3.5 h-3.5 text-emerald-400" /> : <IconoCopiar className="w-3.5 h-3.5" />}
            {copiado ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      {/* Editor Monoespaciado */}
      <div className="mb-4 relative">
        <textarea
          value={contenidoMensaje}
          onChange={(e) => setContenidoMensaje(e.target.value)}
          placeholder={
            formatoModo === 'fhir-r4'
              ? '{\n  "resourceType": "Bundle",\n  "type": "collection",\n  ...\n}'
              : 'MSH|^~\\&|CHILEGEN_CLINICO|SSVQ|INTEGRA_HPMM|HOSPITAL_MARGA_MARGA|...\nPID|1||14285714-3^^^MINSAL^RUT|...\nPV1|1|I|URGENCIA|...'
          }
          rows={10}
          spellCheck={false}
          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-xs font-mono text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600 transition-all resize-y"
        />
      </div>

      {/* Panel de Diagnóstico de Conformidad */}
      {contenidoMensaje.trim() && (
        <div className="border border-neutral-800 rounded-lg bg-neutral-950/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider font-mono">
                Dictamen:
              </span>
              {diagnostico.valido ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-800">
                  <IconoCheck className="w-3.5 h-3.5 text-emerald-400" />
                  100% Conforme HL7
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1 rounded bg-red-950/90 text-red-300 border border-red-800">
                  <IconoEscudoAlerta className="w-3.5 h-3.5 text-red-400" />
                  No Conforme ({erroresCriticos.length} error{erroresCriticos.length > 1 ? 'es' : ''})
                </span>
              )}

              {advertencias.length > 0 && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-900/60">
                  {advertencias.length} advertencia{advertencias.length > 1 ? 's' : ''}
                </span>
              )}
            </div>

            {/* Métricas breves */}
            <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-400">
              <span className="bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
                Reglas: {diagnostico.detalles.conteoReglasVerificadas}
              </span>
              <span className={`px-2 py-0.5 rounded border ${diagnostico.detalles.identidadVerificada
                  ? 'bg-emerald-950/50 text-emerald-400 border-emerald-900/60'
                  : 'bg-red-950/50 text-red-400 border-red-900/60'
                }`}>
                {diagnostico.detalles.identidadVerificada ? 'RUN Válido (Módulo 11)' : 'RUN No Verificado'}
              </span>
            </div>
          </div>

          <p className="text-xs text-neutral-300 mb-3">{diagnostico.resumen}</p>

          {/* Tags de Normativas Validadas */}
          {diagnostico.detalles.normativasCumplidas.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              <span className="text-[10px] uppercase font-mono text-neutral-500 mr-1">Normativas:</span>
              {diagnostico.detalles.normativasCumplidas.map((norma) => (
                <span
                  key={norma}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 text-neutral-300 border border-neutral-800"
                >
                  ✓ {norma}
                </span>
              ))}
            </div>
          )}

          {/* Lista de Hallazgos detallados */}
          {diagnostico.errores.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-neutral-800 text-xs font-mono">
              {diagnostico.errores.map((err, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded flex items-start gap-2 ${err.severidad === 'error'
                      ? 'bg-red-950/30 text-red-300 border border-red-950'
                      : 'bg-amber-950/30 text-amber-300 border border-amber-950'
                    }`}
                >
                  <span className="uppercase text-[10px] font-bold px-1 rounded bg-black/40">
                    {err.severidad}
                  </span>
                  {err.campo && <span className="text-neutral-400 font-semibold">{err.campo}:</span>}
                  {err.linea && <span className="text-neutral-500">L{err.linea}:</span>}
                  <span className="flex-1">{err.mensaje}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
