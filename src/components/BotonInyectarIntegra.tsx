import React, { useState } from 'react'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'

interface BotonInyectarIntegraProps {
  caso: CasoClinicoChileno
}

export function BotonInyectarIntegra({ caso }: BotonInyectarIntegraProps) {
  const [inyectando, setInyectando] = useState(false)
  const [resultado, setResultado] = useState<{
    ok: boolean
    mensaje: string
  } | null>(null)
  const [targetUrl, setTargetUrl] = useState('http://localhost:8080')
  const [mostrarConfig, setMostrarConfig] = useState(false)

  const handleInyectar = async () => {
    setInyectando(true)
    setResultado(null)
    try {
      const resp = await fetch('/api/inject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caso,
          targetUrl,
        }),
      })

      const data = await resp.json()
      if (resp.ok && data.success) {
        setResultado({
          ok: true,
          mensaje: data.mensaje || `Paciente ${caso.nombreCompleto} inyectado con éxito en GESCA Integra.`,
        })
      } else {
        setResultado({
          ok: false,
          mensaje: data.error || 'Error al comunicar con la plataforma web.',
        })
      }
    } catch (err) {
      setResultado({
        ok: false,
        mensaje: err instanceof Error ? err.message : 'Error desconocido al inyectar.',
      })
    } finally {
      setInyectando(false)
    }
  }

  return (
    <div className="tarjeta-clinica p-4 bg-gradient-to-r from-blue-50/70 to-slate-50 border border-blue-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <span className="w-8 h-8 rounded bg-[#004B87] text-white flex items-center justify-center font-bold text-sm shadow-sm">
            ➔
          </span>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Validación en Plataforma Web
            </h3>
            <p className="text-[11px] text-slate-500">
              Inyecta este caso clínico directamente en el backend de GESCA Integra ({targetUrl})
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setMostrarConfig(!mostrarConfig)}
            className="text-xs text-slate-500 hover:text-slate-800 underline px-2 py-1"
          >
            {mostrarConfig ? 'Ocultar URL' : 'Configurar URL'}
          </button>
          <button
            type="button"
            onClick={handleInyectar}
            disabled={inyectando}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded shadow-sm transition disabled:opacity-50 flex items-center space-x-1.5"
          >
            {inyectando ? (
              <span>Inyectando en Integra...</span>
            ) : (
              <>
                <span>🚀 Inyectar a GESCA Integra</span>
              </>
            )}
          </button>
        </div>
      </div>

      {mostrarConfig && (
        <div className="mt-3 pt-3 border-t border-blue-100 flex items-center space-x-2 text-xs">
          <span className="font-semibold text-slate-700">URL Destino:</span>
          <input
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            className="flex-1 px-2 py-1 border border-slate-300 rounded bg-white text-slate-800 font-mono text-[11px]"
            placeholder="http://localhost:8080"
          />
        </div>
      )}

      {resultado && (
        <div
          className={`mt-3 p-3 rounded text-xs flex items-center justify-between ${
            resultado.ok
              ? 'bg-emerald-100/80 text-emerald-900 border border-emerald-300'
              : 'bg-red-100/80 text-red-900 border border-red-300'
          }`}
        >
          <span>{resultado.mensaje}</span>
          {resultado.ok && (
            <a
              href="http://localhost:5173"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold underline ml-3 text-emerald-800 hover:text-emerald-950"
            >
              Ver en GESCA Integra ➔
            </a>
          )}
        </div>
      )}
    </div>
  )
}

