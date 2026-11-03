'use client'

import React, { useState, useEffect } from 'react'
import { HeaderChileGen } from '@/components/HeaderChileGen'
import { FormularioParametros } from '@/components/FormularioParametros'
import { VisorCasoClinico } from '@/components/VisorCasoClinico'
import { BotonInyectarIntegra } from '@/components/BotonInyectarIntegra'
import { ExportadorArchivos } from '@/components/ExportadorArchivos'
import { IconoRefrescar } from '@/components/Iconos'
import { generarCasoClinico, generarLoteCasosClinicos } from '@/core/clinical/generador'
import type { CasoClinicoChileno, ParametrosGeneracion } from '@/core/clinical/tipos'

export default function HomePage() {
  const [parametros, setParametros] = useState<ParametrosGeneracion>({
    arquetipoId: 'geriatrico-sociosanitario', // Caso canónico Hugo Estay #15721
    prevision: 'todas',
  })
  const [edadSlider, setEdadSlider] = useState<number>(74)
  const [loteCantidad, setLoteCantidad] = useState<number>(10)

  const [casos, setCasos] = useState<CasoClinicoChileno[]>([])
  const [casoSeleccionadoIdx, setCasoSeleccionadoIdx] = useState(0)
  const [cargando, setCargando] = useState(false)

  // Generar caso inicial al montar
  useEffect(() => {
    const inicial = generarCasoClinico({
      arquetipoId: 'geriatrico-sociosanitario',
      edadMin: 74,
      edadMax: 74,
    })
    setCasos([inicial])
    setCasoSeleccionadoIdx(0)
  }, [])

  const handleGenerar = (overrideParams?: ParametrosGeneracion) => {
    setCargando(true)
    setTimeout(() => {
      const p = overrideParams || { ...parametros, edadMin: edadSlider, edadMax: edadSlider }
      const nuevo = generarCasoClinico(p)
      setCasos((prev) => [nuevo, ...prev.slice(0, 9)])
      setCasoSeleccionadoIdx(0)
      setCargando(false)
    }, 120)
  }

  const handleLoteMasivo = (cantidad: number) => {
    setCargando(true)
    setTimeout(() => {
      const lote = generarLoteCasosClinicos({ ...parametros, cantidad })
      setCasos(lote)
      setCasoSeleccionadoIdx(0)
      setCargando(false)
    }, 180)
  }

  const casoActivo = casos[casoSeleccionadoIdx] || casos[0]

  return (
    <main className="min-h-screen bg-neutral-950 py-8 px-4 sm:px-6 lg:px-8 text-white">
      <div className="max-w-4xl mx-auto">
        <HeaderChileGen />

        {/* Atajos de Arquetipos Clínicos */}
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 text-xs font-sans">
          <span className="text-neutral-500 uppercase tracking-wider text-[11px] font-mono whitespace-nowrap">
            Arquetipos:
          </span>
          {[
            { id: 'geriatrico-sociosanitario', label: 'Hugo Estay #15721', edad: 74 },
            { id: 'critico-shock', label: 'Shock Séptico C1', edad: 62 },
            { id: 'critico-iam', label: 'IAM Coronario C2', edad: 58 },
            { id: 'pediatrico-respiratorio', label: 'VRS Pediátrico', edad: 2 },
            { id: 'obstetrico-urgencia', label: 'Preeclampsia C2', edad: 31 },
            { id: 'rescate-ugcc', label: 'Rescate UGCC', edad: 66 },
          ].map((item) => {
            const activo = parametros.arquetipoId === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setParametros({ ...parametros, arquetipoId: item.id })
                  setEdadSlider(item.edad)
                  handleGenerar({ arquetipoId: item.id, edadMin: item.edad, edadMax: item.edad })
                }}
                className={`py-1.5 px-3 rounded-lg border transition-all whitespace-nowrap font-medium ${
                  activo
                    ? 'bg-neutral-800 border-neutral-700 text-white'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-300'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        {/* Configuración */}
        <FormularioParametros
          parametros={parametros}
          onChangeParametros={setParametros}
          edadSlider={edadSlider}
          onChangeEdad={setEdadSlider}
        />

        {/* Botón Principal Generar */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => handleGenerar()}
            disabled={cargando}
            className="w-full py-4 px-6 bg-neutral-900 border border-neutral-800 rounded-lg hover:bg-neutral-800 hover:border-neutral-700 transition-all duration-200 flex items-center justify-center gap-2 group font-sans disabled:opacity-50"
          >
            <IconoRefrescar className="w-5 h-5 text-white group-hover:rotate-180 transition-transform duration-500" />
            <span className="text-white font-medium text-base">
              {cargando ? 'Sintetizando caso clínico...' : 'Generar Nuevo Caso Clínico'}
            </span>
          </button>
        </div>

        {/* Selector de caso en sesión si hay más de 1 */}
        {casos.length > 1 && (
          <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono">
            <span className="text-neutral-500 font-sans text-xs">Casos ({casos.length}):</span>
            {casos.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCasoSeleccionadoIdx(idx)}
                className={`py-1.5 px-3 rounded-lg border transition-all ${
                  idx === casoSeleccionadoIdx
                    ? 'bg-neutral-800 border-neutral-700 text-white font-bold'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-300'
                }`}
              >
                {c.run} · {c.primerNombre}
              </button>
            ))}
          </div>
        )}

        {/* Ficha Activa e Inyector */}
        {casoActivo && (
          <div className="space-y-4 mb-6">
            <BotonInyectarIntegra caso={casoActivo} />
            <VisorCasoClinico caso={casoActivo} />
          </div>
        )}

        {/* Herramientas para Desarrolladores y Descargas */}
        <ExportadorArchivos
          casos={casos}
          loteCantidad={loteCantidad}
          onChangeLoteCantidad={setLoteCantidad}
          onGenerarLote={handleLoteMasivo}
        />

        {/* Footer ChileGen */}
        <footer className="text-center text-xs text-neutral-600 mt-12 py-4 font-sans">
          ChileGen Clínico · Generador de Identidades y Casos Médicos para el Sistema de Salud Chileno
        </footer>
      </div>
    </main>
  )
}
