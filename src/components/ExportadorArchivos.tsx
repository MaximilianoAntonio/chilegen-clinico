import React, { useState } from 'react'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'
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

export function ExportadorArchivos({
  casos,
  loteCantidad,
  onChangeLoteCantidad,
  onGenerarLote,
}: ExportadorArchivosProps) {
  const [copiado, setCopiado] = useState(false)

  const handleDescargarJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(casos, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute('href', dataStr)
    downloadAnchor.setAttribute('download', `casos_chilegen_${Date.now()}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  const handleDescargarCSV = () => {
    window.open(`/api/clinical?qty=${casos.length}&format=csv`, '_blank')
  }

  const handleDescargarFHIR = () => {
    window.open(`/api/clinical?qty=${casos.length}&format=fhir`, '_blank')
  }

  const handleCopiarJSON = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(casos, null, 2))
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch (e) {
      console.warn('Error al copiar al portapapeles:', e)
    }
  }

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 mb-6">
      <h2 className="text-lg font-semibold text-white mb-4 font-sans">
        Herramientas para Desarrolladores y QA
      </h2>

      <div className="space-y-4">
        {/* Generador Masivo Slider exacto a ChileGen */}
        <div>
          <label className="block text-sm text-neutral-400 mb-3 font-sans">
            Generación Masiva: <span className="text-white font-mono">{loteCantidad} casos</span>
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
            <span>Sintetizar Lote ({loteCantidad} casos)</span>
          </button>
        </div>

        {/* Acciones de Exportación */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-neutral-800">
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
            onClick={handleDescargarCSV}
            className="py-2.5 px-3 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-lg text-xs font-sans font-medium text-neutral-300 hover:text-white transition flex items-center justify-center gap-2"
          >
            <IconoDocumento className="w-3.5 h-3.5 text-neutral-400" />
            <span>Descargar CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDescargarFHIR}
            className="py-2.5 px-3 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-lg text-xs font-sans font-medium text-neutral-300 hover:text-white transition flex items-center justify-center gap-2"
          >
            <IconoCodigo className="w-3.5 h-3.5 text-neutral-400" />
            <span>HL7 FHIR R4 Bundle</span>
          </button>
        </div>
      </div>
    </div>
  )
}
