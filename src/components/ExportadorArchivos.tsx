import React, { useState } from 'react'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'
import { generarBundleFHIR } from '@/core/clinical/fhir'
import {
  IconoCopiar,
  IconoDescargar,
  IconoDocumento,
  IconoCodigo,
  IconoCheck,
} from './Iconos'

interface ExportadorArchivosProps {
  casos: CasoClinicoChileno[]
  loteCantidad: number
  onChangeLoteCantidad: (n: number) => void
  onGenerarLote: (n: number) => void
}

function descargarArchivoBlob(contenido: string, nombreArchivo: string, tipoMime: string) {
  const blob = new Blob([contenido], { type: tipoMime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombreArchivo
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function generarCSVDeCasos(casos: CasoClinicoChileno[]): string {
  const encabezados = [
    'ID',
    'RUN',
    'RUNLimpio',
    'TipoIdentificador',
    'NombreCompleto',
    'NombreSocial',
    'Sexo',
    'Edad',
    'Prevision',
    'BeneficiarioPRAIS',
    'Comuna',
    'Telefono',
    'Arquetipo',
    'CIE10',
    'Diagnostico',
    'Triage',
    'NivelCuidado',
    'CUDYR',
    'PresionArterial',
    'PAM',
    'FrecuenciaCardiaca',
    'FrecuenciaRespiratoria',
    'SatO2',
    'Glasgow',
    'DolorEVA',
    'Aislamiento',
    'Sociosanitario',
    'LeyUrgencia',
  ]

  const filas = casos.map((c) => [
    `"${c.id}"`,
    `"${c.run}"`,
    `"${c.runLimpio}"`,
    `"${c.tipoIdentificador}"`,
    `"${c.nombreCompleto}"`,
    `"${c.nombreSocial || ''}"`,
    `"${c.sexo}"`,
    c.edad,
    `"${c.prevision}"`,
    c.esBeneficiarioPrais ? 'SI' : 'NO',
    `"${c.comuna}"`,
    `"${c.telefono}"`,
    `"${c.arquetipoId}"`,
    `"${c.diagnosticoCie10}"`,
    `"${c.diagnosticoGlosa.replace(/"/g, '""')}"`,
    `"${c.triage}"`,
    `"${c.nivelCuidado}"`,
    `"${c.cudyr}"`,
    `"${c.signosVitales?.presionArterialSistolica ?? ''}/${c.signosVitales?.presionArterialDiastolica ?? ''}"`,
    c.signosVitales?.presionArterialMedia ?? '',
    c.signosVitales?.frecuenciaCardiaca ?? '',
    c.signosVitales?.frecuenciaRespiratoria ?? '',
    c.signosVitales?.saturacionOxigeno ?? '',
    c.signosVitales?.escalaGlasgow ?? '',
    c.signosVitales?.escalaDolorEva ?? '',
    `"${c.aislamiento.patogeno || 'No'}"`,
    c.esSociosanitario ? 'SI' : 'NO',
    c.esLeyUrgencia19650 ? 'SI' : 'NO',
  ])

  return [encabezados.join(';'), ...filas.map((f) => f.join(';'))].join('\r\n')
}

export function ExportadorArchivos({
  casos,
  loteCantidad,
  onChangeLoteCantidad,
  onGenerarLote,
}: ExportadorArchivosProps) {
  const [copiado, setCopiado] = useState(false)

  const handleDescargarJSON = () => {
    const jsonStr = JSON.stringify(casos.length === 1 ? casos[0] : casos, null, 2)
    descargarArchivoBlob(jsonStr, `casos_chilegen_${Date.now()}.json`, 'application/json;charset=utf-8')
  }

  const handleDescargarCSV = () => {
    const csvContent = generarCSVDeCasos(casos)
    descargarArchivoBlob(csvContent, `casos_clinicos_chilegen_${Date.now()}.csv`, 'text/csv;charset=utf-8')
  }

  const handleDescargarFHIR = () => {
    const fhirBundles = casos.map((c) => generarBundleFHIR(c))
    const payload = casos.length === 1 ? fhirBundles[0] : {
      resourceType: 'Bundle',
      type: 'batch-response',
      entry: fhirBundles.flatMap((b) => b.entry),
    }
    const fhirStr = JSON.stringify(payload, null, 2)
    descargarArchivoBlob(fhirStr, `casos_fhir_minsal_${Date.now()}.json`, 'application/fhir+json;charset=utf-8')
  }

  const handleCopiarJSON = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(casos.length === 1 ? casos[0] : casos, null, 2))
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch (e) {
      console.warn('Error al copiar al portapapeles:', e)
    }
  }

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 mb-6">
      <h2 className="text-lg font-semibold text-white mb-4 font-sans">
        Herramientas de Exportación y QA
      </h2>

      <div className="space-y-4">
        {/* Generador Masivo Slider */}
        <div>
          <label className="block text-sm text-neutral-400 mb-3 font-sans">
            Generación Masiva por Lote: <span className="text-white font-mono">{loteCantidad} casos</span>
          </label>
          <div className="flex items-center gap-4 mb-4">
            <input
              type="range"
              min="1"
              max="50"
              value={loteCantidad}
              onChange={(e) => onChangeLoteCantidad(Number(e.target.value))}
              className="flex-1 h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-neutral-600"
            />
            <input
              type="number"
              min="1"
              max="50"
              value={loteCantidad}
              onChange={(e) => onChangeLoteCantidad(Number(e.target.value))}
              className="w-20 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-neutral-700"
            />
          </div>
          <button
            type="button"
            onClick={() => onGenerarLote(loteCantidad)}
            className="w-full py-3 px-6 bg-neutral-800 border border-neutral-700 rounded-lg hover:bg-neutral-700 hover:border-neutral-600 transition-all duration-200 flex items-center justify-center gap-2 group font-sans text-white font-medium text-sm mb-4"
          >
            <IconoDescargar className="w-4 h-4 text-white" />
            <span>Sintetizar Nuevo Lote ({loteCantidad} casos)</span>
          </button>
        </div>

        {/* Acciones de Exportación de los casos activos en memoria */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-neutral-800">
          <button
            type="button"
            onClick={handleCopiarJSON}
            className="py-2.5 px-3 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-lg text-xs font-sans font-medium text-neutral-300 hover:text-white transition flex items-center justify-center gap-2"
          >
            {copiado ? (
              <>
                <IconoCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>JSON Copiado</span>
              </>
            ) : (
              <>
                <IconoCopiar className="w-3.5 h-3.5 text-neutral-400" />
                <span>Copiar JSON</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDescargarJSON}
            className="py-2.5 px-3 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-lg text-xs font-sans font-medium text-neutral-300 hover:text-white transition flex items-center justify-center gap-2"
          >
            <IconoDescargar className="w-3.5 h-3.5 text-neutral-400" />
            <span>Descargar JSON ({casos.length})</span>
          </button>

          <button
            type="button"
            onClick={handleDescargarCSV}
            className="py-2.5 px-3 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-lg text-xs font-sans font-medium text-neutral-300 hover:text-white transition flex items-center justify-center gap-2"
          >
            <IconoDocumento className="w-3.5 h-3.5 text-neutral-400" />
            <span>Descargar CSV ({casos.length})</span>
          </button>

          <button
            type="button"
            onClick={handleDescargarFHIR}
            className="py-2.5 px-3 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-lg text-xs font-sans font-medium text-neutral-300 hover:text-white transition flex items-center justify-center gap-2"
          >
            <IconoCodigo className="w-3.5 h-3.5 text-neutral-400" />
            <span>HL7 FHIR R4 ({casos.length})</span>
          </button>
        </div>
      </div>
    </div>
  )
}
