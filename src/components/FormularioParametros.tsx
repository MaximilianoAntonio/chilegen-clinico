import React from 'react'
import { ARQUETIPOS_CLINICOS } from '@/core/clinical/arquetipos'
import { COMUNAS_CHILE } from '@/core/identity/direcciones'
import type { ParametrosGeneracion } from '@/core/clinical/tipos'

interface FormularioParametrosProps {
  parametros: ParametrosGeneracion
  onChangeParametros: (nuevos: ParametrosGeneracion) => void
  edadSlider: number
  onChangeEdad: (edad: number) => void
}

export function FormularioParametros({
  parametros,
  onChangeParametros,
  edadSlider,
  onChangeEdad,
}: FormularioParametrosProps) {
  const arquetipoActual = ARQUETIPOS_CLINICOS.find((a) => a.id === parametros.arquetipoId)

  return (
    <div className="mb-6 bg-neutral-900 border border-neutral-800 rounded-lg p-6">
      <h2 className="text-lg font-semibold text-white mb-4 font-sans">Configuración</h2>

      <div className="space-y-6">
        {/* Modo Clínico / Arquetipo */}
        <div>
          <label className="block text-sm text-neutral-400 mb-3 font-sans">
            Arquetipo Asistencial (MINSAL / Red Hospitalaria)
          </label>
          <select
            value={parametros.arquetipoId || ''}
            onChange={(e) => {
              const val = e.target.value || undefined
              const arq = ARQUETIPOS_CLINICOS.find((a) => a.id === val)
              onChangeParametros({
                ...parametros,
                arquetipoId: val,
                sexo: arq?.sexoPermitido ?? parametros.sexo,
              })
              if (arq) {
                onChangeEdad(Math.round((arq.edadMin + arq.edadMax) / 2))
              }
            }}
            className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white font-sans text-sm focus:outline-none focus:border-neutral-700"
          >
            <option value="">Aleatorio Ponderado (Red SSVQ / Crítico / Quirúrgico)</option>
            {ARQUETIPOS_CLINICOS.map((arq) => (
              <option key={arq.id} value={arq.id}>
                {arq.nombre} [{arq.triage} - {arq.cie10Codigo}]
              </option>
            ))}
          </select>
          {arquetipoActual && (
            <p className="text-xs text-neutral-500 mt-2 font-sans">
              {arquetipoActual.descripcion}
            </p>
          )}
        </div>

        {/* Género */}
        <div>
          <label className="block text-sm text-neutral-400 mb-3 font-sans">Género</label>
          <div className="flex gap-2">
            {[
              { id: 'M', label: 'Masculino' },
              { id: 'F', label: 'Femenino' },
              { id: undefined, label: 'Aleatorio' },
            ].map((opc) => {
              const activo = parametros.sexo === opc.id
              const bloqueado = arquetipoActual?.sexoPermitido && arquetipoActual.sexoPermitido !== opc.id && opc.id !== undefined

              return (
                <button
                  key={opc.label}
                  type="button"
                  disabled={Boolean(bloqueado)}
                  onClick={() => onChangeParametros({ ...parametros, sexo: opc.id as 'M' | 'F' | undefined })}
                  className={`flex-1 py-2.5 px-4 rounded-lg border transition-all font-sans text-sm font-medium ${
                    activo
                      ? 'bg-neutral-800 border-neutral-700 text-white'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-300'
                  } ${bloqueado ? 'opacity-40 cursor-not-allowed' : ''}`}
                >
                  {opc.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Edad con Slider y Number Input exacto a ChileGen */}
        <div>
          <label className="block text-sm text-neutral-400 mb-3 font-sans">
            Edad: <span className="text-white font-mono">{edadSlider} años</span>
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={arquetipoActual?.edadMin ?? 0}
              max={arquetipoActual?.edadMax ?? 95}
              value={edadSlider}
              onChange={(e) => {
                const val = Number(e.target.value)
                onChangeEdad(val)
              }}
              className="flex-1 h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-neutral-600"
            />
            <input
              type="number"
              min={arquetipoActual?.edadMin ?? 0}
              max={arquetipoActual?.edadMax ?? 95}
              value={edadSlider}
              onChange={(e) => {
                const val = Number(e.target.value)
                if (!isNaN(val)) onChangeEdad(val)
              }}
              className="w-20 px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-neutral-700"
            />
          </div>
        </div>

        {/* Comuna y Previsión en Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-neutral-400 mb-3 font-sans">Región / Comuna</label>
            <select
              value={parametros.comuna || ''}
              onChange={(e) => onChangeParametros({ ...parametros, comuna: e.target.value || undefined })}
              className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white font-sans text-sm focus:outline-none focus:border-neutral-700"
            >
              <option value="">Aleatorio (Red SSVQ y Nacional)</option>
              {COMUNAS_CHILE.map((c) => (
                <option key={c.nombre} value={c.nombre}>
                  {c.nombre} ({c.region})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-neutral-400 mb-3 font-sans">Previsión de Salud</label>
            <select
              value={parametros.prevision || 'todas'}
              onChange={(e) => onChangeParametros({ ...parametros, prevision: e.target.value as 'fonasa' | 'isapre' | 'todas' })}
              className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white font-sans text-sm focus:outline-none focus:border-neutral-700"
            >
              <option value="todas">Todas (Distribución Real)</option>
              <option value="fonasa">Solo Fonasa (A, B, C, D)</option>
              <option value="isapre">Solo Isapres</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}
