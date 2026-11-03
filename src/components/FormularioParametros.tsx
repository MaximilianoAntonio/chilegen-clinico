import React from 'react'
import { ARQUETIPOS_CLINICOS } from '@/core/clinical/arquetipos'
import { COMUNAS_CHILE } from '@/core/identity/direcciones'
import type { ParametrosGeneracion } from '@/core/clinical/tipos'

interface FormularioParametrosProps {
  parametros: ParametrosGeneracion
  onChangeParametros: (nuevos: ParametrosGeneracion) => void
  onGenerar: () => void
  cargando: boolean
}

export function FormularioParametros({
  parametros,
  onChangeParametros,
  onGenerar,
  cargando,
}: FormularioParametrosProps) {
  return (
    <div className="tarjeta-clinica p-5 mb-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
            Configuración del Motor Clínico
          </h2>
          <p className="text-xs text-slate-500">
            Define arquetipos fisiopatológicos y variables demográficas para el caso sintético
          </p>
        </div>
        <button
          type="button"
          onClick={onGenerar}
          disabled={cargando}
          className="px-4 py-2 bg-[#004B87] hover:bg-[#003865] text-white text-xs font-semibold rounded shadow-sm transition disabled:opacity-50 flex items-center space-x-2"
        >
          {cargando ? (
            <span>Sintetizando...</span>
          ) : (
            <>
              <span>⚡ Generar Caso Clínico</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        {/* Arquetipo Asistencial */}
        <div className="md:col-span-2">
          <label className="block font-semibold text-slate-700 mb-1">
            Arquetipo Asistencial MINSAL
          </label>
          <select
            value={parametros.arquetipoId || ''}
            onChange={(e) =>
              onChangeParametros({
                ...parametros,
                arquetipoId: e.target.value || undefined,
              })
            }
            className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#004B87]"
          >
            <option value="">(Aleatorio Ponderado de la Red)</option>
            {ARQUETIPOS_CLINICOS.map((arq) => (
              <option key={arq.id} value={arq.id}>
                {arq.nombre} [{arq.triage} - {arq.cie10Codigo}]
              </option>
            ))}
          </select>
        </div>

        {/* Previsión */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Previsión de Salud
          </label>
          <select
            value={parametros.prevision || 'todas'}
            onChange={(e) =>
              onChangeParametros({
                ...parametros,
                prevision: e.target.value as 'fonasa' | 'isapre' | 'todas',
              })
            }
            className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#004B87]"
          >
            <option value="todas">Todas (Distribución Real)</option>
            <option value="fonasa">Solo Fonasa (A, B, C, D)</option>
            <option value="isapre">Solo Isapres</option>
          </select>
        </div>

        {/* Comuna */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Comuna de Residencia
          </label>
          <select
            value={parametros.comuna || ''}
            onChange={(e) =>
              onChangeParametros({
                ...parametros,
                comuna: e.target.value || undefined,
              })
            }
            className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#004B87]"
          >
            <option value="">(Cualquiera de la Red)</option>
            {COMUNAS_CHILE.map((c) => (
              <option key={c.nombre} value={c.nombre}>
                {c.nombre} ({c.region})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}

