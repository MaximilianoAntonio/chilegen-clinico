import React, { useState } from 'react'
import { IconoCopiar, IconoCheck } from './Iconos'

interface FilaDatoProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | number
  fieldKey: string
  badge?: string
}

export function FilaDato({ icon: Icon, label, value, fieldKey, badge }: FilaDatoProps) {
  const [copiado, setCopiado] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(value))
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch (e) {
      console.warn('Error al copiar:', e)
    }
  }

  return (
    <div className="flex items-start gap-3 p-4 border-b border-neutral-800 last:border-b-0 hover:bg-neutral-800/30 transition-colors">
      <div className="flex-shrink-0 mt-1">
        <Icon className="w-5 h-5 text-neutral-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-neutral-500 uppercase tracking-wide font-sans">
            {label}
          </span>
          {badge && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 font-mono border border-neutral-700">
              {badge}
            </span>
          )}
        </div>
        <div className="text-sm font-mono text-white break-all">
          {value}
        </div>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="flex-shrink-0 p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
        title="Copiar al portapapeles"
        aria-label={`Copiar ${label}`}
      >
        {copiado ? (
          <IconoCheck className="w-4 h-4 text-emerald-400" />
        ) : (
          <IconoCopiar className="w-4 h-4" />
        )}
      </button>
    </div>
  )
}

