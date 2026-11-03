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
    arquetipoId: '', // Aleatorio Ponderado Red SSVQ
    prevision: 'todas',
  })
  const [edadSlider, setEdadSlider] = useState<number>(64)
  const [loteCantidad, setLoteCantidad] = useState<number>(10)

  const [casos, setCasos] = useState<CasoClinicoChileno[]>([])
  const [casoSeleccionadoIdx, setCasoSeleccionadoIdx] = useState(0)
  const [cargando, setCargando] = useState(false)

  // Generar caso inicial al montar
  useEffect(() => {
    const inicial = generarCasoClinico()
    setCasos([inicial])
    setCasoSeleccionadoIdx(0)
    setEdadSlider(inicial.edad)
  }, [])

  const handleGenerar = (overrideParams?: ParametrosGeneracion) => {
    setCargando(true)
    setTimeout(() => {
      const p = overrideParams || {
        ...parametros,
        edadMin: parametros.arquetipoId === 'canonico-hugo-estay' ? 62 : edadSlider,
        edadMax: parametros.arquetipoId === 'canonico-hugo-estay' ? 62 : edadSlider,
      }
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
            { id: '', label: 'Aleatorio Red SSVQ', edad: 60 },
            { id: 'geriatrico-sociosanitario', label: 'Sociosanitario Red', edad: 74 },
            { id: 'critico-shock', label: 'Shock Séptico C1', edad: 62 },
            { id: 'critico-iam', label: 'IAM Coronario C2', edad: 58 },
            { id: 'pediatrico-respiratorio', label: 'VRS Pediátrico', edad: 2 },
            { id: 'adulto-quirurgico', label: 'Cirugía de Urgencia', edad: 36 },
            { id: 'obstetrico-urgencia', label: 'Preeclampsia C2', edad: 31 },
            { id: 'trauma-urgencia', label: 'Traumatología C2', edad: 42 },
            { id: 'paliativo-alivio-dolor', label: 'Paliativo HGPT', edad: 78 },
            { id: 'rescate-ugcc', label: 'Rescate UGCC', edad: 66 },
            { id: 'canonico-hugo-estay', label: 'Canónico Hugo #15721', edad: 62 },
          ].map((item) => {
            const activo = (parametros.arquetipoId || '') === item.id
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setParametros({ ...parametros, arquetipoId: item.id || undefined })
                  setEdadSlider(item.edad)
                  handleGenerar({
                    arquetipoId: item.id || undefined,
                    edadMin: item.edad,
                    edadMax: item.edad,
                  })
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
                {c.run} · {c.primerNombre} ({c.arquetipoNombre.split(' ')[0]})
              </button>
            ))}
          </div>
        )}

        {/* Visor del Caso Activo */}
        {casoActivo && (
          <div className="mb-6">
            <VisorCasoClinico caso={casoActivo} />
          </div>
        )}

        {/* Barra de Acciones: Inyectar a GESCA Integra & Exportar */}
        {casoActivo && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-neutral-900 border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-white font-sans">
                  Integración Directa con GESCA Integra (:8080)
                </h3>
                <p className="text-xs text-neutral-400 font-sans mt-0.5">
                  Envía este caso clínico sintético a la cola de espera de camas del backend de GESCA Integra.
                </p>
              </div>
              <BotonInyectarIntegra caso={casoActivo} />
            </div>

            {/* Exportador JSON / CSV / HL7 FHIR */}
            <ExportadorArchivos
              casos={casos}
              onGenerarLote={handleLoteMasivo}
              loteCantidad={loteCantidad}
              onChangeLoteCantidad={setLoteCantidad}
            />
          </div>
        )}
      </div>
    </main>
  )
}
