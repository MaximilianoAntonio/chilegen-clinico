'use client'

import React, { useState, useEffect } from 'react'
import { HeaderInstitucional } from '@/components/HeaderInstitucional'
import { FormularioParametros } from '@/components/FormularioParametros'
import { VisorCasoClinico } from '@/components/VisorCasoClinico'
import { BotonInyectarIntegra } from '@/components/BotonInyectarIntegra'
import { ExportadorArchivos } from '@/components/ExportadorArchivos'
import { generarCasoClinico, generarLoteCasosClinicos } from '@/core/clinical/generador'
import type { CasoClinicoChileno, ParametrosGeneracion } from '@/core/clinical/tipos'

export default function HomePage() {
  const [parametros, setParametros] = useState<ParametrosGeneracion>({
    arquetipoId: 'geriatrico-sociosanitario', // Iniciar con el caso canónico Hugo Estay #15721
    prevision: 'todas',
  })

  const [casos, setCasos] = useState<CasoClinicoChileno[]>([])
  const [casoSeleccionadoIdx, setCasoSeleccionadoIdx] = useState(0)
  const [cargando, setCargando] = useState(false)

  // Generar el primer caso canónico al montar
  useEffect(() => {
    const inicial = generarCasoClinico({ arquetipoId: 'geriatrico-sociosanitario' })
    setCasos([inicial])
    setCasoSeleccionadoIdx(0)
  }, [])

  const handleGenerar = (overrideParams?: ParametrosGeneracion) => {
    setCargando(true)
    setTimeout(() => {
      const p = overrideParams || parametros
      const nuevo = generarCasoClinico(p)
      setCasos((prev) => [nuevo, ...prev.slice(0, 9)])
      setCasoSeleccionadoIdx(0)
      setCargando(false)
    }, 150)
  }

  const handleLoteMasivo = (cantidad = 5) => {
    setCargando(true)
    setTimeout(() => {
      const lote = generarLoteCasosClinicos({ ...parametros, cantidad })
      setCasos(lote)
      setCasoSeleccionadoIdx(0)
      setCargando(false)
    }, 200)
  }

  const casoActivo = casos[casoSeleccionadoIdx] || casos[0]

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <HeaderInstitucional />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Atajos Rápidos por Arquetipos Canónicos */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center space-x-1.5 overflow-x-auto py-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
              Atajos:
            </span>
            <button
              type="button"
              onClick={() => handleGenerar({ arquetipoId: 'geriatrico-sociosanitario' })}
              className="text-xs px-2.5 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold shadow-sm transition"
            >
              ⭐ Hugo Estay #15721 (Mi SSVQ)
            </button>
            <button
              type="button"
              onClick={() => handleGenerar({ arquetipoId: 'critico-shock' })}
              className="text-xs px-2.5 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold shadow-sm transition"
            >
              🚨 Shock Séptico C1 (UCI)
            </button>
            <button
              type="button"
              onClick={() => handleGenerar({ arquetipoId: 'critico-iam' })}
              className="text-xs px-2.5 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold shadow-sm transition"
            >
              ❤️ IAM Coronario C2 (UTI)
            </button>
            <button
              type="button"
              onClick={() => handleGenerar({ arquetipoId: 'pediatrico-respiratorio' })}
              className="text-xs px-2.5 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold shadow-sm transition"
            >
              👶 VRS Pediátrico C2
            </button>
            <button
              type="button"
              onClick={() => handleGenerar({ arquetipoId: 'obstetrico-urgencia' })}
              className="text-xs px-2.5 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold shadow-sm transition"
            >
              🤰 Maternidad / Preeclampsia
            </button>
            <button
              type="button"
              onClick={() => handleGenerar({ arquetipoId: 'rescate-ugcc' })}
              className="text-xs px-2.5 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold shadow-sm transition"
            >
              🚑 Rescate UGCC Ley 19.650
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleLoteMasivo(5)}
              className="text-xs px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-900 text-white font-semibold shadow-sm transition"
            >
              Lote 5 Pacientes
            </button>
            <ExportadorArchivos casos={casos} />
          </div>
        </div>

        {/* Formulario de Parámetros */}
        <FormularioParametros
          parametros={parametros}
          onChangeParametros={setParametros}
          onGenerar={() => handleGenerar()}
          cargando={cargando}
        />

        {/* Si hay múltiples casos generados en lote, barra de pestañas */}
        {casos.length > 1 && (
          <div className="flex items-center space-x-2 overflow-x-auto pb-3 mb-4">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              Casos en sesión ({casos.length}):
            </span>
            {casos.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCasoSeleccionadoIdx(idx)}
                className={`text-xs px-3 py-1 rounded border font-mono transition ${
                  idx === casoSeleccionadoIdx
                    ? 'bg-[#004B87] text-white border-[#004B87] font-bold shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {c.run} · {c.primerNombre}
              </button>
            ))}
          </div>
        )}

        {/* Visualizador del Caso Activo */}
        {casoActivo && (
          <div className="space-y-6">
            <BotonInyectarIntegra caso={casoActivo} />
            <VisorCasoClinico caso={casoActivo} />
          </div>
        )}
      </main>

      {/* Pie de Página Institucional */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          ChileGen Clínico · Fork de Identidad y Simulación Médica para la Red Asistencial de Salud Chilena (MINSAL / GESCAS / HPMM)
        </div>
      </footer>
    </div>
  )
}

