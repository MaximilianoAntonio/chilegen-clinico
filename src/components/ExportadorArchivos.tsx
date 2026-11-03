import React, { useState } from 'react'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'

interface ExportadorArchivosProps {
  casos: CasoClinicoChileno[]
}

export function ExportadorArchivos({ casos }: ExportadorArchivosProps) {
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
    <div className="flex items-center space-x-2 text-xs">
      <button
        type="button"
        onClick={handleCopiarJSON}
        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded shadow-sm transition flex items-center space-x-1"
      >
        <span>{copiado ? '✓ Copiado' : '📋 Copiar JSON'}</span>
      </button>

      <button
        type="button"
        onClick={handleDescargarJSON}
        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded shadow-sm transition flex items-center space-x-1"
      >
        <span>📥 Descargar JSON</span>
      </button>

      <button
        type="button"
        onClick={handleDescargarCSV}
        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded shadow-sm transition flex items-center space-x-1"
      >
        <span>📊 Exportar CSV</span>
      </button>

      <button
        type="button"
        onClick={handleDescargarFHIR}
        className="px-3 py-1.5 bg-blue-50 border border-blue-300 hover:bg-blue-100 text-[#004B87] font-semibold rounded shadow-sm transition flex items-center space-x-1"
      >
        <span>🔥 HL7 FHIR (CL-Core)</span>
      </button>
    </div>
  )
}

