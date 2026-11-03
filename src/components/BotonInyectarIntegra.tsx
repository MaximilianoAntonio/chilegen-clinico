import React, { useState } from 'react'
import type { CasoClinicoChileno } from '@/core/clinical/tipos'
import { IconoFlechaDerecha, IconoCheck } from './Iconos'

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
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-white font-sans">
            Validación en Plataforma Hospitalaria
          </h3>
          <p className="text-xs text-neutral-500 font-sans mt-0.5">
            Inyecta este caso clínico en el backend de GESCA Integra ({targetUrl})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMostrarConfig(!mostrarConfig)}
            className="text-xs text-neutral-400 hover:text-white underline font-sans"
          >
            {mostrarConfig ? 'Ocultar URL' : 'Configurar URL'}
          </button>
          <button
            type="button"
            onClick={handleInyectar}
            disabled={inyectando}
            className="py-2.5 px-4 bg-neutral-800 border border-neutral-700 rounded-lg hover:bg-neutral-700 hover:border-neutral-600 transition-all duration-200 flex items-center justify-center gap-2 font-sans text-sm font-medium text-white disabled:opacity-50"
          >
            {inyectando ? (
              <span>Inyectando paciente...</span>
            ) : (
              <>
                <span>Inyectar a GESCA Integra</span>
                <IconoFlechaDerecha className="w-4 h-4 text-neutral-400" />
              </>
            )}
          </button>
        </div>
      </div>

      {mostrarConfig && (
        <div className="mt-4 pt-4 border-t border-neutral-800 flex items-center gap-3 text-xs font-sans">
          <span className="text-neutral-400">URL Endpoint:</span>
          <input
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-neutral-700"
            placeholder="http://localhost:8080"
          />
        </div>
      )}

      {resultado && (
        <div
          className={`mt-4 p-3 rounded-lg text-xs font-sans flex items-center justify-between border ${
            resultado.ok
              ? 'bg-neutral-950 text-neutral-200 border-neutral-700'
              : 'bg-neutral-950 text-neutral-400 border-neutral-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {resultado.ok && <IconoCheck className="w-4 h-4 text-emerald-400" />}
            <span>{resultado.mensaje}</span>
          </div>
          {resultado.ok && (
            <a
              href="http://localhost:5173"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium underline text-white hover:text-neutral-300 ml-4 font-mono"
            >
              Ver en GESCA Integra
            </a>
          )}
        </div>
      )}
    </div>
  )
}
